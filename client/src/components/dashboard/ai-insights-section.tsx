import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AIInsights, AIInsightsSkeleton } from "@/components/AIInsights";
import { Brain, AlertCircle, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { AIAnalysis } from "@shared/schema";

export default function AIInsightsSection() {
  const { data: analyses, isLoading, error } = useQuery<AIAnalysis[]>({
    queryKey: ["/api/dashboard/ai-insights"],
  });

  if (error) {
    return (
      <Card data-testid="card-ai-insights-error">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-[#ff5a5f] to-[#ff6b9d] rounded-lg">
              <Brain className="h-5 w-5 text-white" />
            </div>
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <p className="text-sm">Failed to load AI insights. Please try again later.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="loading-ai-insights">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5 text-[#ff5a5f]" />
          Latest AI Insights
        </h3>
        <AIInsightsSkeleton />
      </div>
    );
  }

  if (!analyses || analyses.length === 0) {
    return (
      <Card data-testid="card-ai-insights-empty">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-[#ff5a5f] to-[#ff6b9d] rounded-lg">
              <Brain className="h-5 w-5 text-white" />
            </div>
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground mb-2">No AI insights yet</p>
            <p className="text-xs text-muted-foreground">
              AI analysis runs automatically every 6 hours for your active trends
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Group analyses by sentiment for breakdown
  const sentimentCounts = analyses.reduce((acc, analysis) => {
    const sentiment = analysis.sentiment || 'unknown';
    acc[sentiment] = (acc[sentiment] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Prepare data for sentiment chart
  const SENTIMENT_COLORS = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#6b7280',
    mixed: '#f59e0b',
    unknown: '#9ca3af'
  };

  const sentimentData = Object.entries(sentimentCounts).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: SENTIMENT_COLORS[name as keyof typeof SENTIMENT_COLORS] || SENTIMENT_COLORS.unknown
  }));

  // Extract top predictions across all analyses
  const allPredictions: { text: string; count: number; trend: string }[] = [];
  analyses.forEach((analysis) => {
    const predictions = (analysis.predictions as any[]) || [];
    predictions.forEach((pred: any) => {
      const text = typeof pred === 'string' ? pred : (pred.prediction || pred.text || '');
      if (text) {
        const existing = allPredictions.find(p => p.text === text);
        if (existing) {
          existing.count++;
        } else {
          allPredictions.push({ text, count: 1, trend: analysis.trendId?.toString() || 'N/A' });
        }
      }
    });
  });

  const topPredictions = allPredictions
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-6" data-testid="section-ai-insights">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Brain className="h-5 w-5 text-[#ff5a5f]" />
        AI Insights Overview
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sentiment Breakdown Chart */}
        <Card data-testid="card-sentiment-breakdown">
          <CardHeader>
            <CardTitle className="text-base">Sentiment Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Predictions */}
        <Card className="lg:col-span-2" data-testid="card-top-predictions">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#ff5a5f]" />
              Top Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topPredictions.length > 0 ? (
              <div className="space-y-3">
                {topPredictions.map((pred, index) => (
                  <div 
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/30"
                    data-testid={`prediction-item-${index}`}
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#ff5a5f] text-white flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{pred.text}</p>
                      {pred.count > 1 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Mentioned in {pred.count} analyses
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No predictions available yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Analyses List */}
      <div>
        <h4 className="font-semibold mb-3 text-sm text-muted-foreground">Recent Analyses</h4>
        <div className="grid grid-cols-1 gap-4">
          {analyses.map((analysis) => (
            <AIInsights key={analysis.id} analysis={analysis} compact />
          ))}
        </div>
      </div>
    </div>
  );
}
