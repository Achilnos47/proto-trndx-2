import { type InsertTrendData } from '@shared/schema';

interface RedditPost {
  title: string;
  score: number;
  num_comments: number;
  created_utc: number;
  subreddit: string;
  url: string;
}

interface RedditApiResponse {
  data: {
    children: Array<{
      data: RedditPost;
    }>;
  };
}

export class RedditService {
  private readonly baseUrl = 'https://www.reddit.com/r';
  private readonly userAgent = 'TrndX-Bot/1.0';

  async searchSubreddit(subreddit: string, query: string, limit: number = 25): Promise<RedditPost[]> {
    try {
      const url = `${this.baseUrl}/${subreddit}/search.json?q=${encodeURIComponent(query)}&restrict_sr=1&limit=${limit}&sort=new`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': this.userAgent,
        },
      });

      if (!response.ok) {
        throw new Error(`Reddit API error: ${response.status}`);
      }

      const data: RedditApiResponse = await response.json();
      return data.data.children.map(child => child.data);
    } catch (error) {
      console.error('Error fetching Reddit data:', error);
      return [];
    }
  }

  async getHotPosts(subreddit: string, limit: number = 25): Promise<RedditPost[]> {
    try {
      const url = `${this.baseUrl}/${subreddit}/hot.json?limit=${limit}`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': this.userAgent,
        },
      });

      if (!response.ok) {
        throw new Error(`Reddit API error: ${response.status}`);
      }

      const data: RedditApiResponse = await response.json();
      return data.data.children.map(child => child.data);
    } catch (error) {
      console.error('Error fetching Reddit data:', error);
      return [];
    }
  }

  calculateTrendValue(posts: RedditPost[]): number {
    if (posts.length === 0) return 0;

    const totalScore = posts.reduce((sum, post) => sum + post.score, 0);
    const totalComments = posts.reduce((sum, post) => sum + post.num_comments, 0);
    const avgScore = totalScore / posts.length;
    const avgComments = totalComments / posts.length;
    
    // Weighted score combining upvotes and engagement
    return Math.round((avgScore * 0.7 + avgComments * 0.3) * 100) / 100;
  }

  calculateSentiment(posts: RedditPost[]): number {
    // Simple sentiment analysis based on engagement ratio
    if (posts.length === 0) return 0;

    const avgEngagementRatio = posts.reduce((sum, post) => {
      const engagement = post.num_comments / Math.max(post.score, 1);
      return sum + Math.min(engagement, 1); // Cap at 1 to avoid skewing
    }, 0) / posts.length;

    // Convert to sentiment scale (-1 to 1)
    return Math.round((avgEngagementRatio * 2 - 1) * 100) / 100;
  }

  async collectTrendData(trendId: number, subreddit: string, query?: string): Promise<InsertTrendData> {
    const posts = query 
      ? await this.searchSubreddit(subreddit, query)
      : await this.getHotPosts(subreddit);

    const value = this.calculateTrendValue(posts);
    const mentions = posts.length;
    const sentiment = this.calculateSentiment(posts);

    return {
      trendId,
      value: value.toString(),
      mentions,
      sentiment: sentiment.toString(),
      metadata: {
        source: 'reddit',
        subreddit,
        query,
        posts: posts.slice(0, 5).map(post => ({
          title: post.title,
          score: post.score,
          comments: post.num_comments,
          url: post.url,
        })),
      },
    };
  }

  async getHotThreads(subreddits: string[], limit: number = 20): Promise<Array<RedditPost & { subreddit_display: string }>> {
    try {
      // If no subreddits provided, use r/all
      const targetSubreddits = subreddits.length > 0 ? subreddits : ['all'];
      
      // Fetch hot posts from each subreddit
      const allPosts = await Promise.all(
        targetSubreddits.map(async (subreddit) => {
          const posts = await this.getHotPosts(subreddit, Math.ceil(limit / targetSubreddits.length));
          return posts.map(post => ({
            ...post,
            subreddit_display: post.subreddit
          }));
        })
      );

      // Flatten and sort by score
      const flatPosts = allPosts.flat();
      const sortedPosts = flatPosts.sort((a, b) => b.score - a.score);
      
      // Return top N
      return sortedPosts.slice(0, limit);
    } catch (error) {
      console.error('Error fetching hot Reddit threads:', error);
      return [];
    }
  }
}

export const redditService = new RedditService();
