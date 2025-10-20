import type { IStorage } from "../storage";
import { aiAdapterFactory } from "./ai-adapter-factory";
import type { TrendDataInput, AIAnalysisOutput } from "./groq-service";

/**
 * Trend Analysis Orchestrator
 * Coordinates the entire trend analysis workflow:
 * 1. Fetches trend and data from database
 * 2. Selects appropriate AI provider
 * 3. Runs analysis
 * 4. Stores results
 * 5. Updates usage tracking
 */

export interface TrendAnalysisResult {
  analysis: AIAnalysisOutput;
  provider: {
    type: string;
    isSubsidized: boolean;
  };
  analysisId: number;
}

export class TrendAnalyzer {
  constructor(private storage: IStorage) {}

  /**
   * Analyze a trend and store the results
   */
  async analyzeTrend(userId: number, trendId: number): Promise<TrendAnalysisResult> {
    // Fetch the trend from database
    const trends = await this.storage.getTrends(userId);
    const trend = trends.find(t => t.id === trendId);
    if (!trend) {
      throw new Error(`Trend ${trendId} not found`);
    }

    // Verify the trend belongs to the user
    if (trend.userId !== userId) {
      throw new Error(`Unauthorized: Trend ${trendId} does not belong to user ${userId}`);
    }

    // Fetch recent trend data points (last 10 data points)
    const allTrendData = await this.storage.getTrendData(trendId);
    const recentData = allTrendData
      .sort((a, b) => {
        const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 10)
      .map(data => ({
        title: data.title || 'Untitled',
        content: data.content || '',
        value: String(data.value || 0),
        mentions: data.mentions || 0,
        sentiment: data.sentiment || undefined,
        source: data.source || 'unknown',
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : undefined
      }));

    // Build trend data input for AI
    const trendDataInput: TrendDataInput = {
      name: trend.name,
      searchTerm: trend.searchTerm,
      category: trend.category || undefined,
      description: trend.description || undefined,
      recentData
    };

    // Analyze using AI adapter factory
    const { analysis, provider } = await aiAdapterFactory.analyzeTrend(userId, trendDataInput);

    // Store analysis results in database
    const analysisRecord = await this.storage.createAIAnalysis({
      userId,
      trendId,
      provider: provider.isSubsidized ? `${provider.type}-subsidized` : provider.type,
      insights: analysis.insights as any,
      summary: analysis.summary,
      sentiment: analysis.sentiment,
      sentimentScore: String(analysis.sentimentScore),
      predictions: analysis.predictions as any,
      confidence: String(analysis.confidence),
      metadata: analysis.metadata as any
    });

    // Update provider usage if it's a user's key
    await aiAdapterFactory.recordProviderUsage(userId, provider);

    // Increment AI usage counter for FREE tier users (only counts subsidized analyses)
    if (provider.isSubsidized) {
      await this.storage.incrementAIUsage(userId);
    }

    return {
      analysis,
      provider,
      analysisId: analysisRecord.id
    };
  }

  /**
   * Get the most recent analysis for a trend
   */
  async getLatestAnalysis(trendId: number): Promise<any | null> {
    const analysis = await this.storage.getAIAnalysisForTrend(trendId);
    return analysis;
  }

  /**
   * Get all analyses for a user
   */
  async getUserAnalyses(userId: number, limit: number = 10): Promise<any[]> {
    const analyses = await this.storage.getUserAIAnalyses(userId);
    return analyses.slice(0, limit);
  }

  /**
   * Check if a trend needs analysis
   * Returns true if:
   * - No analysis exists, OR
   * - Last analysis is older than 6 hours
   */
  async needsAnalysis(trendId: number, maxAgeHours: number = 6): Promise<boolean> {
    const latestAnalysis = await this.getLatestAnalysis(trendId);
    
    if (!latestAnalysis) {
      return true;
    }

    const createdAt = new Date(latestAnalysis.createdAt);
    const now = new Date();
    const ageHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    return ageHours >= maxAgeHours;
  }
}

// Export singleton instance (will be initialized with storage in routes)
export let trendAnalyzer: TrendAnalyzer;

export function initializeTrendAnalyzer(storage: IStorage) {
  trendAnalyzer = new TrendAnalyzer(storage);
}
