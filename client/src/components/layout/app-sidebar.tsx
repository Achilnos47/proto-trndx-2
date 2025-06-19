import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChartLine, BarChart3, TrendingUp, Database, Tag, Users, Download, Bell, User, LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

export default function AppSidebar() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000,
  });

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    refetchInterval: 10000,
  });

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Sidebar variant="sidebar" collapsible="offcanvas">
      <SidebarHeader>
        <div className="flex items-center space-x-3 p-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center shrink-0">
            <ChartLine className="w-6 h-6 text-navy" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold gradient-text truncate">TrndX</h1>
            <p className="text-xs text-muted-foreground truncate">Trend Analysis</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      disabled={item.disabled}
                      tooltip={item.tooltip}
                      className="w-full"
                    >
                      <a href={item.path} className="flex items-center gap-3 px-3 py-2 rounded-lg transition-all">
                        <Icon className={`w-5 h-5 ${isActive ? 'text-bright-yellow' : item.color}`} />
                        <span className="truncate">{item.label}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Quick Stats */}
        <SidebarGroup>
          <SidebarGroupLabel>Quick Stats</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-2 px-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Active Trends</span>
                <Badge variant="secondary" className="text-xs">
                  {(stats as any)?.activeTrends || 0}
                </Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Hot Trends</span>
                <Badge variant="destructive" className="text-xs">
                  {(stats as any)?.hotTrends || 0}
                </Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Sources</span>
                <Badge variant="outline" className="text-xs">
                  {(stats as any)?.activeSources || 0}
                </Badge>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <User className="w-4 h-4" />
                  <div className="flex flex-col items-start text-left min-w-0">
                    <span className="text-sm font-medium truncate">
                      {user?.firstName || user?.username || 'User'}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize truncate">
                      {user?.plan?.toLowerCase() || 'free'} plan
                    </span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-56">
                <DropdownMenuItem onClick={toggleTheme}>
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4 mr-2" />
                      Light mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 mr-2" />
                      Dark mode
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* Notifications */}
        {unreadCount > 0 && (
          <div className="px-2 py-1">
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Bell className="w-4 h-4 mr-2" />
              <span className="truncate">Notifications</span>
              <Badge variant="destructive" className="ml-auto text-xs">
                {unreadCount}
              </Badge>
            </Button>
          </div>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}