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
      <Card className="bg-card border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-foreground">Top Trends</CardTitle>
            <div className="w-16 h-6 bg-muted rounded loading-pulse"></div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg min-w-0">
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-lg bg-muted loading-pulse flex-shrink-0"></div>
                  <div className="min-w-0 flex-1">
                    <div className="w-24 h-4 bg-muted rounded loading-pulse mb-1"></div>
                    <div className="w-16 h-3 bg-muted rounded loading-pulse"></div>
                  </div>
                </div>
                <div className="w-12 h-4 bg-muted rounded loading-pulse flex-shrink-0"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-foreground">Top Trends</CardTitle>
          <Link href="/trends">
            <Button variant="ghost" className="text-primary hover:text-primary/80 text-sm font-medium p-0">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 space-y-4 overflow-hidden min-h-[320px]">
          {topTrends.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No trends tracked yet</p>
              <Link href="/trends">
                <Button className="bg-primary text-primary-foreground font-semibold">
                  Create Your First Trend
                </Button>
              </Link>
            </div>
          ) : (
            topTrends.map((trend: any, index: number) => {
              const isPositive = trend.momentum > 0;
              const colors = [
                'from-green-500 to-emerald-500',
                'from-pink-500 to-rose-500',
                'from-blue-500 to-cyan-500',
                'from-purple-500 to-indigo-500',
                'from-orange-500 to-yellow-500',
              ];
              
              return (
                <div
                  key={trend.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-all cursor-pointer min-w-0"
                >
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${colors[index % colors.length]} flex items-center justify-center flex-shrink-0`}>
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4 text-white trend-arrow" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-foreground truncate">{trend.name}</p>
                      <div className="flex items-center space-x-2">
                        <p className="text-xs text-muted-foreground truncate">{trend.category || 'General'}</p>
                        {trend.source && (
                          <Badge variant="outline" className="text-xs flex-shrink-0">
                            {trend.source}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium text-sm ${
                      isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {isPositive ? '+' : ''}{(trend.momentum * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">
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
