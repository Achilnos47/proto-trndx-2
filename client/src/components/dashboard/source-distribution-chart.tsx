import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useState, useEffect } from 'react';

const COLORS = ['#ff5a5f', '#d1f4e0', '#1a1e3f', '#ff6b9d', '#4ecdc4', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#6366f1', '#ec4899'];

export default function SourceDistributionChart() {
  const [localSourceData, setLocalSourceData] = useState<Array<{ type: string; count: number; percentage: number }>>([]);
  
  const { data: dbSourceData = [], isLoading } = useQuery({
    queryKey: ['/api/dashboard/source-distribution'],
  });

  // Calculate source distribution from localStorage
  useEffect(() => {
    const calculateLocalSourceDistribution = () => {
      try {
        const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
        console.log('Calculating source distribution from local sources:', localSources);
        
        const typeCount = new Map();
        let total = 0;
        
        localSources.forEach((source: any) => {
          const type = source.type || 'Unknown';
          typeCount.set(type, (typeCount.get(type) || 0) + 1);
          total++;
        });
        
        const distribution = Array.from(typeCount.entries()).map(([type, count]) => ({
          type,
          count,
          percentage: Math.round((count / total) * 100)
        }));
        
        console.log('Local source distribution calculated:', distribution);
        setLocalSourceData(distribution);
      } catch (error) {
        console.error('Error calculating local source distribution:', error);
        setLocalSourceData([]);
      }
    };

    calculateLocalSourceDistribution();
  }, []);

  // Combine database and localStorage source data
  const combinedSourceData = () => {
    if (localSourceData.length === 0 && dbSourceData.length === 0) {
      return [];
    }
    
    const combined = new Map();
    
    // Add database data
    dbSourceData.forEach((source: any) => {
      combined.set(source.type, source);
    });
    
    // Add or merge localStorage data
    localSourceData.forEach((source) => {
      if (combined.has(source.type)) {
        const existing = combined.get(source.type);
        const newCount = existing.count + source.count;
        const newPercentage = Math.round((newCount / (localSourceData.reduce((sum, s) => sum + s.count, 0) + dbSourceData.reduce((sum: number, s: any) => sum + s.count, 0))) * 100);
        combined.set(source.type, {
          ...existing,
          count: newCount,
          percentage: newPercentage
        });
      } else {
        combined.set(source.type, source);
      }
    });
    
    return Array.from(combined.values());
  };

  const sourceData = combinedSourceData();

  if (isLoading) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Source Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">Loading source distribution...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (sourceData.length === 0) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Source Distribution</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">No sources added yet</p>
              <p className="text-muted-foreground text-sm">Add sources from the Sources page to see distribution</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg" style={{
          backgroundColor: 'hsl(var(--card))',
          color: 'hsl(var(--card-foreground))',
          fontSize: '13px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          <p className="font-semibold mb-1" style={{ color: 'hsl(var(--card-foreground))' }}>
            {data.type} Sources
          </p>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>
            {data.count} sources ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="bg-card border h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-xl font-bold text-foreground mb-1">Source Distribution</CardTitle>
        <p className="text-muted-foreground text-sm">Breakdown of your source types</p>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 w-full overflow-hidden min-h-[320px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <Pie
                data={sourceData}
                cx="50%"
                cy="45%"
                labelLine={false}
                label={sourceData.length <= 5 ? ({ type, percentage }) => `${percentage}%` : false}
                outerRadius="65%"
                innerRadius="25%"
                fill="#8884d8"
                dataKey="count"
                stroke="hsl(var(--border))"
                strokeWidth={1}
              >
                {sourceData.map((entry: any, index: number) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[index % COLORS.length]}
                    fillOpacity={0.8}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                formatter={(value, entry) => (
                  <span style={{ fontSize: '11px', color: 'hsl(var(--card-foreground))' }}>
                    {value} ({(entry.payload as any).count})
                  </span>
                )}
                wrapperStyle={{ 
                  fontSize: '11px',
                  paddingTop: '10px',
                  color: 'hsl(var(--card-foreground))'
                }}
                iconSize={8}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}