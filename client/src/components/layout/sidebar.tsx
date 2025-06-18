import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';
import {
  ChartLine,
  BarChart3,
  Database,
  TrendingUp,
  Users,
  Download,
  Settings,
  LogOut,
  Bell,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: BarChart3, color: 'text-bright-yellow' },
  { path: '/trends', label: 'Trends', icon: TrendingUp, color: 'text-gray-400' },
  { path: '/sources', label: 'Sources', icon: Database, color: 'text-gray-400' },
  { path: '/analytics', label: 'Analytics', icon: ChartLine, color: 'text-gray-400' },
  { 
    path: '/collaboration', 
    label: 'Collaboration', 
    icon: Users, 
    color: 'text-gray-400',
    tooltip: 'Share trend boards with your team',
    disabled: true
  },
  { path: '/export', label: 'Export', icon: Download, color: 'text-gray-400', disabled: true },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const unreadCount = notifications?.filter((n: any) => !n.isRead).length || 0;

  return (
    <nav className="glass-nav w-64 h-screen flex flex-col sticky top-0">
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
            <ChartLine className="w-6 h-6 text-navy" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">TrndX</h1>
            <p className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">Trend Analysis</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-6 space-y-2 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          const navButton = (
            <Button
              key={item.path}
              variant="ghost"
              asChild={!item.disabled}
              className={`sidebar-item w-full justify-start px-4 py-3 h-auto ${
                isActive ? 'bg-white/10' : 'hover:bg-white/10'
              } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={item.disabled}
            >
              {item.disabled ? (
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : item.color}`} />
                  <span className="font-medium text-white dark:text-white light:text-navy">{item.label}</span>
                  {item.path === '/trends' && stats?.activeTrends && (
                    <Badge variant="secondary" className="ml-auto bg-vibrant-red text-white">
                      {stats.activeTrends}
                    </Badge>
                  )}
                </div>
              ) : (
                <Link href={item.path} className="flex items-center space-x-3 w-full">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : item.color}`} />
                  <span className="font-medium text-white dark:text-white light:text-navy">{item.label}</span>
                  {item.path === '/trends' && stats?.activeTrends && (
                    <Badge variant="secondary" className="ml-auto bg-vibrant-red text-white">
                      {stats.activeTrends}
                    </Badge>
                  )}
                </Link>
              )}
            </Button>
          );

          if (item.tooltip) {
            return (
              <Tooltip key={item.path}>
                <TooltipTrigger asChild>
                  {navButton}
                </TooltipTrigger>
                <TooltipContent side="right" className="tooltip text-white">
                  {item.tooltip}
                </TooltipContent>
              </Tooltip>
            );
          }

          return navButton;
        })}
      </div>

      {/* User Profile - Bottom Section */}
      <div className="p-6 border-t border-gray-600 border-opacity-30 mt-auto">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {user?.firstName?.[0] || user?.username?.[0] || 'U'}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm text-white dark:text-white light:text-navy">
              {user?.firstName || user?.username || 'User'}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">{user?.plan || 'Free'} Plan</p>
          </div>
          {unreadCount > 0 && (
            <div className="relative">
              <Bell className="w-4 h-4 text-gray-400" />
              <span className="notification-badge absolute -top-1 -right-1 w-3 h-3 rounded-full text-xs flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            </div>
          )}
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600">Theme</span>
            <ThemeToggle />
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start px-0 py-2 text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-navy hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-navy/10"
            disabled
          >
            <Settings className="w-4 h-4 mr-3" />
            Settings
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            className="w-full justify-start px-0 py-2 text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-navy hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-navy/10"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Sign Out
          </Button>
        </div>
      </div>
    </nav>
  );
}
