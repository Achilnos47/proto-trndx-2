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
import { RedditBuzzHeatmap } from '@/components/RedditBuzzHeatmap';
import { MomentumAlertBar } from '@/components/MomentumAlertBar';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const [createTrendDialogOpen, setCreateTrendDialogOpen] = useState(false);
  const [selectedTrendingSearch, setSelectedTrendingSearch] = useState('');
  const [monitorThreadDialogOpen, setMonitorThreadDialogOpen] = useState(false);
  const [selectedRedditThread, setSelectedRedditThread] = useState<any>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const createTrendMutation = useMutation({
    mutationFn: async (trendData: any) => {
      const response = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trendData),
      });
      if (!response.ok) throw new Error('Failed to create trend');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trends/momentum-alerts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reddit/hot-threads'] });
      setCreateTrendDialogOpen(false);
      setSelectedTrendingSearch('');
      setMonitorThreadDialogOpen(false);
      setSelectedRedditThread(null);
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
    setCreateTrendDialogOpen(true);
  };

  const handleQuickCreateTrend = () => {
    if (!selectedTrendingSearch) return;
    
    createTrendMutation.mutate({
      name: selectedTrendingSearch,
      searchTerm: selectedTrendingSearch,
      category: 'Trending',
      description: `Trending topic from Google Trends`,
      isActive: true,
      status: 'active',
    });
  };

  const handleRedditThreadClick = (thread: any) => {
    setSelectedRedditThread(thread);
    setMonitorThreadDialogOpen(true);
  };

  const handleMonitorThread = () => {
    if (!selectedRedditThread) return;
    
    createTrendMutation.mutate({
      name: selectedRedditThread.title.substring(0, 100),
      searchTerm: selectedRedditThread.title,
      category: 'Reddit',
      description: `Hot thread from r/${selectedRedditThread.subreddit_display}`,
      source: 'reddit',
      sourceData: {
        url: selectedRedditThread.url,
        subreddit: selectedRedditThread.subreddit_display,
        score: selectedRedditThread.score,
        comments: selectedRedditThread.num_comments,
      },
      isActive: true,
      status: 'active',
    });
    setMonitorThreadDialogOpen(false);
    setSelectedRedditThread(null);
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
        
        <TrendingBanner onSearchClick={handleTrendingSearchClick} />
        
        <RedditBuzzHeatmap onThreadClick={handleRedditThreadClick} />
        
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

      {/* Monitor Reddit Thread Dialog */}
      <Dialog open={monitorThreadDialogOpen} onOpenChange={setMonitorThreadDialogOpen}>
        <DialogContent data-testid="dialog-monitor-reddit-thread">
          <DialogHeader>
            <DialogTitle>Monitor Reddit Thread</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedRedditThread && (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#ff5a5f]">
                    r/{selectedRedditThread.subreddit_display}
                  </p>
                  <p className="text-sm font-medium text-[#1a1e3f]">
                    {selectedRedditThread.title}
                  </p>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>👍 {selectedRedditThread.score} upvotes</span>
                    <span>💬 {selectedRedditThread.num_comments} comments</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Start monitoring this Reddit thread as a new trend?
                </p>
              </>
            )}
            <div className="flex gap-3">
              <Button
                onClick={handleMonitorThread}
                disabled={createTrendMutation.isPending}
                className="flex-1"
                data-testid="button-confirm-monitor-thread"
              >
                {createTrendMutation.isPending ? "Creating..." : "Monitor This Thread"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setMonitorThreadDialogOpen(false)}
                disabled={createTrendMutation.isPending}
                data-testid="button-cancel-monitor-thread"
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
