import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Users, Eye } from 'lucide-react';

interface PresenceIndicatorProps {
  onlineUsers: Array<{ userId: number; username: string }>;
  className?: string;
}

export default function PresenceIndicator({ onlineUsers, className = '' }: PresenceIndicatorProps) {
  const [recentActivity, setRecentActivity] = useState<Map<number, Date>>(new Map());

  // Update activity timestamp when users change
  useEffect(() => {
    const now = new Date();
    onlineUsers.forEach(user => {
      setRecentActivity(prev => new Map(prev.set(user.userId, now)));
    });
  }, [onlineUsers]);

  // Clean up old activity after 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const cutoff = new Date(Date.now() - 30000); // 30 seconds ago
      setRecentActivity(prev => {
        const updated = new Map(prev);
        updated.forEach((timestamp, userId) => {
          if (timestamp < cutoff) {
            updated.delete(userId);
          }
        });
        return updated;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (onlineUsers.length === 0) {
    return (
      <div className={`flex items-center gap-2 text-muted-foreground ${className}`}>
        <Eye className="h-4 w-4" />
        <span className="text-sm">Only you</span>
      </div>
    );
  }

  const displayUsers = onlineUsers.slice(0, 3); // Show max 3 avatars
  const extraCount = onlineUsers.length - displayUsers.length;

  return (
    <TooltipProvider>
      <div className={`flex items-center gap-2 ${className}`}>
        <Eye className="h-4 w-4 text-[#ff6b9d]" />
        
        <div className="flex items-center -space-x-2">
          {displayUsers.map((user) => (
            <Tooltip key={user.userId}>
              <TooltipTrigger asChild>
                <div className="relative">
                  <Avatar className="h-8 w-8 border-2 border-background ring-2 ring-[#ff6b9d] ring-opacity-50">
                    <AvatarFallback className="bg-[#ff6b9d] text-white text-xs font-medium">
                      {user.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  {/* Online status indicator */}
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-background">
                    <div className="h-full w-full rounded-full bg-green-500 animate-pulse" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-muted-foreground">Viewing now</p>
              </TooltipContent>
            </Tooltip>
          ))}
          
          {extraCount > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Avatar className="h-8 w-8 border-2 border-background">
                  <AvatarFallback className="bg-muted text-muted-foreground text-xs font-medium">
                    +{extraCount}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent>
                <div>
                  <p className="font-medium">+{extraCount} more viewers</p>
                  <div className="mt-1 space-y-1">
                    {onlineUsers.slice(3).map(user => (
                      <p key={user.userId} className="text-xs text-muted-foreground">
                        {user.username}
                      </p>
                    ))}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        <Badge variant="secondary" className="text-xs">
          <Users className="h-3 w-3 mr-1" />
          {onlineUsers.length + 1} viewing
        </Badge>
      </div>
    </TooltipProvider>
  );
}