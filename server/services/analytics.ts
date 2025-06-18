import { type TrendData, type Analytics } from '@shared/schema';

export class AnalyticsService {
  calculateMomentum(data: TrendData[]): number {
    if (data.length < 2) return 0;

    const sorted = data.sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime());
    const recent = sorted.slice(-10); // Last 10 data points
    
    if (recent.length < 2) return 0;

    let totalChange = 0;
    for (let i = 1; i < recent.length; i++) {
      const prev = parseFloat(recent[i - 1].value);
      const curr = parseFloat(recent[i].value);
      totalChange += (curr - prev) / Math.max(prev, 1);
    }

    return Math.round((totalChange / (recent.length - 1)) * 10000) / 10000;
  }

  calculateVolatility(data: TrendData[]): number {
    if (data.length < 2) return 0;

    const values = data.map(d => parseFloat(d.value));
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);
    
    // Normalize by mean to get coefficient of variation
    return Math.round((standardDeviation / Math.max(mean, 1)) * 10000) / 10000;
  }

  simpleLinearRegression(data: TrendData[]): { slope: number; intercept: number; r2: number } {
    if (data.length < 2) return { slope: 0, intercept: 0, r2: 0 };

    const sorted = data.sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime());
    const n = sorted.length;
    
    // Use index as x value for simplicity
    const x = Array.from({ length: n }, (_, i) => i);
    const y = sorted.map(d => parseFloat(d.value));

    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumXX = x.reduce((sum, val) => sum + val * val, 0);
    const sumYY = y.reduce((sum, val) => sum + val * val, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const ssRes = y.reduce((sum, val, i) => sum + Math.pow(val - (slope * x[i] + intercept), 2), 0);
    const ssTot = y.reduce((sum, val) => sum + Math.pow(val - yMean, 2), 0);
    const r2 = 1 - (ssRes / Math.max(ssTot, 0.0001));

    return { slope, intercept, r2: Math.max(0, Math.min(1, r2)) };
  }

  generateForecast(data: TrendData[], periods: number = 7): number[] {
    if (data.length < 3) return Array(periods).fill(0);

    const regression = this.simpleLinearRegression(data);
    const lastIndex = data.length - 1;
    
    const forecast: number[] = [];
    for (let i = 1; i <= periods; i++) {
      const predictedValue = regression.slope * (lastIndex + i) + regression.intercept;
      forecast.push(Math.max(0, predictedValue)); // Ensure non-negative values
    }

    return forecast;
  }

  calculateConfidence(data: TrendData[]): number {
    if (data.length < 3) return 0;

    const regression = this.simpleLinearRegression(data);
    const dataConsistency = Math.min(1, data.length / 30); // More data = higher confidence
    const trendStrength = Math.min(1, Math.abs(regression.slope) * 10); // Stronger trend = higher confidence
    
    return Math.round((regression.r2 * 0.6 + dataConsistency * 0.25 + trendStrength * 0.15) * 100) / 100;
  }

  async analyzetrend(trendId: number, data: TrendData[], period: string): Promise<Omit<Analytics, 'id' | 'calculatedAt'>> {
    const momentum = this.calculateMomentum(data);
    const volatility = this.calculateVolatility(data);
    const forecast = this.generateForecast(data);
    const confidence = this.calculateConfidence(data);

    return {
      trendId,
      period,
      momentum: momentum.toString(),
      volatility: volatility.toString(),
      forecast,
      confidence: confidence.toString(),
    };
  }

  detectAnomalies(data: TrendData[]): TrendData[] {
    if (data.length < 10) return [];

    const values = data.map(d => parseFloat(d.value));
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
    
    const threshold = 2.5; // 2.5 standard deviations
    
    return data.filter(d => {
      const value = parseFloat(d.value);
      return Math.abs(value - mean) > threshold * stdDev;
    });
  }
}

export const analyticsService = new AnalyticsService();
