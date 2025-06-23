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
import FloatingActionButton from '@/components/ui/floating-action-button';

export default function Dashboard() {
  return (
    <div className="p-6">
      <Header 
        title="Dashboard" 
        subtitle="Welcome back! Here's your trend analysis overview."
      />
      
      <StatsCards />
      
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 min-w-0">
          <TrendChart />
        </div>
        <div className="min-w-0">
          <TopTrends />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="min-w-0">
          <TrendComparison />
        </div>
        <div className="min-w-0">
          <PersonalizedSuggestions />
        </div>
      </div>

      {/* New Real Data Dashboard Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="min-w-0">
          <TagUsageChart />
        </div>
        <div className="min-w-0">
          <KeywordAnalysisChart />
        </div>
        <div className="min-w-0">
          <SourceDistributionChart />
        </div>
      </div>
      
      <RecentActivity />
      
      <FloatingActionButton />
    </div>
  );
}
