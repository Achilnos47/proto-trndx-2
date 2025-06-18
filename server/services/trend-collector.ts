import { storage } from '../storage';
import { redditService } from './reddit';
import type { InsertTrendData, Source } from '@shared/schema';

export interface APIService {
  collectData(searchTerm: string, dateRange?: { start: Date; end: Date }): Promise<any[]>;
  transformToTrendData(data: any[], trendId: number): Promise<InsertTrendData[]>;
}

export class NewsAPIService implements APIService {
  constructor(private apiKey: string) {}

  async collectData(searchTerm: string, dateRange?: { start: Date; end: Date }): Promise<any[]> {
    const baseUrl = 'https://newsapi.org/v2/everything';
    const params = new URLSearchParams({
      q: searchTerm,
      apiKey: this.apiKey,
      sortBy: 'publishedAt',
      language: 'en',
      pageSize: '100'
    });

    if (dateRange) {
      params.append('from', dateRange.start.toISOString().split('T')[0]);
      params.append('to', dateRange.end.toISOString().split('T')[0]);
    }

    const response = await fetch(`${baseUrl}?${params}`);
    if (!response.ok) {
      throw new Error(`News API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.articles || [];
  }

  async transformToTrendData(articles: any[], trendId: number): Promise<InsertTrendData[]> {
    return articles.map(article => ({
      trendId,
      title: article.title,
      content: article.description || article.content,
      url: article.url,
      author: article.author,
      publishedAt: new Date(article.publishedAt),
      source: 'news_api',
      value: "1",
      mentions: 1,
      sentiment: "0.0",
      engagement: {
        source: article.source?.name,
        urlToImage: article.urlToImage
      }
    }));
  }
}

export class TwitterAPIService implements APIService {
  constructor(private bearerToken: string) {}

  async collectData(searchTerm: string, dateRange?: { start: Date; end: Date }): Promise<any[]> {
    const baseUrl = 'https://api.twitter.com/2/tweets/search/recent';
    const params = new URLSearchParams({
      query: searchTerm,
      'tweet.fields': 'created_at,author_id,public_metrics,context_annotations',
      'user.fields': 'username,name',
      'expansions': 'author_id',
      max_results: '100'
    });

    if (dateRange) {
      params.append('start_time', dateRange.start.toISOString());
      params.append('end_time', dateRange.end.toISOString());
    }

    const response = await fetch(`${baseUrl}?${params}`, {
      headers: {
        'Authorization': `Bearer ${this.bearerToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  }

  async transformToTrendData(tweets: any[], trendId: number): Promise<InsertTrendData[]> {
    return tweets.map(tweet => ({
      trendId,
      title: tweet.text.substring(0, 100) + '...',
      content: tweet.text,
      url: `https://twitter.com/i/status/${tweet.id}`,
      author: tweet.author_id,
      publishedAt: new Date(tweet.created_at),
      source: 'twitter',
      value: String(tweet.public_metrics?.like_count || 1),
      mentions: 1,
      sentiment: "0.0",
      engagement: {
        likes: tweet.public_metrics?.like_count || 0,
        retweets: tweet.public_metrics?.retweet_count || 0,
        replies: tweet.public_metrics?.reply_count || 0
      }
    }));
  }
}

export class CustomAPIService implements APIService {
  constructor(
    private apiUrl: string,
    private apiKey: string,
    private config: any
  ) {}

  async collectData(searchTerm: string, dateRange?: { start: Date; end: Date }): Promise<any[]> {
    const url = this.config.endpoint || this.apiUrl;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (this.config.authHeader) {
      headers[this.config.authHeader] = this.apiKey;
    } else {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const params = new URLSearchParams();
    params.append(this.config.searchParam || 'q', searchTerm);

    if (dateRange && this.config.dateParams) {
      params.append(this.config.dateParams.start, dateRange.start.toISOString());
      params.append(this.config.dateParams.end, dateRange.end.toISOString());
    }

    const response = await fetch(`${url}?${params}`, { headers });
    if (!response.ok) {
      throw new Error(`Custom API error: ${response.statusText}`);
    }

    const data = await response.json();
    return this.config.dataPath ? this.getNestedValue(data, this.config.dataPath) : data;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj) || [];
  }

  async transformToTrendData(items: any[], trendId: number): Promise<InsertTrendData[]> {
    const mapping = this.config.fieldMapping || {};
    
    return items.map(item => ({
      trendId,
      title: item[mapping.title || 'title'] || 'Custom API Result',
      content: item[mapping.content || 'content'] || item[mapping.description || 'description'],
      url: item[mapping.url || 'url'],
      author: item[mapping.author || 'author'],
      publishedAt: item[mapping.publishedAt || 'publishedAt'] ? new Date(item[mapping.publishedAt || 'publishedAt']) : new Date(),
      source: 'custom_api',
      value: String(parseFloat(item[mapping.value || 'score']) || 1),
      mentions: 1,
      sentiment: "0.0",
      engagement: item[mapping.engagement || 'metrics'] || {}
    }));
  }
}

export class TrendCollectorService {
  private services: Map<string, APIService> = new Map();

  async initializeServices(userId: number): Promise<void> {
    const sources = await storage.getSources(userId);
    
    for (const source of sources) {
      if (!source.isActive || !source.apiKey) continue;

      try {
        switch (source.type) {
          case 'news_api':
            this.services.set(source.id.toString(), new NewsAPIService(source.apiKey));
            break;
          case 'twitter':
            this.services.set(source.id.toString(), new TwitterAPIService(source.apiKey));
            break;
          case 'reddit':
            // Reddit uses existing service
            break;
          case 'custom':
            if (source.apiUrl) {
              this.services.set(source.id.toString(), new CustomAPIService(
                source.apiUrl,
                source.apiKey,
                source.config || {}
              ));
            }
            break;
        }
      } catch (error) {
        console.error(`Failed to initialize ${source.type} service:`, error);
      }
    }
  }

  async collectTrendData(trendId: number, searchTerm: string, sources: Source[], dateRange?: { start: Date; end: Date }): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const source of sources) {
      if (!source.isActive) continue;

      promises.push(this.collectFromSource(trendId, searchTerm, source, dateRange));
    }

    await Promise.allSettled(promises);
  }

  private async collectFromSource(
    trendId: number, 
    searchTerm: string, 
    source: Source, 
    dateRange?: { start: Date; end: Date }
  ): Promise<void> {
    try {
      let trendDataItems: InsertTrendData[] = [];

      if (source.type === 'reddit') {
        const config = source.config as any;
        const subreddit = config?.subreddit || 'all';
        const posts = await redditService.searchSubreddit(subreddit, searchTerm);
        
        trendDataItems = posts.map(post => ({
          trendId,
          title: post.title,
          content: post.title,
          url: post.url,
          author: post.subreddit,
          publishedAt: new Date(post.created_utc * 1000),
          source: 'reddit',
          value: String(post.score),
          mentions: 1,
          sentiment: "0.0",
          engagement: {
            score: post.score,
            comments: post.num_comments,
            subreddit: post.subreddit
          }
        }));
      } else {
        const service = this.services.get(source.id.toString());
        if (service) {
          const rawData = await service.collectData(searchTerm, dateRange);
          trendDataItems = await service.transformToTrendData(rawData, trendId);
        }
      }

      // Save all trend data items
      for (const item of trendDataItems) {
        await storage.addTrendData(item);
      }

      console.log(`Collected ${trendDataItems.length} items from ${source.type} for trend ${trendId}`);
    } catch (error) {
      console.error(`Error collecting from ${source.type}:`, error);
    }
  }
}

export const trendCollectorService = new TrendCollectorService();