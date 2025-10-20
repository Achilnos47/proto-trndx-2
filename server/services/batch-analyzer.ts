import type { IStorage } from "../storage";
import { trendAnalyzer } from "./trend-analyzer";
import { logger } from "../middleware/logger";

/**
 * Batch Analyzer Service
 * Automatically analyzes active trends in the background
 * - Runs every 6 hours
 * - Processes trends that haven't been analyzed in the last 6 hours
 * - Respects rate limits: 30 requests/min for Groq (5 trends per batch with delays)
 * - Only analyzes trends for users with available quota or Premium plans
 */

export class BatchAnalyzer {
  private isRunning = false;
  private lastRun: Date | null = null;

  constructor(private storage: IStorage) {}

  /**
   * Main batch analysis job
   * Selects and processes trends that need analysis
   */
  async runBatchAnalysis(): Promise<{ processed: number; failed: number; skipped: number }> {
    if (this.isRunning) {
      logger.info('Batch analysis already running, skipping...');
      return { processed: 0, failed: 0, skipped: 0 };
    }

    this.isRunning = true;
    this.lastRun = new Date();
    
    logger.info('Starting batch AI analysis job...');

    let processed = 0;
    let failed = 0;
    let skipped = 0;

    try {
      // Get all users to check their trends
      const allUsers = await this.getAllUsers();
      logger.info(`Found ${allUsers.length} users to process`);

      // Process each user's trends
      for (const user of allUsers) {
        try {
          // Check if user has AI quota available (skip if FREE user at limit)
          const usageCheck = await this.storage.checkAIUsageLimit(user.id);
          if (!usageCheck.allowed) {
            logger.info(`User ${user.id} has reached FREE tier limit, skipping...`);
            continue;
          }

          // Get user's active trends
          const trends = await this.storage.getTrends(user.id);
          const activeTrends = trends.filter(t => t.isActive && t.status === 'active');

          logger.info(`User ${user.id}: Processing ${activeTrends.length} active trends`);

          // Check which trends need analysis
          const trendsNeedingAnalysis = [];
          for (const trend of activeTrends) {
            const needsAnalysis = await trendAnalyzer.needsAnalysis(trend.id, 6);
            if (needsAnalysis) {
              trendsNeedingAnalysis.push(trend);
            }
          }

          logger.info(`User ${user.id}: ${trendsNeedingAnalysis.length} trends need analysis`);

          // Process trends in chunks of 5 to respect rate limits
          const batchSize = 5;
          for (let i = 0; i < trendsNeedingAnalysis.length; i += batchSize) {
            const batch = trendsNeedingAnalysis.slice(i, i + batchSize);
            
            // Process batch with delay between requests
            for (const trend of batch) {
              try {
                // Check quota again (might have been used during this batch)
                const currentUsageCheck = await this.storage.checkAIUsageLimit(user.id);
                if (!currentUsageCheck.allowed) {
                  logger.info(`User ${user.id} reached limit during batch, stopping...`);
                  skipped += trendsNeedingAnalysis.length - i;
                  break;
                }

                logger.info(`Analyzing trend ${trend.id} (${trend.name}) for user ${user.id}...`);
                await trendAnalyzer.analyzeTrend(user.id, trend.id);
                processed++;

                // Log activity
                await this.storage.addActivity({
                  userId: user.id,
                  type: "ai_batch_analysis",
                  description: `Background AI analysis completed for trend: ${trend.name}`,
                  metadata: { trendId: trend.id, source: 'batch_job' }
                });

                logger.info(`Successfully analyzed trend ${trend.id}`);

                // Delay between requests to respect rate limits (2 seconds = 30 req/min)
                await this.delay(2000);
              } catch (error) {
                failed++;
                logger.error(`Failed to analyze trend ${trend.id}:`, error);
                // Continue processing other trends even if one fails
              }
            }

            // Additional delay between batches
            if (i + batchSize < trendsNeedingAnalysis.length) {
              await this.delay(5000);
            }
          }
        } catch (error) {
          logger.error(`Error processing user ${user.id}:`, error);
        }
      }

      logger.info(`Batch analysis complete. Processed: ${processed}, Failed: ${failed}, Skipped: ${skipped}`);
    } catch (error) {
      logger.error('Batch analysis job failed:', error);
    } finally {
      this.isRunning = false;
    }

    return { processed, failed, skipped };
  }

  /**
   * Get all users from the system
   */
  private async getAllUsers(): Promise<Array<{ id: number; plan: string }>> {
    const users = await this.storage.getAllUsers();
    return users.map(u => ({ id: u.id, plan: u.plan || 'FREE' }));
  }

  /**
   * Delay helper for rate limiting
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get status of the batch analyzer
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastRun: this.lastRun?.toISOString() || null
    };
  }
}

// Export singleton instance (will be initialized with storage)
export let batchAnalyzer: BatchAnalyzer;

export function initializeBatchAnalyzer(storage: IStorage) {
  batchAnalyzer = new BatchAnalyzer(storage);
}
