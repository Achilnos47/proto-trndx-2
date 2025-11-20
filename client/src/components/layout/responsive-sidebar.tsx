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
  // Initialize isMobile based on current window width to avoid flash of desktop layout
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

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
      setTimeout(() => onToggle(), 100); // Small delay to ensure navigation completes
    }
  }, [location, isMobile, isOpen, onToggle]);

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
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#ff5a5f] to-[#4ecdc4] flex items-center justify-center">
            <span className="text-xs font-bold text-white">TX</span>
          </div>
          <span className="text-lg font-bold text-[#1a1e3f]">TrndX</span>
        </div>
        {/* Close button - only visible on mobile */}
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggle();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggle();
            }}
            className="h-8 w-8 hover:bg-gray-100 text-[#1a1e3f] md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Main navigation */}
      <div className="flex-1 overflow-y-auto bg-white">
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
                  isActive ? 'bg-[#ff5a5f]/10 text-[#ff5a5f]' : 'hover:bg-gray-50 text-[#1a1e3f]'
                } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={item.disabled}
              >
                {item.disabled ? (
                  <div className="flex items-center space-x-3 w-full">
                    <IconComponent className="h-5 w-5" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                ) : (
                  <Link href={item.path} className="flex items-center space-x-3 w-full group">
                    <IconComponent className={`h-5 w-5 transition-colors ${
                      isActive ? 'text-[#ff5a5f]' : 'text-[#1a1e3f] group-hover:text-[#ff5a5f]'
                    }`} />
                    <span className={`text-sm font-medium transition-colors ${
                      isActive ? 'text-[#ff5a5f]' : 'text-[#1a1e3f] group-hover:text-[#ff5a5f]'
                    }`}>{item.name}</span>
                  </Link>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-gray-200 p-4 space-y-2 bg-white">
        <div className="flex items-center space-x-3 text-sm">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#ff5a5f] to-[#4ecdc4] flex items-center justify-center">
            <span className="text-xs font-bold text-white">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-[#1a1e3f]">{user?.username}</p>
            <p className="text-xs truncate text-gray-500">{user?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-end pt-2">
          <HelpDialog />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout()}
            className="hover:bg-gray-50 text-[#1a1e3f]"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="text-xs pt-2 border-t border-gray-200">
          <div className="flex justify-between text-gray-600">
            <span>Active Trends:</span>
            <span className="font-medium">{stats ? (stats as any).activeTrends || 0 : 0}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Sources:</span>
            <span className="font-medium">{stats ? (stats as any).activeSources || 0 : 0}</span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header - Always visible on mobile */}
      <header className="block md:hidden w-full bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="icon"
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggle();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggle();
            }}
            className="h-10 w-10 hover:bg-gray-100 border border-gray-200 text-[#1a1e3f]"
            aria-label={isOpen ? "Close Sidebar" : "Open Sidebar"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#ff5a5f] to-[#4ecdc4] flex items-center justify-center">
              <span className="text-xs font-bold text-white">TX</span>
            </div>
            <span className="text-lg font-bold text-[#1a1e3f]">TrndX</span>
          </div>
          
          <div className="w-10" />
        </div>
      </header>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle();
          }}
        />
      )}
      
      {/* Sidebar - Mobile overlay or Desktop static */}
      <nav className={`
        ${isMobile ? 'fixed' : 'relative'} 
        ${isMobile ? 'top-0 left-0' : ''} 
        w-64 h-screen flex flex-col bg-white border-r border-gray-200
        transition-transform duration-300 ease-in-out
        ${isMobile ? 'z-50' : 'z-auto'}
        ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        ${isMobile ? 'absolute' : 'hidden md:flex'}
        flex-shrink-0
        shadow-lg
      `}>
        {renderSidebarContent()}
      </nav>
    </>
  );
}