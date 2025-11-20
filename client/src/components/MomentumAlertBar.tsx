import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Zap, ChevronRight, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface MomentumAlert {
  trendId: number;
  trendName: string;
  category: string | null;
  alertType: 'momentum_spike' | 'volatility_spike' | 'momentum_drop';
  currentValue: number;
  previousValue: number;
  changePercent: number;
  period: string;
  timestamp: string;
  message: string;
}

interface MomentumAlertsResponse {
  alerts: MomentumAlert[];
  totalTrendsAnalyzed: number;
  updatedAt: string;
}

export function MomentumAlertBar({ 
  onViewDetails, 
  onCompare, 
  onAnalyze 
}: { 
  onViewDetails?: (trendId: number) => void;
  onCompare?: (trendId: number) => void;
  onAnalyze?: (trendId: number) => void;
}) {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<number>>(new Set());

  const { data, isLoading, error } = useQuery<MomentumAlertsResponse>({
    queryKey: ['/api/trends/momentum-alerts'],
    refetchInterval: 60 * 60 * 1000, // Refetch every hour
    staleTime: 60 * 60 * 1000,
  });

  const handleDismiss = (trendId: number) => {
    setDismissedAlerts(prev => new Set(prev).add(trendId));
  };

  if (isLoading) {
    return (
      <div className="w-full bg-gradient-to-r from-[#ff5a5f]/10 to-[#ff1af7]/10 border-l-4 border-[#ff5a5f] rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded w-1/3 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.alerts || data.alerts.length === 0) {
    return null; // Gracefully hide if no alerts
  }

  const visibleAlerts = data.alerts.filter(alert => !dismissedAlerts.has(alert.trendId));

  if (visibleAlerts.length === 0) {
    return null;
  }

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case 'momentum_spike':
        return <TrendingUp className="h-5 w-5 text-[#d1f4e0]" />;
      case 'momentum_drop':
        return <TrendingDown className="h-5 w-5 text-[#ff5a5f]" />;
      case 'volatility_spike':
        return <Zap className="h-5 w-5 text-[#ff1af7]" />;
      default:
        return <TrendingUp className="h-5 w-5 text-[#d1f4e0]" />;
    }
  };

  const getAlertColor = (alertType: string) => {
    switch (alertType) {
      case 'momentum_spike':
        return 'from-[#d1f4e0]/20 to-[#d1f4e0]/5 border-[#d1f4e0]';
      case 'momentum_drop':
        return 'from-[#ff5a5f]/20 to-[#ff5a5f]/5 border-[#ff5a5f]';
      case 'volatility_spike':
        return 'from-[#ff1af7]/20 to-[#ff1af7]/5 border-[#ff1af7]';
      default:
        return 'from-[#ff5a5f]/20 to-[#ff5a5f]/5 border-[#ff5a5f]';
    }
  };

  return (
    <div className="w-full space-y-3 mb-6">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="h-5 w-5 text-[#ff5a5f]" />
        <h3 className="text-sm font-semibold text-[#1a1e3f]">
          Momentum Alerts
        </h3>
        <span className="text-xs text-muted-foreground">
          {visibleAlerts.length} trend{visibleAlerts.length !== 1 ? 's' : ''} with significant changes
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visibleAlerts.slice(0, 4).map((alert) => (
          <Card 
            key={alert.trendId}
            className={`bg-gradient-to-r ${getAlertColor(alert.alertType)} border-l-4 rounded-lg overflow-hidden`}
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-0.5">
                    {getAlertIcon(alert.alertType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#1a1e3f] mb-1 truncate">
                      {alert.trendName}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">
                      {alert.message}
                    </p>
                    {alert.category && (
                      <span className="inline-block text-xs bg-white/70 px-2 py-0.5 rounded-full text-[#1a1e3f]">
                        {alert.category}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 -mt-1 -mr-1 text-muted-foreground hover:text-[#1a1e3f]"
                  onClick={() => handleDismiss(alert.trendId)}
                  data-testid={`button-dismiss-alert-${alert.trendId}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs bg-white/70 hover:bg-white border-gray-300"
                  onClick={() => onViewDetails?.(alert.trendId)}
                  data-testid={`button-view-details-${alert.trendId}`}
                >
                  View Details
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs bg-white/70 hover:bg-white border-gray-300"
                  onClick={() => onCompare?.(alert.trendId)}
                  data-testid={`button-compare-${alert.trendId}`}
                >
                  Compare
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs bg-white/70 hover:bg-white border-gray-300"
                  onClick={() => onAnalyze?.(alert.trendId)}
                  data-testid={`button-analyze-${alert.trendId}`}
                >
                  AI Analysis
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
