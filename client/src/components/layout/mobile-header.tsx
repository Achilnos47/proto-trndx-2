import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

export default function MobileHeader() {
  const { toggleSidebar, isMobile } = useSidebar();

  if (!isMobile) return null;

  const handleToggle = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSidebar();
  };

  return (
    <header className="flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 md:hidden">
      <Button
        variant="ghost"
        size="icon"
        onTouchEnd={handleToggle}
        onClick={handleToggle}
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
      
      <div className="w-9" /> {/* Spacer for center alignment */}
    </header>
  );
}