import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

import { 
  Home, 
  TrendingUp, 
  Database, 
  Tags, 
  Users,
  StickyNote,
  Settings,
  LogOut, 
  Menu,
  X 
} from "lucide-react";
import { HelpDialog } from "../help/help-dialog";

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
  {
    name: "Notes",
    path: "/notes",
    icon: StickyNote,
    disabled: false,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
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
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border text-[#ff5a5f] bg-[#1a1e3f]">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg from-vibrant-red to-bright-yellow flex items-center justify-center bg-[#1a1e3f]">
          </div>
          <span className="text-lg font-bold gradient-text text-[#ff5a5f] bg-[#1a1e3f]">TrndX</span>
        </div>
        {/* Close button - only visible on mobile */}
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 hover:bg-sidebar-accent focus:ring-2 focus:ring-bright-yellow md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Main navigation */}
      <div className="flex-1 overflow-y-auto bg-[#1a1e3f] text-[#ff5a5f]">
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
                  <Link href={item.path} className="flex items-center space-x-3 w-full text-[#cff2de] group">
                    <IconComponent className="h-5 w-5 group-hover:text-[#ff5a5f] transition-colors" />
                    <span className="text-sm font-medium group-hover:text-[#ff5a5f] transition-colors">{item.name}</span>
                  </Link>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-sidebar-border p-4 space-y-2 bg-[#1a1e3f] text-[#ff5a5f]">
        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
            <span className="text-xs font-bold text-[#bd4956]">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-[#ff5a5f]">{user?.username}</p>
            <p className="text-xs truncate text-[#c5e6d5]">{user?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-end pt-2">
          <HelpDialog />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="hover:text-foreground text-[#d1f4e0]"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="text-xs text-muted-foreground pt-2 border-t border-sidebar-border">
          <div className="flex justify-between">
            <span className="text-[#d1f4e0]">Active Trends:</span>
            <span className="text-[#d1f4e0]">{stats ? (stats as any).activeTrends || 0 : 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#d1f4e0]">Sources:</span>
            <span className="text-[#d1f4e0]">{stats ? (stats as any).activeSources || 0 : 0}</span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header - Always visible on mobile */}
      <header className="flex md:hidden items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-10 w-10 hover:bg-sidebar-accent focus:ring-2 focus:ring-bright-yellow text-[#ff5a5f] bg-[#ffffff1a]"
          aria-label={isOpen ? "Close Sidebar" : "Open Sidebar"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-vibrant-red to-bright-yellow flex items-center justify-center">
          </div>
          <span className="text-lg font-bold gradient-text">TrndX</span>
        </div>
        
        <div className="w-10" />
      </header>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onToggle}
        />
      )}
      {/* Sidebar - Mobile overlay or Desktop static */}
      <nav className={`
        ${isMobile ? 'fixed' : 'relative'} 
        ${isMobile ? 'top-0 left-0' : ''} w-64 h-screen flex flex-col bg-sidebar border-r border-sidebar-border
        transition-transform duration-300 ease-in-out
        ${isMobile ? 'z-50' : 'z-auto'}
        ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        ${isMobile ? '' : 'hidden md:flex'}
        flex-shrink-0
      `}>
        {renderSidebarContent()}
      </nav>
    </>
  );
}