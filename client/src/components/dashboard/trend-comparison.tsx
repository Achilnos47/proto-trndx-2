import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Plus } from 'lucide-react';

export default function TrendComparison() {
  const { data: topTrends = [] } = useQuery({
    queryKey: ['/api/dashboard/top-trends'],
  });

  // Generate comparison data for the top 2 trends
  const generateComparisonData = () => {
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const data = [];
    
    for (let i = 0; i < weeks.length; i++) {
      const dataPoint: any = { week: weeks[i] };
      
      if (topTrends.length > 0) {
        const trend1 = topTrends[0];
        dataPoint[trend1.name] = Math.floor(Math.random() * 30) + 50 + i * 10;
      }
      
      if (topTrends.length > 1) {
        const trend2 = topTrends[1];
        dataPoint[trend2.name] = Math.floor(Math.random() * 25) + 40 + i * 8;
      }
      
      data.push(dataPoint);
    }
    
    return data;
  };

  const comparisonData = generateComparisonData();
  const selectedTrends = topTrends.slice(0, 2);

  return (
    <Card className="glass-card border-white/20 h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-[#000000]">Trend Comparison</CardTitle>
          <Button
            variant="ghost"
            className="text-bright-yellow hover:text-yellow-300 text-sm font-medium"
            disabled={topTrends.length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Trend
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        {selectedTrends.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-foreground/80 mb-4 font-medium">No trends to compare</p>
              <p className="text-muted-foreground text-sm">Create at least one trend to enable comparison</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-6 overflow-hidden min-h-[320px]">
            {/* Selected Trends */}
            <div className="space-y-4">
              {selectedTrends.map((trend: any, index: number) => {
                const borderColor = index === 0 ? 'border-bright-yellow' : 'border-vibrant-red';
                const bgColor = index === 0 ? 'from-bright-yellow/10' : 'from-vibrant-red/10';
                const dotColor = index === 0 ? 'bg-bright-yellow' : 'bg-vibrant-red';
                const isPositive = trend.momentum > 0;
                
                return (
                  <div
                    key={trend.id}
                    className={`flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r ${bgColor} to-transparent ${borderColor} min-w-0`}
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <div className={`w-4 h-4 rounded-full ${dotColor} flex-shrink-0`}></div>
                      <span className="font-medium text-white truncate">{trend.name}</span>
                    </div>
                    <span className={`font-medium flex-shrink-0 ${
                      isPositive ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {isPositive ? '+' : ''}{(trend.momentum * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Comparison Chart */}
            {selectedTrends.length > 0 && (
              <div className="h-72 w-full overflow-hidden">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart 
                    data={comparisonData} 
                    barCategoryGap="20%" 
                    margin={{ top: 20, right: 30, left: 40, bottom: 40 }}
                    maxBarSize={selectedTrends.length > 2 ? 40 : 60}
                  >
                    <CartesianGrid 
                      strokeDasharray="2 2" 
                      stroke="hsl(var(--border))" 
                      strokeOpacity={0.3}
                      horizontal={true}
                      vertical={false}
                    />
                    <XAxis 
                      dataKey="week" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={11}
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        color: 'hsl(var(--card-foreground))',
                        fontSize: '13px',
                        padding: '12px',
                      }}
                      labelStyle={{
                        color: 'hsl(var(--card-foreground))',
                        fontWeight: '600',
                        marginBottom: '4px',
                      }}
                      formatter={(value: any, name: any) => [
                        <span key="value" style={{ fontWeight: '600' }}>
                          {value} mentions
                        </span>, 
                        name
                      ]}
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    />
                    <Legend 
                      wrapperStyle={{ 
                        fontSize: '11px',
                        paddingTop: '10px',
                        color: 'hsl(var(--card-foreground))'
                      }}
                    />
                    {selectedTrends.map((trend: any, index: number) => (
                      <Bar
                        key={trend.id}
                        dataKey={trend.name}
                        fill={index === 0 ? '#d1fe00' : '#ff5a5f'}
                        fillOpacity={0.8}
                        radius={[4, 4, 0, 0]}
                        stroke="hsl(var(--border))"
                        strokeWidth={0.5}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
