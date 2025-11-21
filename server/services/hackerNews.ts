import { logger } from '../middleware/logger';

export interface HackerNewsStory {
  id: number;
  title: string;
  points: number;
  author: string;
  url?: string;
  num_comments: number;
  time: number;
}

class HackerNewsService {
  private baseUrl = 'https://hacker-news.firebaseio.com/v0';
  
  async getTopStories(limit: number = 15): Promise<HackerNewsStory[]> {
    try {
      logger.info('Fetching top stories from Hacker News', { limit });
      
      const topStoriesResponse = await fetch(`${this.baseUrl}/topstories.json`);
      if (!topStoriesResponse.ok) {
        throw new Error(`HN API error: ${topStoriesResponse.status}`);
      }
      
      const storyIds: number[] = await topStoriesResponse.json();
      const topStoryIds = storyIds.slice(0, limit);
      
      const storyPromises = topStoryIds.map(id => this.getStory(id));
      const stories = await Promise.all(storyPromises);
      
      const validStories = stories.filter((story): story is HackerNewsStory => story !== null);
      
      logger.info('Fetched HN top stories successfully', { count: validStories.length });
      return validStories;
      
    } catch (error) {
      logger.error('Error fetching HN top stories', { error });
      return this.getMockStories();
    }
  }
  
  private async getStory(id: number): Promise<HackerNewsStory | null> {
    try {
      const response = await fetch(`${this.baseUrl}/item/${id}.json`);
      if (!response.ok) return null;
      
      const data = await response.json();
      
      if (data.type !== 'story') return null;
      
      return {
        id: data.id,
        title: data.title,
        points: data.score || 0,
        author: data.by || 'unknown',
        url: data.url || `https://news.ycombinator.com/item?id=${data.id}`,
        num_comments: data.descendants || 0,
        time: data.time
      };
    } catch (error) {
      logger.error('Error fetching HN story', { id, error });
      return null;
    }
  }
  
  private getMockStories(): HackerNewsStory[] {
    logger.warn('Using mock HN stories data');
    return [
      {
        id: 1,
        title: 'Show HN: AI-powered code review assistant',
        points: 487,
        author: 'techfounder',
        url: 'https://news.ycombinator.com',
        num_comments: 143,
        time: Date.now() / 1000
      },
      {
        id: 2,
        title: 'How we scaled our database to handle 1M requests/second',
        points: 612,
        author: 'engineer',
        url: 'https://news.ycombinator.com',
        num_comments: 201,
        time: Date.now() / 1000
      },
      {
        id: 3,
        title: 'The state of JavaScript frameworks in 2025',
        points: 891,
        author: 'webdev',
        url: 'https://news.ycombinator.com',
        num_comments: 456,
        time: Date.now() / 1000
      },
      {
        id: 4,
        title: 'Open source alternative to Figma reaches 1.0',
        points: 1243,
        author: 'designer',
        url: 'https://news.ycombinator.com',
        num_comments: 287,
        time: Date.now() / 1000
      },
      {
        id: 5,
        title: 'Why we moved from microservices back to a monolith',
        points: 734,
        author: 'cto',
        url: 'https://news.ycombinator.com',
        num_comments: 389,
        time: Date.now() / 1000
      }
    ];
  }
}

export const hackerNewsService = new HackerNewsService();
