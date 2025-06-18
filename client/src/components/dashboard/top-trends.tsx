import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';

export default function TopTrends() {
  const { data: topTrends = [], isLoading } = useQuery({
    queryKey: ['/api/dashboard/top-trends'],
    refetchInterval: 60000, // Refresh every minute
  });

  if (isLoading) {
    return (
      <Card className="glass-card border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-white">Top Trends</CardTitle>
            <div className="w-16 h-6 bg-gray-500/20 rounded loading-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-500/20 loading-pulse"></div>
                  <div>
                    <div className="w-24 h-4 bg-gray-500/20 rounded loading-pulse mb-1"></div>
                    <div className="w-16 h-3 bg-gray-500/20 rounded loading-pulse"></div>
                  </div>
                </div>
                <div className="w-12 h-4 bg-gray-500/20 rounded loading-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-white/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-white">Top Trends</CardTitle>
          <Link href="/trends">
            <Button variant="ghost" className="text-bright-yellow hover:text-yellow-300 text-sm font-medium p-0">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topTrends.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">No trends tracked yet</p>
              <Link href="/trends">
                <Button className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold">
                  Create Your First Trend
                </Button>
              </Link>
            </div>
          ) : (
            topTrends.map((trend: any, index: number) => {
              const isPositive = trend.momentum > 0;
              const colors = [
                'from-green-500 to-emerald-500',
                'from-vibrant-red to-pink-500',
                'from-blue-500 to-cyan-500',
                'from-purple-500 to-indigo-500',
                'from-orange-500 to-yellow-500',
              ];
              
              return (
                <div
                  key={trend.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${colors[index % colors.length]} flex items-center justify-center`}>
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4 text-white trend-arrow" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white">{trend.name}</p>
                      <div className="flex items-center space-x-2">
                        <p className="text-xs text-gray-400">{trend.category || 'General'}</p>
                        {trend.source && (
                          <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                            {trend.source}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium text-sm ${
                      isPositive ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {isPositive ? '+' : ''}{(trend.momentum * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-400">
                      {trend.totalMentions || 0} mentions
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
