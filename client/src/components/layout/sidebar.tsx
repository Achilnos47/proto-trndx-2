import { useState, useEffect } from 'react';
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
  Tag,
  Menu,
  X,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: BarChart3, color: 'text-bright-yellow' },
  { path: '/trends', label: 'Trends', icon: TrendingUp, color: 'text-gray-400' },
  { path: '/sources', label: 'Sources', icon: Database, color: 'text-gray-400' },
  { path: '/analytics', label: 'Analytics', icon: ChartLine, color: 'text-gray-400' },
  { path: '/tags', label: 'Tags', icon: Tag, color: 'text-gray-400' },
  { 
    path: '/collaboration', 
    label: 'Collaboration', 
    icon: Users, 
    color: 'text-gray-400',
    tooltip: 'Share trend boards with your team'
  },
  { path: '/export', label: 'Export', icon: Download, color: 'text-gray-400', disabled: true },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(false); // Close mobile sidebar on desktop
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Close sidebar when navigating on mobile
  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  }, [location, isMobile]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0;

  return (
    <div>
      {/* Mobile Header with Hamburger Menu */}
      {isMobile && (
        <header className="flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-9 w-9"
            aria-label="Toggle Sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
              <span className="text-xs font-bold text-navy">TX</span>
            </div>
            <span className="text-lg font-bold gradient-text">TrndX</span>
          </div>
          
          <div className="w-9" />
        </header>
      )}

      {/* Mobile Overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <nav className={`
        ${isMobile ? 'fixed' : 'sticky'} 
        ${isMobile ? (isSidebarOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        ${isMobile ? 'z-50' : 'z-auto'}
        w-64 h-screen flex flex-col top-0 bg-sidebar border-r border-sidebar-border
        transition-transform duration-300 ease-in-out md:translate-x-0
      `}>
        {/* Close button for mobile */}
        {isMobile && (
          <div className="flex justify-end p-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
            <ChartLine className="w-6 h-6 text-navy" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">TrndX</h1>
            <p className="text-xs text-muted-foreground">Trend Analysis</p>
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
                isActive ? 'bg-sidebar-accent' : 'hover:bg-sidebar-accent'
              } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={item.disabled}
            >
              {item.disabled ? (
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : 'text-sidebar-foreground'}`} />
                  <span className="font-medium text-sidebar-foreground">{item.label}</span>
                  {item.path === '/trends' && stats?.activeTrends && (
                    <Badge variant="secondary" className="ml-auto bg-vibrant-red text-white">
                      {stats.activeTrends}
                    </Badge>
                  )}
                </div>
              ) : (
                <Link href={item.path} className="flex items-center space-x-3 w-full">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : 'text-sidebar-foreground'}`} />
                  <span className="font-medium text-sidebar-foreground">{item.label}</span>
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
      <div className="p-6 border-t border-sidebar-border mt-auto">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {user?.firstName?.[0] || user?.username?.[0] || 'U'}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm text-sidebar-foreground">
              {user?.firstName || user?.username || 'User'}
            </p>
            <p className="text-xs text-muted-foreground">{user?.plan || 'Free'} Plan</p>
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
            <span className="text-sm text-muted-foreground">Theme</span>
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
    </div>
  );
}
