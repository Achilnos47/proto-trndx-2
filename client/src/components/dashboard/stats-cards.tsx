import { Card, CardContent } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Flame, Database, Zap } from 'lucide-react';

const statCards = [
  {
    title: 'Active Trends',
    key: 'activeTrends',
    icon: TrendingUp,
    color: 'from-blue-500 to-cyan-500',
    changeKey: 'trendsChange',
  },
  {
    title: 'Hot Trends',
    key: 'hotTrends',
    icon: Flame,
    color: 'from-vibrant-red to-pink-500',
    changeKey: 'hotTrendsChange',
  },
  {
    title: 'Data Sources',
    key: 'activeSources',
    icon: Database,
    color: 'from-bright-yellow to-orange-500',
    changeKey: 'sourcesChange',
  },
  {
    title: 'Data Points',
    key: 'totalDataPoints',
    icon: Zap,
    color: 'from-purple-500 to-indigo-500',
    changeKey: 'dataPointsChange',
  },
];

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="glass-card border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gray-500/20 loading-pulse"></div>
                <div className="w-12 h-4 bg-gray-500/20 rounded loading-pulse"></div>
              </div>
              <div className="w-16 h-8 bg-gray-500/20 rounded loading-pulse mb-1"></div>
              <div className="w-20 h-4 bg-gray-500/20 rounded loading-pulse"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((card) => {
        const Icon = card.icon;
        const value = stats?.[card.key] || 0;
        const change = Math.random() * 20 - 10; // Mock change percentage
        const isPositive = change > 0;
        
        return (
          <Card key={card.key} className="bg-card border hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${card.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className={`text-sm font-medium ${
                  isPositive ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'
                }`}>
                  {isPositive ? '+' : ''}{change.toFixed(1)}%
                </span>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-1">
                {card.key === 'totalDataPoints' ? `${(value / 1000).toFixed(1)}k` : value}
              </h3>
              <p className="text-muted-foreground text-sm">{card.title}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
