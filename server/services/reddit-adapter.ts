import { logger } from '../middleware/logger';

export interface RedditAdapterConfig {
  apiKey: string; // Format: "clientId:clientSecret" or stored in metadata
  metadata?: {
    clientId?: string;
    clientSecret?: string;
  };
}

export interface NormalizedTrendData {
  keyword: string;
  source: 'reddit';
  timestamp: Date;
  volume: number;
  sentiment: number;
  growth: number;
  confidence: number;
  metadata: Record<string, any>;
}

interface RedditPost {
  title: string;
  score: number;
  num_comments: number;
  created_utc: number;
  subreddit: string;
  url: string;
  selftext?: string;
}

interface RedditSearchResponse {
  data: {
    children: Array<{
      data: RedditPost;
    }>;
    after?: string;
  };
}

export class RedditAPIAdapter {
  private config: RedditAdapterConfig;
  private clientId: string;
  private clientSecret: string;
  private baseUrl = 'https://oauth.reddit.com';
  private authUrl = 'https://www.reddit.com/api/v1/access_token';
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;
  private requestCount: number = 0;
  private lastRequestTime: number = 0;
  private readonly rateLimitDelay = 1000; // 1 second between requests (60 req/min)
  private readonly maxRequestsPerMinute = 60;

  constructor(config: RedditAdapterConfig) {
    this.config = config;
    
    // Parse API key - supports two formats:
    // 1. "clientId:clientSecret" in apiKey field
    // 2. Separate fields in metadata
    if (config.metadata?.clientId && config.metadata?.clientSecret) {
      this.clientId = config.metadata.clientId;
      this.clientSecret = config.metadata.clientSecret;
    } else if (config.apiKey.includes(':')) {
      const [clientId, clientSecret] = config.apiKey.split(':');
      this.clientId = clientId;
      this.clientSecret = clientSecret;
    } else {
      throw new Error('Invalid Reddit API key format. Expected "clientId:clientSecret" or metadata with both fields');
    }
  }

  /**
   * Get OAuth access token for authenticated requests
   */
  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
      
      const response = await fetch(this.authUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'TrndX-API/1.0',
        },
        body: 'grant_type=client_credentials',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Reddit OAuth error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 min before expiry

      return this.accessToken;
    } catch (error) {
      logger.error('Reddit OAuth authentication failed:', error);
      throw error;
    }
  }

  /**
   * Rate limiting: ensure we don't exceed Reddit's rate limits
   */
  private async rateLimitCheck(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    // Reset counter every minute
    if (timeSinceLastRequest > 60000) {
      this.requestCount = 0;
    }

    // If we've hit the rate limit, wait
    if (this.requestCount >= this.maxRequestsPerMinute) {
      const waitTime = 60000 - timeSinceLastRequest;
      logger.warn(`Reddit rate limit reached, waiting ${waitTime}ms`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.requestCount = 0;
    }

    // Ensure minimum delay between requests
    if (timeSinceLastRequest < this.rateLimitDelay) {
      await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay - timeSinceLastRequest));
    }

    this.lastRequestTime = Date.now();
    this.requestCount++;
  }

  /**
   * Search Reddit for keyword mentions
   */
  async searchKeyword(keyword: string, options: {
    subreddit?: string;
    limit?: number;
    timeframe?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
    sort?: 'relevance' | 'hot' | 'top' | 'new' | 'comments';
  } = {}): Promise<RedditPost[]> {
    await this.rateLimitCheck();

    const {
      subreddit = 'all',
      limit = 100,
      timeframe = 'week',
      sort = 'relevance'
    } = options;

    try {
      const token = await this.getAccessToken();
      const searchUrl = subreddit === 'all' 
        ? `${this.baseUrl}/search`
        : `${this.baseUrl}/r/${subreddit}/search`;

      const params = new URLSearchParams({
        q: keyword,
        limit: limit.toString(),
        t: timeframe,
        sort,
        restrict_sr: subreddit !== 'all' ? 'true' : 'false',
        type: 'link',
      });

      const response = await fetch(`${searchUrl}?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'User-Agent': 'TrndX-API/1.0',
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Reddit API error: ${response.status} - ${error}`);
      }

      const data: RedditSearchResponse = await response.json();
      return data.data.children.map(child => child.data);
    } catch (error) {
      logger.error(`Reddit search failed for keyword "${keyword}":`, error);
      throw error;
    }
  }

  /**
   * Calculate sentiment from post data (-1 to 1 scale)
   */
  private calculateSentiment(posts: RedditPost[]): number {
    if (posts.length === 0) return 0;

    const sentiments = posts.map(post => {
      const ratio = post.score / Math.max(post.num_comments || 1, 1);
      // Normalize: high upvotes/comment = positive, low = negative
      return Math.tanh(ratio / 10); // tanh gives smooth -1 to 1 curve
    });

    const avgSentiment = sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length;
    return Math.round(avgSentiment * 100) / 100;
  }

  /**
   * Calculate growth rate from time-series data
   */
  private calculateGrowth(posts: RedditPost[]): number {
    if (posts.length < 2) return 0;

    const sortedPosts = [...posts].sort((a, b) => a.created_utc - b.created_utc);
    const midPoint = Math.floor(sortedPosts.length / 2);
    
    const recentVolume = sortedPosts.slice(midPoint).length;
    const olderVolume = sortedPosts.slice(0, midPoint).length;

    if (olderVolume === 0) return 100;
    
    const growthRate = ((recentVolume - olderVolume) / olderVolume) * 100;
    return Math.round(growthRate * 100) / 100;
  }

  /**
   * Calculate confidence score based on data quality (0 to 1 scale)
   */
  private calculateConfidence(posts: RedditPost[]): number {
    if (posts.length === 0) return 0;

    const volumeScore = Math.min(posts.length / 100, 1); // Max out at 100 posts
    const diversityScore = new Set(posts.map(p => p.subreddit)).size / Math.max(posts.length / 10, 1);
    const engagementScore = posts.reduce((sum, p) => sum + Math.min(p.num_comments / 10, 1), 0) / posts.length;

    const confidence = (volumeScore * 0.4 + Math.min(diversityScore, 1) * 0.3 + engagementScore * 0.3);
    return Math.round(confidence * 100) / 100;
  }

  /**
   * Fetch and normalize trend data for a keyword
   */
  async fetchTrendData(keyword: string, options?: {
    subreddit?: string;
    timeframe?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
  }): Promise<NormalizedTrendData> {
    try {
      const posts = await this.searchKeyword(keyword, {
        subreddit: options?.subreddit,
        timeframe: options?.timeframe || 'week',
        limit: 100,
        sort: 'new',
      });

      const volume = posts.length;
      const sentiment = this.calculateSentiment(posts);
      const growth = this.calculateGrowth(posts);
      const confidence = this.calculateConfidence(posts);

      const topSubreddits = posts.reduce((acc, post) => {
        acc[post.subreddit] = (acc[post.subreddit] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        keyword,
        source: 'reddit',
        timestamp: new Date(),
        volume,
        sentiment,
        growth,
        confidence,
        metadata: {
          timeframe: options?.timeframe || 'week',
          subreddit: options?.subreddit || 'all',
          topSubreddits: Object.entries(topSubreddits)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({ name, count })),
          topPosts: posts
            .sort((a, b) => b.score - a.score)
            .slice(0, 5)
            .map(post => ({
              title: post.title,
              score: post.score,
              comments: post.num_comments,
              url: post.url,
              subreddit: post.subreddit,
            })),
          totalEngagement: posts.reduce((sum, p) => sum + p.score + p.num_comments, 0),
        },
      };
    } catch (error) {
      logger.error(`Failed to fetch Reddit trend data for "${keyword}":`, error);
      throw error;
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.getAccessToken();
      await this.searchKeyword('test', { limit: 1 });
      return { success: true, message: 'Reddit API connection successful' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Reddit API connection failed' };
    }
  }
}
