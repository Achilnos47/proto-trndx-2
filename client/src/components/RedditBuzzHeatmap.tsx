import { useQuery } from "@tanstack/react-query";
import { Flame, MessageCircle, ArrowBigUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";
import { SiReddit } from "react-icons/si";

interface RedditThread {
  title: string;
  score: number;
  num_comments: number;
  subreddit_display: string;
  url: string;
  created_utc: number;
}

interface RedditHotThreadsResponse {
  threads: RedditThread[];
  source: 'user_subreddits' | 'r/all';
  subredditsTracked: number;
  updatedAt: string;
}

export function RedditBuzzHeatmap({ onThreadClick }: { onThreadClick?: (thread: RedditThread) => void }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const { data, isLoading, error } = useQuery<RedditHotThreadsResponse>({
    queryKey: ['/api/reddit/hot-threads'],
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

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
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

  if (error || !data?.threads || data.threads.length === 0) {
    return null; // Gracefully hide if no data
  }

  return (
    <Card className="w-full bg-gradient-to-r from-[#ff5a5f]/5 via-[#ff1af7]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg mb-6 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-2 text-[#1a1e3f]">
            <SiReddit className="h-5 w-5 text-[#ff5a5f]" />
            <span className="font-semibold text-sm">Reddit Buzz</span>
            {data.source === 'user_subreddits' && (
              <span className="text-xs bg-[#d1f4e0] text-[#1a1e3f] px-2 py-0.5 rounded-full">
                Your {data.subredditsTracked} subreddit{data.subredditsTracked !== 1 ? 's' : ''}
              </span>
            )}
            {data.source === 'r/all' && (
              <span className="text-xs bg-gray-200 text-[#1a1e3f] px-2 py-0.5 rounded-full">
                r/all
              </span>
            )}
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            Hot right now
          </span>
        </div>

        <div className="relative">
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
            data-testid="container-reddit-threads"
          >
            {data.threads.slice(0, 20).map((thread, index) => (
              <button
                key={index}
                onClick={() => onThreadClick?.(thread)}
                className="flex-shrink-0 group cursor-pointer"
                data-testid={`button-reddit-thread-${index}`}
              >
                <div className="flex flex-col gap-2 px-4 py-3 bg-white hover:bg-[#d1f4e0]/20 border border-gray-200 hover:border-[#ff5a5f] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md w-[280px] min-h-[100px]">
                  <div className="text-xs font-semibold text-[#ff5a5f] flex items-center gap-1">
                    <span>r/{thread.subreddit_display}</span>
                  </div>
                  <div className="text-sm font-medium text-[#1a1e3f] line-clamp-2 text-left">
                    {thread.title}
                  </div>
                  <div className="flex items-center gap-3 mt-auto">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ArrowBigUp className="h-3.5 w-3.5 text-[#ff5a5f]" />
                      <span className="font-medium">{formatNumber(thread.score)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageCircle className="h-3.5 w-3.5 text-[#ff1af7]" />
                      <span className="font-medium">{formatNumber(thread.num_comments)}</span>
                    </div>
                  </div>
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
        </div>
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
