import { RedditAPIAdapter, type NormalizedTrendData } from './reddit-adapter';
import { logger } from '../middleware/logger';
import type { IStorage } from '../storage';
import { decryptAPIKey } from '../utils/crypto';
import { trendCache } from './trend-cache';

export interface OrchestratorConfig {
  storage: IStorage;
  userId: number;
}

export interface AggregatedTrendData {
  keyword: string;
  timestamp: Date;
  sources: NormalizedTrendData[];
  aggregate: {
    totalVolume: number;
    avgSentiment: number;
    avgGrowth: number;
    avgConfidence: number;
    sourceCount: number;
  };
  bySource: {
    [source: string]: NormalizedTrendData;
  };
}

export class APIOrchestrator {
  private storage: IStorage;
  private userId: number;

  constructor(config: OrchestratorConfig) {
    this.storage = config.storage;
    this.userId = config.userId;
  }

  /**
   * Create adapter instance for a given API type
   */
  private createAdapter(apiType: string, apiKey: string, metadata?: any): any {
    switch (apiType.toLowerCase()) {
      case 'reddit':
        return new RedditAPIAdapter({
          apiKey,
          metadata,
        });
      
      case 'google_trends':
        // TODO: Implement Google Trends adapter
        throw new Error('Google Trends adapter not yet implemented');
      
      case 'newsapi':
        // TODO: Implement NewsAPI adapter
        throw new Error('NewsAPI adapter not yet implemented');
      
      case 'twitter':
        // TODO: Implement Twitter/X adapter
        throw new Error('Twitter adapter not yet implemented');
      
      default:
        throw new Error(`Unsupported API type: ${apiType}`);
    }
  }

  /**
   * Fetch trend data from a single API source
   */
  private async fetchFromSource(
    apiKey: any,
    keyword: string,
    options?: any
  ): Promise<NormalizedTrendData | null> {
    try {
      // Decrypt the API key
      const decryptedKey = decryptAPIKey(apiKey.encryptedKey);
      
      // Create adapter for this API type
      const adapter = this.createAdapter(apiKey.apiType, decryptedKey, apiKey.metadata);
      
      // Fetch trend data
      const data = await adapter.fetchTrendData(keyword, options);
      
      // Add API key metadata to help distinguish multiple sources of same type
      const enrichedData = {
        ...data,
        apiKeyId: apiKey.id,
        displayName: apiKey.displayName,
      };
      
      // Update usage stats
      await this.storage.incrementAPIKeyUsage(apiKey.id);
      
      logger.info(`Successfully fetched trend data from ${apiKey.apiType} for keyword: ${keyword}`);
      return enrichedData;
    } catch (error: any) {
      logger.error(`Failed to fetch from ${apiKey.apiType} for keyword "${keyword}":`, error);
      return null;
    }
  }

  /**
   * Fetch trend data from all enabled user APIs in parallel (with caching)
   */
  async searchKeyword(keyword: string, options?: {
    apiTypes?: string[]; // Filter by specific API types
    timeframe?: string;
    skipCache?: boolean; // Force bypass cache
  }): Promise<AggregatedTrendData> {
    try {
      // Normalize options for cache key (exclude skipCache and other non-cache-relevant fields)
      const cacheOptions = {
        apiTypes: options?.apiTypes,
        timeframe: options?.timeframe,
      };

      // Check cache first (unless skipCache is true)
      if (!options?.skipCache) {
        const cached = trendCache.get(this.userId, keyword, cacheOptions);
        if (cached) {
          logger.info(`Returning cached trend data for "${keyword}"`);
          return cached;
        }
      }

      // Get all enabled API keys for this user
      const apiKeys = await this.storage.getUserAPIKeys(this.userId);
      const enabledKeys = apiKeys.filter(key => key.enabled);

      if (enabledKeys.length === 0) {
        throw new Error('No API keys configured. Please add and enable at least one API key in Settings.');
      }

      // Filter by API types if specified
      const keysToUse = options?.apiTypes
        ? enabledKeys.filter(key => options.apiTypes!.includes(key.apiType))
        : enabledKeys;

      if (keysToUse.length === 0) {
        throw new Error('No matching API keys found for the requested sources.');
      }

      logger.info(`Fetching trend data for "${keyword}" from ${keysToUse.length} sources: ${keysToUse.map(k => k.apiType).join(', ')}`);

      // Fetch from all sources in parallel
      const promises = keysToUse.map(apiKey => 
        this.fetchFromSource(apiKey, keyword, options)
      );

      const results = await Promise.all(promises);
      
      // Filter out failed requests
      const successfulResults = results.filter((r): r is NormalizedTrendData => r !== null);

      if (successfulResults.length === 0) {
        throw new Error('All API requests failed. Please check your API keys and try again.');
      }

      // Aggregate the data
      const aggregated = this.aggregateData(keyword, successfulResults);
      
      // Cache the aggregated results (always use normalized options for consistent keys)
      trendCache.set(this.userId, keyword, aggregated, cacheOptions);
      
      logger.info(`Successfully aggregated data from ${successfulResults.length}/${keysToUse.length} sources for keyword: ${keyword}`);
      
      return aggregated;
    } catch (error) {
      logger.error(`Orchestrator search failed for keyword "${keyword}":`, error);
      throw error;
    }
  }

  /**
   * Aggregate data from multiple sources
   */
  private aggregateData(keyword: string, sources: NormalizedTrendData[]): AggregatedTrendData {
    const totalVolume = sources.reduce((sum, s) => sum + s.volume, 0);
    const avgSentiment = sources.reduce((sum, s) => sum + s.sentiment, 0) / sources.length;
    const avgGrowth = sources.reduce((sum, s) => sum + s.growth, 0) / sources.length;
    
    // Weighted average confidence based on volume
    const totalWeightedConfidence = sources.reduce((sum, s) => sum + (s.confidence * s.volume), 0);
    const avgConfidence = totalVolume > 0 ? totalWeightedConfidence / totalVolume : 0;

    // Use unique key combining source type and API key ID to prevent overwriting
    const bySource = sources.reduce((acc, data: any) => {
      const uniqueKey = data.apiKeyId ? `${data.source}-${data.apiKeyId}` : data.source;
      acc[uniqueKey] = data;
      return acc;
    }, {} as { [source: string]: NormalizedTrendData });

    return {
      keyword,
      timestamp: new Date(),
      sources,
      aggregate: {
        totalVolume: Math.round(totalVolume),
        avgSentiment: Math.round(avgSentiment * 100) / 100,
        avgGrowth: Math.round(avgGrowth * 100) / 100,
        avgConfidence: Math.round(avgConfidence * 100) / 100,
        sourceCount: sources.length,
      },
      bySource,
    };
  }

  /**
   * Test connection for a specific API key
   */
  async testAPIConnection(apiKeyId: number): Promise<{ success: boolean; message: string }> {
    try {
      const apiKeys = await this.storage.getUserAPIKeys(this.userId);
      const apiKey = apiKeys.find(k => k.id === apiKeyId);

      if (!apiKey) {
        return { success: false, message: 'API key not found' };
      }

      const decryptedKey = decryptAPIKey(apiKey.encryptedKey);
      const adapter = this.createAdapter(apiKey.apiType, decryptedKey, apiKey.metadata);

      if (typeof adapter.testConnection === 'function') {
        return await adapter.testConnection();
      } else {
        return { success: false, message: 'Test connection not supported for this API type' };
      }
    } catch (error: any) {
      logger.error(`API connection test failed:`, error);
      return { success: false, message: error.message || 'Connection test failed' };
    }
  }

  /**
   * Get usage statistics for all user API keys
   */
  async getUsageStats(): Promise<any[]> {
    try {
      const apiKeys = await this.storage.getUserAPIKeys(this.userId);
      
      return apiKeys.map(key => ({
        id: key.id,
        apiType: key.apiType,
        displayName: key.displayName,
        enabled: key.enabled,
        requestCount: key.requestCount || 0,
        lastUsed: key.lastUsed,
        createdAt: key.createdAt,
      }));
    } catch (error) {
      logger.error('Failed to get API usage stats:', error);
      throw error;
    }
  }
}

/**
 * Create orchestrator instance for a user
 */
export function createOrchestrator(storage: IStorage, userId: number): APIOrchestrator {
  return new APIOrchestrator({ storage, userId });
}
