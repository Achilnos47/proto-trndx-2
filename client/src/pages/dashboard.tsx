import Header from '@/components/layout/header';
import StatsCards from '@/components/dashboard/stats-cards';
import TrendChart from '@/components/dashboard/trend-chart';
import TopTrends from '@/components/dashboard/top-trends';
import TrendComparison from '@/components/dashboard/trend-comparison';
import PersonalizedSuggestions from '@/components/dashboard/personalized-suggestions';
import RecentActivity from '@/components/dashboard/recent-activity';
import TagUsageChart from '@/components/dashboard/tag-usage-chart';
import KeywordAnalysisChart from '@/components/dashboard/keyword-analysis-chart';
import SourceDistributionChart from '@/components/dashboard/source-distribution-chart';
import AIInsightsSection from '@/components/dashboard/ai-insights-section';
import FloatingActionButton from '@/components/ui/floating-action-button';
import { TrendingBanner } from '@/components/TrendingBanner';
import { HackerNewsBanner } from '@/components/HackerNewsBanner';
import { GitHubTrendingBanner } from '@/components/GitHubTrendingBanner';
import { MomentumAlertBar } from '@/components/MomentumAlertBar';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const [createTrendDialogOpen, setCreateTrendDialogOpen] = useState(false);
  const [selectedTrendingSearch, setSelectedTrendingSearch] = useState('');
  const [selectedTrendUrl, setSelectedTrendUrl] = useState<string | null>(null);
  const [selectedTrendSource, setSelectedTrendSource] = useState<'google' | 'hackernews' | 'github'>('google');
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Banner collapse states with localStorage persistence
  const [googleTrendsCollapsed, setGoogleTrendsCollapsed] = useState(() => {
    return localStorage.getItem('trndx_google_trends_collapsed') === 'true';
  });
  const [hackerNewsCollapsed, setHackerNewsCollapsed] = useState(() => {
    return localStorage.getItem('trndx_hackernews_collapsed') === 'true';
  });
  const [githubCollapsed, setGithubCollapsed] = useState(() => {
    return localStorage.getItem('trndx_github_collapsed') === 'true';
  });

  // Persist collapse states to localStorage
  useEffect(() => {
    localStorage.setItem('trndx_google_trends_collapsed', String(googleTrendsCollapsed));
  }, [googleTrendsCollapsed]);

  useEffect(() => {
    localStorage.setItem('trndx_hackernews_collapsed', String(hackerNewsCollapsed));
  }, [hackerNewsCollapsed]);

  useEffect(() => {
    localStorage.setItem('trndx_github_collapsed', String(githubCollapsed));
  }, [githubCollapsed]);

  const createTrendMutation = useMutation({
    mutationFn: async (trendData: any) => {
      console.log('Creating trend with data:', trendData);
      console.log('Token in localStorage:', localStorage.getItem('trndx_token') ? 'exists' : 'missing');
      const response = await apiRequest('POST', '/api/trends', trendData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trends/momentum-alerts'] });
      setCreateTrendDialogOpen(false);
      setSelectedTrendingSearch('');
      toast({
        title: "Success",
        description: "Trend created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create trend",
        variant: "destructive",
      });
    },
  });

  const handleTrendingSearchClick = (search: string) => {
    setSelectedTrendingSearch(search);
    setSelectedTrendUrl(null); // Google Trends doesn't have direct URLs
    setSelectedTrendSource('google');
    setCreateTrendDialogOpen(true);
  };

  const handleHackerNewsClick = (title: string, url?: string) => {
    setSelectedTrendingSearch(title);
    setSelectedTrendUrl(url || null);
    setSelectedTrendSource('hackernews');
    setCreateTrendDialogOpen(true);
  };

  const handleGitHubClick = (repoName: string, url: string) => {
    setSelectedTrendingSearch(repoName);
    setSelectedTrendUrl(url);
    setSelectedTrendSource('github');
    setCreateTrendDialogOpen(true);
  };

  const handleQuickCreateTrend = () => {
    if (!selectedTrendingSearch) return;
    
    const sourceDescriptions = {
      google: 'Trending topic from Google Trends',
      hackernews: 'Trending story from Hacker News',
      github: 'Trending repository from GitHub'
    };

    const categories = {
      google: 'Trending',
      hackernews: 'Tech',
      github: 'Open Source'
    };

    const sources = {
      google: 'google_trends',
      hackernews: 'manual',
      github: 'manual'
    };
    
    createTrendMutation.mutate({
      name: selectedTrendingSearch,
      searchTerm: selectedTrendingSearch,
      category: categories[selectedTrendSource],
      description: sourceDescriptions[selectedTrendSource],
      source: sources[selectedTrendSource],
      isActive: true,
      status: 'active',
    });
  };


  const handleViewTrendDetails = (trendId: number) => {
    setLocation(`/trends?highlight=${trendId}`);
  };

  const handleCompareTrend = (trendId: number) => {
    setLocation(`/trends?compare=${trendId}`);
  };

  const handleAnalyzeTrend = (trendId: number) => {
    setLocation(`/ai?trendId=${trendId}`);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto p-6 pt-20 md:pt-6">
        <Header 
          title="Dashboard" 
          subtitle="Welcome back! Here's your trend analysis overview."
        />
        
        <TrendingBanner 
          onSearchClick={handleTrendingSearchClick}
          isCollapsed={googleTrendsCollapsed}
          onToggleCollapse={() => setGoogleTrendsCollapsed(!googleTrendsCollapsed)}
        />
        
        <HackerNewsBanner 
          onStoryClick={handleHackerNewsClick}
          isCollapsed={hackerNewsCollapsed}
          onToggleCollapse={() => setHackerNewsCollapsed(!hackerNewsCollapsed)}
        />
        
        <GitHubTrendingBanner 
          onRepoClick={handleGitHubClick}
          isCollapsed={githubCollapsed}
          onToggleCollapse={() => setGithubCollapsed(!githubCollapsed)}
        />
        
        <StatsCards />
        
        <MomentumAlertBar 
          onViewDetails={handleViewTrendDetails}
          onCompare={handleCompareTrend}
          onAnalyze={handleAnalyzeTrend}
        />
        
        <div className="grid grid-cols-1 2xl:grid-cols-3 gap-6 mb-8">
          <div className="2xl:col-span-2 min-w-0 w-full">
            <TrendChart />
          </div>
          <div className="min-w-0 w-full">
            <TopTrends />
          </div>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          <div className="min-w-0 w-full">
            <TrendComparison />
          </div>
          <div className="min-w-0 w-full">
            <PersonalizedSuggestions />
          </div>
        </div>

        {/* New Real Data Dashboard Graphs */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          <div className="min-w-0 w-full">
            <TagUsageChart />
          </div>
          <div className="min-w-0 w-full">
            <KeywordAnalysisChart />
          </div>
          <div className="min-w-0 w-full">
            <SourceDistributionChart />
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="mb-8">
          <AIInsightsSection />
        </div>
        
        <RecentActivity />
        
        <FloatingActionButton />
      </div>

      {/* Quick Create Trend Dialog */}
      <Dialog open={createTrendDialogOpen} onOpenChange={setCreateTrendDialogOpen}>
        <DialogContent data-testid="dialog-quick-create-trend">
          <DialogHeader>
            <DialogTitle>Track Trending Topic</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Start tracking "{selectedTrendingSearch}" as a new trend?
            </p>
            {selectedTrendUrl && (
              <Button
                variant="outline"
                onClick={() => window.open(selectedTrendUrl, '_blank')}
                className="w-full"
                data-testid="button-goto-source"
              >
                {selectedTrendSource === 'hackernews' ? 'Go To Article' : 'Go To Repository'}
              </Button>
            )}
            <div className="flex gap-3">
              <Button
                onClick={handleQuickCreateTrend}
                disabled={createTrendMutation.isPending}
                className="flex-1"
                data-testid="button-confirm-create-trend"
              >
                {createTrendMutation.isPending ? "Creating..." : "Track This Trend"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setCreateTrendDialogOpen(false)}
                disabled={createTrendMutation.isPending}
                data-testid="button-cancel-create-trend"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
