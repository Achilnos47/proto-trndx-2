import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, TrendingUp, AlertCircle, Clock, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AIAnalysis } from "@shared/schema";

interface AIInsightsProps {
  analysis: AIAnalysis;
  compact?: boolean;
}

export function AIInsights({ analysis, compact = false }: AIInsightsProps) {
  const getSentimentColor = (sentiment: string | null) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'negative':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'neutral':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'mixed':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getProviderDisplay = (provider: string) => {
    switch (provider) {
      case 'groq':
        return 'Subsidized Groq';
      case 'openai':
        return 'Your OpenAI';
      case 'anthropic':
        return 'Your Anthropic';
      case 'google-gemini':
        return 'Your Google Gemini';
      default:
        return provider;
    }
  };

  const confidencePercentage = analysis.confidence 
    ? Math.round(parseFloat(analysis.confidence.toString()) * 100)
    : 0;

  const predictions = analysis.predictions as any[] || [];

  if (compact) {
    return (
      <Card className="border-l-4 border-l-[#ff5a5f]">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-gradient-to-br from-[#ff5a5f] to-[#ff6b9d] rounded-lg">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge 
                  variant="outline" 
                  className={getSentimentColor(analysis.sentiment)}
                  data-testid={`badge-sentiment-${analysis.id}`}
                >
                  {analysis.sentiment || 'Unknown'}
                </Badge>
                <span className="text-xs text-muted-foreground" data-testid={`text-provider-${analysis.id}`}>
                  {getProviderDisplay(analysis.provider)}
                </span>
              </div>
              <p className="text-sm text-foreground line-clamp-2 mb-2" data-testid={`text-summary-${analysis.id}`}>
                {analysis.summary}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span data-testid={`text-analyzed-time-${analysis.id}`}>
                  {analysis.createdAt && formatDistanceToNow(new Date(analysis.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-4 border-l-[#ff5a5f]" data-testid={`card-ai-insight-${analysis.id}`}>
      <CardHeader className="bg-gradient-to-r from-[#ff5a5f]/10 to-[#ff6b9d]/10">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="p-2 bg-gradient-to-br from-[#ff5a5f] to-[#ff6b9d] rounded-lg">
              <Brain className="h-5 w-5 text-white" />
            </div>
            AI Analysis
          </CardTitle>
          <Badge 
            variant="outline" 
            className={getSentimentColor(analysis.sentiment)}
            data-testid={`badge-sentiment-${analysis.id}`}
          >
            {analysis.sentiment || 'Unknown'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* Summary */}
        <div>
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#ff5a5f]" />
            Summary
          </h4>
          <p className="text-sm text-muted-foreground" data-testid={`text-summary-${analysis.id}`}>
            {analysis.summary}
          </p>
        </div>

        {/* Confidence Score */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-sm">Confidence Level</h4>
            <span className="text-sm font-medium" data-testid={`text-confidence-${analysis.id}`}>
              {confidencePercentage}%
            </span>
          </div>
          <Progress 
            value={confidencePercentage} 
            className="h-2"
            data-testid={`progress-confidence-${analysis.id}`}
          />
        </div>

        {/* Predictions */}
        {predictions.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#ff5a5f]" />
              Predictions
            </h4>
            <div className="space-y-2">
              {predictions.map((prediction: any, index: number) => (
                <div 
                  key={index} 
                  className="p-3 rounded-lg bg-muted/50 border border-border"
                  data-testid={`card-prediction-${analysis.id}-${index}`}
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-[#ff5a5f] mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-foreground">
                        {prediction.prediction || prediction.text || prediction}
                      </p>
                      {prediction.timeframe && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Timeframe: {prediction.timeframe}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="flex items-center justify-between pt-4 border-t text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3" />
            <span data-testid={`text-analyzed-time-${analysis.id}`}>
              {analysis.createdAt && `Analyzed ${formatDistanceToNow(new Date(analysis.createdAt), { addSuffix: true })}`}
            </span>
          </div>
          <span data-testid={`text-provider-${analysis.id}`}>
            Powered by {getProviderDisplay(analysis.provider)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function AIInsightsSkeleton() {
  return (
    <Card className="border-l-4 border-l-gray-300 animate-pulse" data-testid="skeleton-ai-insights">
      <CardHeader className="bg-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gray-300 rounded-lg w-9 h-9"></div>
            <div className="h-5 w-24 bg-gray-300 rounded"></div>
          </div>
          <div className="h-6 w-20 bg-gray-300 rounded-full"></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div>
          <div className="h-4 w-16 bg-gray-300 rounded mb-2"></div>
          <div className="h-16 bg-gray-200 rounded"></div>
        </div>
        <div>
          <div className="h-4 w-32 bg-gray-300 rounded mb-2"></div>
          <div className="h-2 bg-gray-200 rounded"></div>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="h-3 w-32 bg-gray-300 rounded"></div>
          <div className="h-3 w-24 bg-gray-300 rounded"></div>
        </div>
      </CardContent>
    </Card>
  );
}
