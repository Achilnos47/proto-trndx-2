import googleTrends from 'google-trends-api';
import { logger } from '../middleware/logger';
import { InsertTrendData } from '../../shared/schema';
import NodeCache from 'node-cache';

export interface GoogleTrendsConfig {
  keyword: string;
  region?: string;
  timeframe?: string;
  category?: number;
}

export interface GoogleTrendsResult {
  keyword: string;
  region: string;
  timeframe: string;
  data: Array<{
    time: string;
    formattedTime: string;
    value: number;
  }>;
}

export interface TrendingSearch {
  title: string;
  formattedTraffic: string;
  relatedQueries?: Array<{ query: string }>;
  image?: {
    newsUrl: string;
    source: string;
    imageUrl: string;
  };
  articles?: Array<{
    title: string;
    url: string;
    source: string;
  }>;
}

export class GoogleTrendsService {
  private readonly defaultRegion = 'US';
  private readonly defaultTimeframe = 'now 7-d'; // Last 7 days
  private readonly rateLimitDelay = 1000; // 1 second between requests
  private cache: NodeCache;

  constructor() {
    // Cache with 30-minute TTL for trending searches
    this.cache = new NodeCache({ stdTTL: 1800, checkperiod: 600 });
  }

  async getInterestOverTime(config: GoogleTrendsConfig): Promise<GoogleTrendsResult> {
    try {
      logger.info('Fetching Google Trends data', { 
        keyword: config.keyword, 
        region: config.region || this.defaultRegion 
      });

      const response = await googleTrends.interestOverTime({
        keyword: config.keyword,
        startTime: this.getStartTime(config.timeframe || this.defaultTimeframe),
        endTime: new Date(),
        geo: config.region || this.defaultRegion,
        category: config.category || 0
      });

      const parsedData = JSON.parse(response);
      const timelineData = parsedData.default?.timelineData || [];

      const formattedData = timelineData.map((item: any) => ({
        time: item.time,
        formattedTime: item.formattedTime,
        value: item.value?.[0] || 0
      }));

      logger.info('Google Trends data fetched successfully', {
        keyword: config.keyword,
        dataPoints: formattedData.length
      });

      return {
        keyword: config.keyword,
        region: config.region || this.defaultRegion,
        timeframe: config.timeframe || this.defaultTimeframe,
        data: formattedData
      };

    } catch (error: any) {
      logger.error('Error fetching Google Trends data', {
        error: error.message,
        keyword: config.keyword,
        stack: error.stack
      });

      // Return mock data for development/demo purposes
      return this.getMockTrendsData(config);
    }
  }

  async getRelatedQueries(keyword: string, region?: string): Promise<any> {
    try {
      const response = await googleTrends.relatedQueries({
        keyword,
        geo: region || this.defaultRegion,
        startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        endTime: new Date()
      });

      return JSON.parse(response);
    } catch (error: any) {
      logger.error('Error fetching related queries', {
        error: error.message,
        keyword
      });
      return null;
    }
  }

  async getDailyTrendingSearches(region: string = 'US'): Promise<TrendingSearch[]> {
    const cacheKey = `trending-${region}`;
    
    // Check cache first
    const cached = this.cache.get<TrendingSearch[]>(cacheKey);
    if (cached) {
      logger.info('Returning cached trending searches', { region, count: cached.length });
      return cached;
    }

    try {
      logger.info('Fetching daily trending searches from Google', { region });
      
      const response = await googleTrends.dailyTrends({
        geo: region
      });

      const parsedData = JSON.parse(response);
      const trendingSearches = parsedData.default?.trendingSearchesDays?.[0]?.trendingSearches || [];
      
      // Extract and format top 15 trending searches
      const formatted: TrendingSearch[] = trendingSearches
        .slice(0, 15)
        .map((item: any) => ({
          title: item.title?.query || 'Unknown',
          formattedTraffic: item.formattedTraffic || '',
          relatedQueries: item.relatedQueries || [],
          image: item.image ? {
            newsUrl: item.image.newsUrl || '',
            source: item.image.source || '',
            imageUrl: item.image.imageUrl || ''
          } : undefined,
          articles: item.articles?.map((article: any) => ({
            title: article.title || '',
            url: article.url || '',
            source: article.source || ''
          })) || []
        }));

      // Cache the results
      this.cache.set(cacheKey, formatted);
      
      logger.info('Daily trending searches fetched successfully', {
        region,
        count: formatted.length
      });

      return formatted;
    } catch (error: any) {
      logger.error('Error fetching daily trending searches', {
        error: error.message,
        region,
        stack: error.stack
      });

      // Return mock data as fallback
      return this.getMockTrendingSearches();
    }
  }

  private getMockTrendingSearches(): TrendingSearch[] {
    logger.warn('Using mock trending searches data');
    
    return [
      { title: 'AI and Machine Learning', formattedTraffic: '500K+' },
      { title: 'Cryptocurrency News', formattedTraffic: '200K+' },
      { title: 'Climate Change', formattedTraffic: '150K+' },
      { title: 'Space Exploration', formattedTraffic: '100K+' },
      { title: 'Electric Vehicles', formattedTraffic: '90K+' },
      { title: 'Quantum Computing', formattedTraffic: '80K+' },
      { title: 'Renewable Energy', formattedTraffic: '75K+' },
      { title: 'Cybersecurity', formattedTraffic: '70K+' },
      { title: 'Virtual Reality', formattedTraffic: '65K+' },
      { title: 'Biotechnology', formattedTraffic: '60K+' },
      { title: '5G Technology', formattedTraffic: '55K+' },
      { title: 'Sustainable Living', formattedTraffic: '50K+' },
      { title: 'Mental Health Awareness', formattedTraffic: '45K+' },
      { title: 'Remote Work Trends', formattedTraffic: '40K+' },
      { title: 'Gaming Industry', formattedTraffic: '35K+' }
    ];
  }

  async convertToTrendData(result: GoogleTrendsResult, trendId: number): Promise<InsertTrendData[]> {
    return result.data.map(point => ({
      trendId,
      value: point.value.toString(),
      source: 'google-trends',
      title: `${result.keyword} - ${point.formattedTime}`,
      content: `Google Trends data for "${result.keyword}" in ${result.region}`,
      url: `https://trends.google.com/trends/explore?q=${encodeURIComponent(result.keyword)}&geo=${result.region}`,
      author: 'Google Trends',
      publishedAt: new Date(parseInt(point.time) * 1000),
      mentions: point.value,
      sentiment: this.calculateSentiment(point.value),
      engagement: { searchVolume: point.value },
      timestamp: new Date(parseInt(point.time) * 1000),
      metadata: {
        region: result.region,
        timeframe: result.timeframe,
        keyword: result.keyword
      }
    }));
  }

  private getStartTime(timeframe: string): Date {
    const now = new Date();
    switch (timeframe) {
      case 'now 1-H':
        return new Date(now.getTime() - 60 * 60 * 1000);
      case 'now 4-H':
        return new Date(now.getTime() - 4 * 60 * 60 * 1000);
      case 'now 1-d':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case 'now 7-d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'now 1-m':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case 'now 3-m':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case 'now 12-m':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
  }

  private calculateSentiment(value: number): string {
    if (value >= 80) return 'very-positive';
    if (value >= 60) return 'positive';
    if (value >= 40) return 'neutral';
    if (value >= 20) return 'negative';
    return 'very-negative';
  }

  private getMockTrendsData(config: GoogleTrendsConfig): GoogleTrendsResult {
    // Generate realistic mock data for development
    const dataPoints = 14; // 2 weeks of data
    const baseValue = 50;
    const data = [];

    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const randomVariation = (Math.random() - 0.5) * 40; // ±20 variation
      const trendValue = Math.max(0, Math.min(100, baseValue + randomVariation));

      data.push({
        time: Math.floor(date.getTime() / 1000).toString(),
        formattedTime: date.toLocaleDateString(),
        value: Math.round(trendValue)
      });
    }

    logger.warn('Using mock Google Trends data', { keyword: config.keyword });

    return {
      keyword: config.keyword,
      region: config.region || this.defaultRegion,
      timeframe: config.timeframe || this.defaultTimeframe,
      data
    };
  }

  // Rate limiting helper
  async withRateLimit<T>(operation: () => Promise<T>): Promise<T> {
    await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));
    return operation();
  }
}

export const googleTrendsService = new GoogleTrendsService();