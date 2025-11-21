import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Flame, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";

interface TrendingSearch {
  title: string;
  formattedTraffic: string;
}

interface TrendingSearchesResponse {
  searches: TrendingSearch[];
  region: string;
  updatedAt: string;
  source: string;
}

interface TrendingBannerProps {
  onSearchClick?: (search: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function TrendingBanner({ onSearchClick, isCollapsed = false, onToggleCollapse }: TrendingBannerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const { data, isLoading, error } = useQuery<TrendingSearchesResponse>({
    queryKey: ['/api/trending-searches'],
    refetchInterval: 30 * 60 * 1000, // Refetch every 30 minutes
    staleTime: 30 * 60 * 1000,
  });

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    
    const scrollAmount = 300;
    const newScrollLeft = direction === 'left'
      ? scrollContainerRef.current.scrollLeft - scrollAmount
      : scrollContainerRef.current.scrollLeft + scrollAmount;
    
    scrollContainerRef.current.scrollTo({
      left: newScrollLeft,
      behavior: 'smooth'
    });
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  };

  if (isLoading) {
    return (
      <div className="w-full bg-gradient-to-r from-[#ff5a5f]/5 via-[#ff1af7]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded w-1/3 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.searches || data.searches.length === 0) {
    return null; // Gracefully hide if no data
  }

  return (
    <Card className="w-full bg-gradient-to-r from-[#ff5a5f]/5 via-[#ff1af7]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg mb-6 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-2 text-[#1a1e3f]">
            <Flame className="h-5 w-5 text-[#ff5a5f]" />
            <span className="font-semibold text-sm">Trending Now on Google</span>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            Powered by Google Trends
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-6 w-6 ml-2"
            data-testid="button-toggle-google-trends"
          >
            {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </div>

        {!isCollapsed && (<div className="relative">
          {/* Left scroll button */}
          {showLeftArrow && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-md h-8 w-8"
              onClick={() => scroll('left')}
              data-testid="button-scroll-left"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}

          {/* Scrollable container */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            data-testid="container-trending-searches"
          >
            {data.searches.map((search, index) => (
              <button
                key={index}
                onClick={() => onSearchClick?.(search.title)}
                className="flex-shrink-0 group cursor-pointer"
                data-testid={`button-trending-${index}`}
              >
                <div className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#d1f4e0]/20 border border-gray-200 hover:border-[#ff5a5f] rounded-full transition-all duration-200 shadow-sm hover:shadow-md">
                  <TrendingUp className="h-4 w-4 text-[#ff5a5f] group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium text-[#1a1e3f] whitespace-nowrap">
                    {search.title}
                  </span>
                  {search.formattedTraffic && (
                    <span className="text-xs text-muted-foreground">
                      {search.formattedTraffic}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Right scroll button */}
          {showRightArrow && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-md h-8 w-8"
              onClick={() => scroll('right')}
              data-testid="button-scroll-right"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>)}
      </div>

      {/* Hide scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </Card>
  );
}
