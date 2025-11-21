import { logger } from '../middleware/logger';

export interface GitHubRepo {
  name: string;
  owner: string;
  description: string;
  stars: number;
  language: string;
  url: string;
  todayStars: number;
}

class GitHubService {
  async getTrendingRepos(language: string = '', since: string = 'daily'): Promise<GitHubRepo[]> {
    try {
      logger.info('Fetching trending GitHub repos', { language, since });
      
      const url = `https://api.gitterapp.com/repositories?language=${language}&since=${since}`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`GitHub trending API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      const repos: GitHubRepo[] = data.slice(0, 15).map((repo: any) => ({
        name: repo.name,
        owner: repo.owner,
        description: repo.description || 'No description available',
        stars: repo.stars || 0,
        language: repo.language || 'Unknown',
        url: repo.url,
        todayStars: repo.currentPeriodStars || 0
      }));
      
      logger.info('Fetched GitHub trending repos successfully', { count: repos.length });
      return repos;
      
    } catch (error) {
      logger.error('Error fetching GitHub trending repos', { error });
      return this.getMockRepos();
    }
  }
  
  private getMockRepos(): GitHubRepo[] {
    logger.warn('Using mock GitHub trending repos data');
    return [
      {
        name: 'ai-code-assistant',
        owner: 'openai-community',
        description: 'Open-source AI coding assistant with Claude and GPT-4 support',
        stars: 34521,
        language: 'TypeScript',
        url: 'https://github.com/trending',
        todayStars: 1234
      },
      {
        name: 'fast-api-framework',
        owner: 'python-devs',
        description: 'Modern, fast web framework for building APIs with Python',
        stars: 28910,
        language: 'Python',
        url: 'https://github.com/trending',
        todayStars: 892
      },
      {
        name: 'react-native-toolkit',
        owner: 'mobile-first',
        description: 'Complete toolkit for React Native development',
        stars: 15678,
        language: 'JavaScript',
        url: 'https://github.com/trending',
        todayStars: 543
      },
      {
        name: 'rust-web-server',
        owner: 'rust-lang',
        description: 'Lightning-fast web server built with Rust',
        stars: 12456,
        language: 'Rust',
        url: 'https://github.com/trending',
        todayStars: 421
      },
      {
        name: 'kubernetes-dashboard',
        owner: 'k8s-tools',
        description: 'Modern dashboard for Kubernetes cluster management',
        stars: 19234,
        language: 'Go',
        url: 'https://github.com/trending',
        todayStars: 387
      }
    ];
  }
}

export const githubService = new GitHubService();
