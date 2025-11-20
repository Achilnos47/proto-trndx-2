import { type Analytics, type Trend } from '@shared/schema';

export interface MomentumAlert {
  trendId: number;
  trendName: string;
  category: string | null;
  alertType: 'momentum_spike' | 'volatility_spike' | 'momentum_drop';
  currentValue: number;
  previousValue: number;
  changePercent: number;
  period: string;
  timestamp: Date;
}

export class MomentumAlertsService {
  private readonly MOMENTUM_THRESHOLD = 0.15; // 15% momentum change
  private readonly VOLATILITY_THRESHOLD = 0.20; // 20% volatility increase

  analyzeTrendAlerts(
    trends: Trend[],
    currentAnalytics: Analytics[],
    previousAnalytics: Analytics[]
  ): MomentumAlert[] {
    const alerts: MomentumAlert[] = [];

    for (const trend of trends) {
      const current = currentAnalytics.find(a => a.trendId === trend.id);
      const previous = previousAnalytics.find(a => a.trendId === trend.id);

      if (!current || !previous) continue;

      // Check momentum changes
      const currentMomentum = parseFloat(current.momentum || '0');
      const previousMomentum = parseFloat(previous.momentum || '0');
      const momentumChange = currentMomentum - previousMomentum;
      const momentumChangePercent = previousMomentum !== 0 
        ? Math.abs(momentumChange / previousMomentum) * 100 
        : Math.abs(currentMomentum) * 100;

      if (momentumChangePercent >= this.MOMENTUM_THRESHOLD * 100) {
        alerts.push({
          trendId: trend.id,
          trendName: trend.name,
          category: trend.category,
          alertType: momentumChange > 0 ? 'momentum_spike' : 'momentum_drop',
          currentValue: currentMomentum,
          previousValue: previousMomentum,
          changePercent: Math.round(momentumChangePercent * 100) / 100,
          period: current.period,
          timestamp: current.calculatedAt || new Date(),
        });
      }

      // Check volatility spikes
      const currentVolatility = parseFloat(current.volatility || '0');
      const previousVolatility = parseFloat(previous.volatility || '0');
      const volatilityChange = currentVolatility - previousVolatility;
      const volatilityChangePercent = previousVolatility !== 0 
        ? (volatilityChange / previousVolatility) * 100 
        : currentVolatility * 100;

      if (volatilityChangePercent >= this.VOLATILITY_THRESHOLD * 100) {
        alerts.push({
          trendId: trend.id,
          trendName: trend.name,
          category: trend.category,
          alertType: 'volatility_spike',
          currentValue: currentVolatility,
          previousValue: previousVolatility,
          changePercent: Math.round(volatilityChangePercent * 100) / 100,
          period: current.period,
          timestamp: current.calculatedAt || new Date(),
        });
      }
    }

    // Sort by absolute change percent (highest first)
    return alerts.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
  }

  generateAlertMessage(alert: MomentumAlert): string {
    const direction = alert.changePercent > 0 ? 'increased' : 'decreased';
    const absChange = Math.abs(alert.changePercent);

    switch (alert.alertType) {
      case 'momentum_spike':
        return `Momentum ${direction} by ${absChange.toFixed(1)}% in the last 24 hours`;
      case 'momentum_drop':
        return `Momentum ${direction} by ${absChange.toFixed(1)}% in the last 24 hours`;
      case 'volatility_spike':
        return `Volatility spiked by ${absChange.toFixed(1)}% - increased unpredictability`;
      default:
        return `Alert detected: ${absChange.toFixed(1)}% change`;
    }
  }
}

export const momentumAlertsService = new MomentumAlertsService();
