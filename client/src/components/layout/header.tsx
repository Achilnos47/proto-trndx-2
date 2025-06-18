import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPatch } from '@/lib/api';
import { Search, Bell, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['/api/notifications'],
    refetchInterval: 10000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: number) => apiPatch(`/api/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
  });

  const unreadNotifications = notifications.filter((n: any) => !n.isRead);

  const handleNotificationClick = (notification: any) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  return (
    <header className="mb-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
          {subtitle && <p className="text-gray-400">{subtitle}</p>}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search trends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-card pl-10 pr-4 py-2 w-64 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-bright-yellow focus:ring-opacity-50"
            />
          </div>
          
          {/* Notifications */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="glass-card p-3 bg-white/5 border-white/20 hover:bg-white/10 relative">
                <Bell className="h-5 w-5 text-white" />
                {unreadNotifications.length > 0 && (
                  <Badge className="notification-badge absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 glass-card border-white/20 bg-navy/90 backdrop-blur-xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">Notifications</h3>
                  <Badge variant="secondary" className="bg-vibrant-red text-white">
                    {unreadNotifications.length}
                  </Badge>
                </div>
                
                <ScrollArea className="h-72">
                  {notifications.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No notifications yet</p>
                  ) : (
                    <div className="space-y-2">
                      {notifications.map((notification: any) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`p-3 rounded-lg cursor-pointer transition-all ${
                            notification.isRead 
                              ? 'bg-white/5 hover:bg-white/10' 
                              : 'bg-vibrant-red/10 hover:bg-vibrant-red/20'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-sm text-white">
                                {notification.title}
                              </h4>
                              <p className="text-xs text-gray-400 mt-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                              </p>
                            </div>
                            {!notification.isRead && (
                              <div className="w-2 h-2 rounded-full bg-vibrant-red mt-1 ml-2"></div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            </PopoverContent>
          </Popover>
          
          {/* Profile Menu */}
          <Button variant="ghost" className="glass-card p-3 bg-white/5 border-white/20 hover:bg-white/10">
            <User className="h-5 w-5 text-white" />
          </Button>
        </div>
      </div>
    </header>
  );
}
