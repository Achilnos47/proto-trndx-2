import { useQuery } from "@tanstack/react-query";
import { Flame, ChevronLeft, ChevronRight, MessageCircle, ArrowUpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";

interface HackerNewsStory {
  id: number;
  title: string;
  points: number;
  author: string;
  url?: string;
  num_comments: number;
  time: number;
}

interface HackerNewsBannerProps {
  onStoryClick?: (title: string, url?: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function HackerNewsBanner({ onStoryClick, isCollapsed = false, onToggleCollapse }: HackerNewsBannerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const { data, isLoading, error } = useQuery<HackerNewsStory[]>({
    queryKey: ['/api/hackernews/top-stories'],
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    staleTime: 5 * 60 * 1000,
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
      <div className="w-full bg-gradient-to-r from-[#ff6600]/5 via-[#ff5a5f]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded w-1/3 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data || data.length === 0) {
    return null;
  }

  return (
    <Card className="w-full bg-gradient-to-r from-[#ff6600]/5 via-[#ff5a5f]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg mb-6 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-2 text-[#1a1e3f]">
            <Flame className="h-5 w-5 text-[#ff6600]" />
            <span className="font-semibold text-sm">Trending in Tech</span>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            Powered by Hacker News
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-6 w-6 ml-2"
            data-testid="button-toggle-hackernews"
          >
            {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </div>

        {!isCollapsed && (<div className="relative">
          {showLeftArrow && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-md h-8 w-8"
              onClick={() => scroll('left')}
              data-testid="button-hn-scroll-left"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            data-testid="container-hackernews-stories"
          >
            {data.map((story, index) => (
              <button
                key={story.id}
                onClick={() => onStoryClick?.(story.title, story.url)}
                className="flex-shrink-0 group cursor-pointer"
                data-testid={`button-hn-story-${index}`}
              >
                <div className="min-w-[280px] max-w-[280px] px-4 py-3 bg-white hover:bg-[#d1f4e0]/20 border border-gray-200 hover:border-[#ff6600] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                  <h3 className="text-sm font-medium text-[#1a1e3f] line-clamp-2 mb-2 text-left">
                    {story.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <ArrowUpCircle className="h-3.5 w-3.5 text-[#ff6600]" />
                      <span>{story.points}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{story.num_comments}</span>
                    </div>
                    <span className="truncate">by {story.author}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {showRightArrow && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-md h-8 w-8"
              onClick={() => scroll('right')}
              data-testid="button-hn-scroll-right"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>)}
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </Card>
  );
}
