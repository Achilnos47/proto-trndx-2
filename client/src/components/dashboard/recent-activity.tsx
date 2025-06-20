import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Plus, AlertTriangle, BarChart3, ArrowRight } from 'lucide-react';

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'trend_created':
    case 'user_registered':
      return Plus;
    case 'data_collected':
      return BarChart3;
    case 'alert_triggered':
      return AlertTriangle;
    default:
      return BarChart3;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'trend_created':
    case 'user_registered':
      return 'from-green-500 to-emerald-500';
    case 'data_collected':
      return 'from-blue-500 to-cyan-500';
    case 'alert_triggered':
      return 'from-vibrant-red to-pink-500';
    default:
      return 'from-gray-500 to-gray-600';
  }
};

export default function RecentActivity() {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['/api/activities'],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <Card className="glass-card border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-[#ff5a5f]">Recent Activity</CardTitle>
            <div className="w-16 h-6 bg-gray-500/20 rounded loading-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-4 p-4 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-gray-500/20 loading-pulse flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="w-48 h-4 bg-gray-500/20 rounded loading-pulse mb-2"></div>
                  <div className="w-20 h-3 bg-gray-500/20 rounded loading-pulse"></div>
                </div>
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
          <CardTitle className="text-xl font-bold text-[#ff5a5f]">Recent Activity</CardTitle>
          <Button 
            variant="ghost" 
            className="text-[#ff5a5f] hover:text-[#ff5a5f]/80 text-sm font-medium p-0"
            disabled={activities.length === 0}
          >
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-foreground/80 mb-4 font-medium">No recent activity</p>
              <p className="text-muted-foreground text-sm">Your activity will appear here as you use TrndX</p>
            </div>
          ) : (
            activities.slice(0, 5).map((activity: any) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              
              return (
                <div
                  key={activity.id}
                  className="flex items-start space-x-4 p-4 rounded-lg hover:bg-white/5 transition-all"
                >
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${colorClass} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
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
