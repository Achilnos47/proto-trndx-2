import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { 
  Home, 
  TrendingUp, 
  Database, 
  Tags, 
  Users,
  LogOut, 
  Menu,
  X 
} from "lucide-react";

const navigationItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: Home,
    disabled: false,
  },
  {
    name: "Trends",
    path: "/trends",
    icon: TrendingUp,
    disabled: false,
  },
  {
    name: "Sources",
    path: "/sources",
    icon: Database,
    disabled: false,
  },
  {
    name: "Tags",
    path: "/tags",
    icon: Tags,
    disabled: false,
  },
  {
    name: "Collaboration",
    path: "/collaboration",
    icon: Users,
    disabled: false,
  },
];

interface ResponsiveSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function ResponsiveSidebar({ isOpen, onToggle }: ResponsiveSidebarProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Close sidebar when navigating on mobile
  useEffect(() => {
    if (isMobile && isOpen) {
      onToggle();
    }
  }, [location]);

  // Handle escape key to close sidebar and prevent body scroll when open
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && isMobile) {
        onToggle();
      }
    };

    // Prevent body scroll when sidebar is open on mobile
    if (isMobile && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isMobile, onToggle]);

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    refetchInterval: 30000,
  });

  const renderSidebarContent = () => (
    <>
      {/* Branding section */}
      <div className="flex items-center space-x-2 p-4 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
          <span className="text-xs font-bold text-navy">TX</span>
        </div>
        <span className="text-lg font-bold gradient-text">TrndX</span>
      </div>

      {/* Main navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-2">
          {navigationItems.map((item) => {
            const isActive = location === item.path;
            const IconComponent = item.icon;
            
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
                    <IconComponent className="h-5 w-5" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                ) : (
                  <Link href={item.path} className="flex items-center space-x-3 w-full">
                    <IconComponent className="h-5 w-5" />
                    <span className="text-sm font-medium">{item.name}</span>
                    {item.path === '/trends' && stats && (stats as any).activeTrends > 0 && (
                      <span className="ml-auto text-xs bg-muted px-2 py-1 rounded-full">
                        {String((stats as any).activeTrends)}
                      </span>
                    )}
                    {item.path === '/sources' && stats && (stats as any).activeSources > 0 && (
                      <span className="ml-auto text-xs bg-muted px-2 py-1 rounded-full">
                        {String((stats as any).activeSources)}
                      </span>
                    )}
                  </Link>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-sidebar-border p-4 space-y-2">
        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
            <span className="text-xs font-bold text-navy">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.username}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        {stats && (
          <div className="text-xs text-muted-foreground pt-2 border-t border-sidebar-border">
            <div className="flex justify-between">
              <span>Active Trends:</span>
              <span>{(stats as any).activeTrends || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Sources:</span>
              <span>{(stats as any).activeSources || 0}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );

  // Render mobile version with overlay
  if (isMobile) {
    return (
      <>
        {/* Mobile Header with Hamburger Menu */}
        <header className="flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-10 w-10 hover:bg-sidebar-accent focus:ring-2 focus:ring-bright-yellow"
            aria-label={isOpen ? "Close Sidebar" : "Open Sidebar"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
              <span className="text-xs font-bold text-navy">TX</span>
            </div>
            <span className="text-lg font-bold gradient-text">TrndX</span>
          </div>
          
          <div className="w-10" />
        </header>

        {/* Mobile Overlay */}
        {isOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onToggle}
          />
        )}

        {/* Mobile Sidebar - Fixed overlay */}
        <nav className={`
          fixed top-0 left-0 w-64 h-screen flex flex-col bg-sidebar border-r border-sidebar-border
          transition-transform duration-300 ease-in-out z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          {renderSidebarContent()}
        </nav>
      </>
    );
  }

  // Render desktop version - participates in flex layout
  return (
    <nav className="sticky top-0 w-64 h-screen flex flex-col bg-sidebar border-r border-sidebar-border z-auto">
      {renderSidebarContent()}
    </nav>
  );
}