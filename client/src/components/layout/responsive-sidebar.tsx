import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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

export default function ResponsiveSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(false);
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

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000,
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    refetchInterval: 10000,
  });

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0;

  return (
    <>
      {/* Mobile Header with Hamburger Menu */}
      {isMobile && (
        <header className="flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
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

      {/* Mobile Sidebar */}
      {isMobile && isSidebarOpen && (
        <nav className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform translate-x-0 transition-transform duration-300 ease-in-out">
          {/* Close button for mobile */}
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
              
              return (
                <Button
                  key={item.path}
                  variant="ghost"
                  asChild={!item.disabled}
                  className={`w-full justify-start px-4 py-3 h-auto ${
                    isActive ? 'bg-sidebar-accent' : 'hover:bg-sidebar-accent'
                  } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={item.disabled}
                >
                  {item.disabled ? (
                    <div className="flex items-center space-x-3 w-full">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : 'text-sidebar-foreground'}`} />
                      <span className="font-medium text-sidebar-foreground">{item.label}</span>
                    </div>
                  ) : (
                    <Link href={item.path} className="flex items-center space-x-3 w-full">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : item.color}`} />
                      <span className="font-medium">{item.label}</span>
                      {item.path === '/trends' && (stats as any)?.activeTrends && (
                        <Badge variant="secondary" className="ml-auto bg-vibrant-red text-white">
                          {(stats as any).activeTrends}
                        </Badge>
                      )}
                      {item.path === '/sources' && (stats as any)?.activeSources && (
                        <Badge variant="secondary" className="ml-auto bg-blue-500 text-white">
                          {(stats as any).activeSources}
                        </Badge>
                      )}
                    </Link>
                  )}
                </Button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-6 space-y-4 border-t border-sidebar-border">
            {/* Notifications */}
            {unreadCount > 0 && (
              <Button variant="ghost" className="w-full justify-start px-0 py-2">
                <Bell className="w-4 h-4 mr-3" />
                Notifications
                <Badge variant="destructive" className="ml-auto">
                  {unreadCount}
                </Badge>
              </Button>
            )}

            {/* Theme Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>

            {/* User Info & Actions */}
            <div className="space-y-2">
              <div className="text-sm">
                <p className="font-medium">{user?.firstName || user?.username || 'User'}</p>
                <p className="text-muted-foreground capitalize">{user?.plan?.toLowerCase() || 'free'} plan</p>
              </div>
              
              <Button
                variant="ghost"
                disabled
                className="w-full justify-start px-0 py-2 text-gray-400"
              >
                <Settings className="w-4 h-4 mr-3" />
                Settings
              </Button>
              
              <Button
                variant="ghost"
                onClick={logout}
                className="w-full justify-start px-0 py-2 text-gray-400 hover:text-white"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
              </Button>
            </div>
          </div>
        </nav>
      )}

      {/* Desktop Sidebar */}
      {!isMobile && (
        <nav className="sticky top-0 w-64 h-screen flex flex-col bg-sidebar border-r border-sidebar-border">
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
              
              return (
                <Button
                  key={item.path}
                  variant="ghost"
                  asChild={!item.disabled}
                  className={`w-full justify-start px-4 py-3 h-auto ${
                    isActive ? 'bg-sidebar-accent' : 'hover:bg-sidebar-accent'
                  } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={item.disabled}
                >
                  {item.disabled ? (
                    <div className="flex items-center space-x-3 w-full">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : 'text-sidebar-foreground'}`} />
                      <span className="font-medium text-sidebar-foreground">{item.label}</span>
                    </div>
                  ) : (
                    <Link href={item.path} className="flex items-center space-x-3 w-full">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : item.color}`} />
                      <span className="font-medium">{item.label}</span>
                      {item.path === '/trends' && (stats as any)?.activeTrends && (
                        <Badge variant="secondary" className="ml-auto bg-vibrant-red text-white">
                          {(stats as any).activeTrends}
                        </Badge>
                      )}
                      {item.path === '/sources' && (stats as any)?.activeSources && (
                        <Badge variant="secondary" className="ml-auto bg-blue-500 text-white">
                          {(stats as any).activeSources}
                        </Badge>
                      )}
                    </Link>
                  )}
                </Button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-6 space-y-4 border-t border-sidebar-border">
            {/* Notifications */}
            {unreadCount > 0 && (
              <Button variant="ghost" className="w-full justify-start px-0 py-2">
                <Bell className="w-4 h-4 mr-3" />
                Notifications
                <Badge variant="destructive" className="ml-auto">
                  {unreadCount}
                </Badge>
              </Button>
            )}

            {/* Theme Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>

            {/* User Info & Actions */}
            <div className="space-y-2">
              <div className="text-sm">
                <p className="font-medium">{user?.firstName || user?.username || 'User'}</p>
                <p className="text-muted-foreground capitalize">{user?.plan?.toLowerCase() || 'free'} plan</p>
              </div>
              
              <Button
                variant="ghost"
                disabled
                className="w-full justify-start px-0 py-2 text-gray-400"
              >
                <Settings className="w-4 h-4 mr-3" />
                Settings
              </Button>
              
              <Button
                variant="ghost"
                onClick={logout}
                className="w-full justify-start px-0 py-2 text-gray-400 hover:text-white"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
              </Button>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}