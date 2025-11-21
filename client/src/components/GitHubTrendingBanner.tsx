import { useQuery } from "@tanstack/react-query";
import { Star, ChevronLeft, ChevronRight, Code2, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";

interface GitHubRepo {
  name: string;
  owner: string;
  description: string;
  stars: number;
  language: string;
  url: string;
  todayStars: number;
}

interface GitHubTrendingBannerProps {
  onRepoClick?: (repoName: string, url: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function GitHubTrendingBanner({ onRepoClick, isCollapsed = false, onToggleCollapse }: GitHubTrendingBannerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const { data, isLoading, error } = useQuery<GitHubRepo[]>({
    queryKey: ['/api/github/trending'],
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    staleTime: 10 * 60 * 1000,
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

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      'TypeScript': '#3178c6',
      'JavaScript': '#f1e05a',
      'Python': '#3572A5',
      'Go': '#00ADD8',
      'Rust': '#dea584',
      'Java': '#b07219',
      'C++': '#f34b7d',
      'Ruby': '#701516',
      'PHP': '#4F5D95',
    };
    return colors[language] || '#8b949e';
  };

  if (isLoading) {
    return (
      <div className="w-full bg-gradient-to-r from-[#1a1e3f]/5 via-[#ff1af7]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg p-4 mb-6">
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
    <Card className="w-full bg-gradient-to-r from-[#1a1e3f]/5 via-[#ff1af7]/5 to-[#d1f4e0]/5 border border-gray-200 rounded-lg mb-6 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-2 text-[#1a1e3f]">
            <Code2 className="h-5 w-5 text-[#1a1e3f]" />
            <span className="font-semibold text-sm">Hot Repos Today</span>
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            Powered by GitHub
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-6 w-6 ml-2"
            data-testid="button-toggle-github"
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
              data-testid="button-github-scroll-left"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            data-testid="container-github-repos"
          >
            {data.map((repo, index) => (
              <button
                key={`${repo.owner}/${repo.name}`}
                onClick={() => onRepoClick?.(`${repo.owner}/${repo.name}`, repo.url)}
                className="flex-shrink-0 group cursor-pointer"
                data-testid={`button-github-repo-${index}`}
              >
                <div className="min-w-[300px] max-w-[300px] px-4 py-3 bg-white hover:bg-[#d1f4e0]/20 border border-gray-200 hover:border-[#ff1af7] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                  <div className="flex items-start gap-2 mb-2">
                    <Code2 className="h-4 w-4 text-[#1a1e3f] flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-[#1a1e3f] truncate">
                        {repo.owner}/{repo.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2 text-left">
                    {repo.description}
                  </p>
                  <div className="flex items-center gap-3 text-xs">
                    <div 
                      className="flex items-center gap-1"
                      style={{ color: getLanguageColor(repo.language) }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getLanguageColor(repo.language) }}></span>
                      <span>{repo.language}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Star className="h-3.5 w-3.5" />
                      <span>{repo.stars.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#ff1af7]">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>{repo.todayStars}</span>
                    </div>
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
              data-testid="button-github-scroll-right"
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
