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

export default function Dashboard() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto p-6 pt-20 md:pt-6">
        <Header 
          title="Dashboard" 
          subtitle="Welcome back! Here's your trend analysis overview."
        />
        
        <StatsCards />
        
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
    </div>
  );
}
