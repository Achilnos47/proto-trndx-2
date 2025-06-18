import NodeCache from 'node-cache';
import { Request, Response, NextFunction } from 'express';

// Initialize cache with 30 second TTL for dashboard data
const cache = new NodeCache({ 
  stdTTL: 30, // 30 seconds default TTL
  checkperiod: 60 // Check for expired keys every 60 seconds
});

// Cache keys
export const CACHE_KEYS = {
  DASHBOARD_STATS: 'dashboard:stats',
  TAG_STATS: 'tags:stats',
  TOP_TRENDS: 'dashboard:top-trends',
  USER_NOTIFICATIONS: (userId: number) => `notifications:${userId}`,
  USER_TRENDS: (userId: number) => `trends:${userId}`,
  TREND_DATA: (trendId: number) => `trend:${trendId}:data`,
};

// Cache middleware factory
export function cacheMiddleware(key: string | ((req: Request) => string), ttl?: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const cacheKey = typeof key === 'function' ? key(req) : key;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log(`Cache hit for key: ${cacheKey}`);
      return res.json(cachedData);
    }
    
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to cache the response
    res.json = function(data: any) {
      // Cache the data with custom TTL if provided
      cache.set(cacheKey, data, ttl);
      console.log(`Cache set for key: ${cacheKey}`);
      
      // Call original json method
      return originalJson.call(this, data);
    };
    
    next();
  };
}

// Cache invalidation helpers
export function invalidateCache(pattern: string | string[]) {
  const patterns = Array.isArray(pattern) ? pattern : [pattern];
  
  patterns.forEach(p => {
    const keys = cache.keys();
    keys.forEach(key => {
      if (key.includes(p)) {
        cache.del(key);
        console.log(`Cache invalidated for key: ${key}`);
      }
    });
  });
}

// Specific cache invalidation functions
export function invalidateDashboardCache() {
  invalidateCache([CACHE_KEYS.DASHBOARD_STATS, CACHE_KEYS.TOP_TRENDS]);
}

export function invalidateTagCache() {
  invalidateCache([CACHE_KEYS.TAG_STATS]);
}

export function invalidateUserCache(userId: number) {
  invalidateCache([
    CACHE_KEYS.USER_NOTIFICATIONS(userId),
    CACHE_KEYS.USER_TRENDS(userId)
  ]);
}

export function invalidateTrendCache(trendId: number) {
  invalidateCache([CACHE_KEYS.TREND_DATA(trendId)]);
  invalidateDashboardCache(); // Dashboard depends on trend data
}

// Get cache statistics
export function getCacheStats() {
  return {
    keys: cache.keys().length,
    hits: cache.getStats().hits,
    misses: cache.getStats().misses,
    size: cache.keys().length
  };
}

export { cache };