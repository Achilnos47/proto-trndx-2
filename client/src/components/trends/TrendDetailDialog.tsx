import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AIInsights, AIInsightsSkeleton } from "@/components/AIInsights";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Brain, Sparkles, Info, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { AIAnalysis } from "@shared/schema";

interface Trend {
  id: number;
  name: string;
  searchTerm: string;
  category?: string;
  description?: string;
  source: string;
  isActive: boolean;
  trackingFrequency: string;
  status: string;
  tags?: any[];
  createdAt: string;
  updatedAt: string;
}

interface TrendDetailDialogProps {
  trend: Trend | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TrendDetailDialog({ trend, open, onOpenChange }: TrendDetailDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Fetch AI analyses for this trend
  const { data: analyses, isLoading: isLoadingAnalyses } = useQuery<AIAnalysis[]>({
    queryKey: ["/api/trends", trend?.id, "ai-analyses"],
    enabled: !!trend?.id && open,
  });

  // Fetch user's monthly usage
  const { data: userUsage, isLoading: isLoadingUsageData } = useQuery<any>({
    queryKey: ["/api/auth/me"],
    enabled: !!user,
  });

  // Analyze now mutation
  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!trend) return;
      const response = await apiRequest("POST", `/api/trends/${trend.id}/analyze`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to analyze trend");
      }
      return response.json();
    },
    onMutate: () => {
      setIsAnalyzing(true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trends", trend?.id, "ai-analyses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Analysis Complete",
        description: "AI analysis has been generated successfully",
      });
      setIsAnalyzing(false);
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to analyze trend";
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
      setIsAnalyzing(false);
    },
  });

  if (!trend) return null;

  const isPremium = user?.plan === "PREMIUM";
  const monthlyUsage = userUsage?.monthlyUsage || { aiAnalyses: 0 };
  const analysesUsed = monthlyUsage.aiAnalyses || 0;
  const analysesLimit = isPremium ? Infinity : 10;
  const canAnalyze = !isLoadingUsageData && (isPremium || analysesUsed < analysesLimit);

  const latestAnalysis = analyses?.[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            {trend.name}
            <Badge variant={trend.status === "active" ? "default" : "secondary"}>
              {trend.status}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="ai-analysis">AI Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4" data-testid="tab-overview">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-1">Search Term</h4>
                <p className="text-sm">{trend.searchTerm}</p>
              </div>

              {trend.description && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">Description</h4>
                  <p className="text-sm">{trend.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">Source</h4>
                  <p className="text-sm">{trend.source}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">Tracking Frequency</h4>
                  <p className="text-sm capitalize">{trend.trackingFrequency}</p>
                </div>
              </div>

              {trend.category && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">Category</h4>
                  <p className="text-sm">{trend.category}</p>
                </div>
              )}

              {trend.tags && trend.tags.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-1">Tags</h4>
                  <div className="flex flex-wrap gap-1">
                    {trend.tags.map((tag: any) => (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className="text-xs"
                        style={{ borderColor: tag.color }}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ai-analysis" className="space-y-4" data-testid="tab-ai-analysis">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-[#ff5a5f]" />
                <h3 className="font-semibold">AI-Powered Insights</h3>
              </div>
              
              <TooltipProvider>
                {isPremium ? (
                  <Button
                    onClick={() => analyzeMutation.mutate()}
                    disabled={isAnalyzing || analyzeMutation.isPending}
                    className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
                    data-testid="button-analyze-now"
                  >
                    {isAnalyzing || analyzeMutation.isPending ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Analyze Now
                      </>
                    )}
                  </Button>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => {
                          if (canAnalyze) {
                            analyzeMutation.mutate();
                          }
                        }}
                        disabled={!canAnalyze || isAnalyzing || analyzeMutation.isPending}
                        className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white disabled:opacity-50"
                        data-testid="button-analyze-now-free"
                      >
                        {isAnalyzing || analyzeMutation.isPending ? (
                          <>
                            <Clock className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Analyze Now ({analysesUsed}/{analysesLimit})
                          </>
                        )}
                      </Button>
                    </TooltipTrigger>
                    {!canAnalyze && !isLoadingUsageData && (
                      <TooltipContent>
                        <p>Monthly limit reached. Upgrade to Premium for unlimited analyses.</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                )}
              </TooltipProvider>
            </div>

            {isLoadingAnalyses ? (
              <AIInsightsSkeleton />
            ) : latestAnalysis ? (
              <div className="space-y-4">
                <AIInsights analysis={latestAnalysis} />
                {analyses && analyses.length > 1 && (
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">
                      Previous Analyses
                    </h4>
                    <div className="space-y-3">
                      {analyses.slice(1, 4).map((analysis) => (
                        <AIInsights key={analysis.id} analysis={analysis} compact />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 px-4 border-2 border-dashed rounded-lg">
                <Brain className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground mb-2">No AI analysis yet</p>
                <p className="text-xs text-muted-foreground mb-4">
                  {isPremium
                    ? "Click 'Analyze Now' to generate AI insights for this trend"
                    : "AI analysis runs automatically every 6 hours, or click 'Analyze Now' to generate insights immediately"}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
