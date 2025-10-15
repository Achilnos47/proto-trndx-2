import NodeCache from 'node-cache';
import { logger } from '../middleware/logger';
import type { AggregatedTrendData } from './api-orchestrator';

/**
 * Cache configuration by API type
 */
const CACHE_TTL_CONFIG = {
  reddit: 300,          // 5 minutes (Reddit data changes frequently)
  google_trends: 3600,  // 1 hour (Google Trends updates hourly)
  newsapi: 1800,        // 30 minutes (News updates frequently)
  twitter: 300,         // 5 minutes (Twitter is real-time)
  default: 600,         // 10 minutes default
};

/**
 * Trend data cache service
 */
export class TrendCache {
  private cache: NodeCache;

  constructor() {
    this.cache = new NodeCache({
      stdTTL: 600,           // Default 10 minutes
      checkperiod: 120,      // Check for expired keys every 2 minutes
      useClones: false,      // Don't clone objects for better performance
      deleteOnExpire: true,
    });

    // Log cache stats periodically
    this.cache.on('expired', (key, value) => {
      logger.debug(`Cache key expired: ${key}`);
    });
  }

  /**
   * Generate cache key from search parameters
   */
  private generateKey(userId: number, keyword: string, options?: any): string {
    const optionsStr = options ? JSON.stringify(options) : '';
    return `trend:${userId}:${keyword}:${optionsStr}`;
  }

  /**
   * Calculate TTL based on API types used
   */
  private calculateTTL(apiTypes?: string[]): number {
    if (!apiTypes || apiTypes.length === 0) {
      return CACHE_TTL_CONFIG.default;
    }

    // Use the shortest TTL among all API types for freshness
    const ttls = apiTypes.map(type => 
      CACHE_TTL_CONFIG[type.toLowerCase() as keyof typeof CACHE_TTL_CONFIG] || CACHE_TTL_CONFIG.default
    );
    
    return Math.min(...ttls);
  }

  /**
   * Get cached trend data
   */
  get(userId: number, keyword: string, options?: any): AggregatedTrendData | undefined {
    const key = this.generateKey(userId, keyword, options);
    const cached = this.cache.get<AggregatedTrendData>(key);

    if (cached) {
      logger.info(`Cache HIT for key: ${key}`);
      return cached;
    }

    logger.info(`Cache MISS for key: ${key}`);
    return undefined;
  }

  /**
   * Set trend data in cache
   */
  set(
    userId: number, 
    keyword: string, 
    data: AggregatedTrendData, 
    options?: any
  ): boolean {
    const key = this.generateKey(userId, keyword, options);
    
    // Extract API types from the aggregated data to determine TTL
    const apiTypes = data.sources.map(s => s.source);
    const ttl = this.calculateTTL(apiTypes);

    const success = this.cache.set(key, data, ttl);
    
    if (success) {
      logger.info(`Cache SET for key: ${key} (TTL: ${ttl}s)`);
    } else {
      logger.error(`Cache SET failed for key: ${key}`);
    }

    return success;
  }

  /**
   * Delete cached data for a user's keyword
   */
  delete(userId: number, keyword: string, options?: any): number {
    const key = this.generateKey(userId, keyword, options);
    const deleted = this.cache.del(key);
    
    if (deleted > 0) {
      logger.info(`Cache DELETE for key: ${key}`);
    }
    
    return deleted;
  }

  /**
   * Clear all cached data for a user
   */
  clearUserCache(userId: number): void {
    const keys = this.cache.keys();
    const userKeys = keys.filter(key => key.startsWith(`trend:${userId}:`));
    
    userKeys.forEach(key => this.cache.del(key));
    
    logger.info(`Cleared ${userKeys.length} cache entries for user ${userId}`);
  }

  /**
   * Clear all cached data
   */
  clearAll(): void {
    this.cache.flushAll();
    logger.info('Cleared all cache entries');
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    keys: number;
    hits: number;
    misses: number;
    ksize: number;
    vsize: number;
  } {
    return this.cache.getStats();
  }

  /**
   * Invalidate cache when user's API keys change
   */
  invalidateOnAPIKeyChange(userId: number): void {
    this.clearUserCache(userId);
    logger.info(`Invalidated cache for user ${userId} due to API key change`);
  }
}

// Export singleton instance
export const trendCache = new TrendCache();
