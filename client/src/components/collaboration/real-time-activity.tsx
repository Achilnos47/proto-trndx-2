import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { 
  MessageSquare, 
  TrendingUp, 
  Heart, 
  Trash2, 
  UserPlus, 
  UserMinus,
  Activity
} from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'comment_added' | 'trend_added' | 'trend_removed' | 'like_toggled' | 'presence_update';
  user: {
    id: number;
    username: string;
  };
  data: any;
  timestamp: string;
}

interface RealTimeActivityProps {
  activities: ActivityItem[];
  maxItems?: number;
  className?: string;
}

export default function RealTimeActivity({ 
  activities, 
  maxItems = 10, 
  className = '' 
}: RealTimeActivityProps) {
  const [displayActivities, setDisplayActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    // Sort by timestamp and limit to max items
    const sorted = [...activities]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, maxItems);
    
    setDisplayActivities(sorted);
  }, [activities, maxItems]);

  const getActivityIcon = (activity: ActivityItem) => {
    const { type, data } = activity;
    switch (type) {
      case 'comment_added':
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'trend_added':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'trend_removed':
        return <Trash2 className="h-4 w-4 text-red-500" />;
      case 'like_toggled':
        return <Heart className="h-4 w-4 text-pink-500" />;
      case 'presence_update':
        return data?.action === 'joined' 
          ? <UserPlus className="h-4 w-4 text-green-500" />
          : <UserMinus className="h-4 w-4 text-gray-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityDescription = (activity: ActivityItem) => {
    const { type, user, data } = activity;
    
    switch (type) {
      case 'comment_added':
        return (
          <span>
            <span className="font-medium">{user.username}</span> added a comment
            {data.comment?.content && (
              <span className="text-muted-foreground ml-1">
                "{data.comment.content.slice(0, 50)}{data.comment.content.length > 50 ? '...' : ''}"
              </span>
            )}
          </span>
        );
      
      case 'trend_added':
        return (
          <span>
            <span className="font-medium">{user.username}</span> added trend{' '}
            <span className="font-medium text-[#ff6b9d]">
              {data.trend?.name || 'Unknown Trend'}
            </span>
          </span>
        );
      
      case 'trend_removed':
        return (
          <span>
            <span className="font-medium">{user.username}</span> removed a trend
          </span>
        );
      
      case 'like_toggled':
        return (
          <span>
            <span className="font-medium">{user.username}</span>{' '}
            {data.liked ? 'liked' : 'unliked'} the board
          </span>
        );
      
      case 'presence_update':
        if (data.action === 'joined') {
          return (
            <span>
              <span className="font-medium">{user.username}</span> joined the board
            </span>
          );
        } else if (data.action === 'left') {
          return (
            <span>
              <span className="font-medium">{user.username}</span> left the board
            </span>
          );
        } else {
          return (
            <span>
              <span className="font-medium">{user.username}</span> disconnected
            </span>
          );
        }
      
      default:
        return (
          <span>
            <span className="font-medium">{user.username}</span> performed an action
          </span>
        );
    }
  };

  if (displayActivities.length === 0) {
    return (
      <Card className={`${className} bg-card border`}>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#ff6b9d]" />
            Live Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
            <p className="text-xs">Activity will appear here as users interact with the board</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${className} bg-card border`}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#ff6b9d]" />
          Live Activity
          <Badge variant="secondary" className="ml-auto">
            {displayActivities.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px] px-6 pb-6">
          <div className="space-y-4">
            {displayActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 group">
                <div className="flex-shrink-0 mt-1">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-[#ff6b9d] text-white text-xs">
                      {activity.user.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {getActivityIcon(activity)}
                    <div className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </div>
                  </div>
                  
                  <div className="text-sm leading-relaxed">
                    {getActivityDescription(activity)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}