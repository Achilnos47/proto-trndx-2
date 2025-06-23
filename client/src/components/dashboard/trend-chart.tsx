import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useState } from 'react';

const periodOptions = [
  { value: '1d', label: '24H' },
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
];

export default function TrendChart() {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  
  const { data: trends = [] } = useQuery({
    queryKey: ['/api/trends'],
  });

  const { data: topTrends = [] } = useQuery({
    queryKey: ['/api/dashboard/top-trends'],
  });

  // Generate chart data for the top 2 trends
  const generateChartData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = [];
    
    for (let i = 0; i < 12; i++) {
      const dataPoint: any = { month: months[i] };
      
      if (topTrends.length > 0) {
        const trend1 = topTrends[0];
        dataPoint[trend1.name] = Math.floor(Math.random() * 50) + 20 + i * 3;
      }
      
      if (topTrends.length > 1) {
        const trend2 = topTrends[1];
        dataPoint[trend2.name] = Math.floor(Math.random() * 40) + 15 + i * 2;
      }
      
      data.push(dataPoint);
    }
    
    return data;
  };

  const chartData = generateChartData();

  return (
    <Card className="bg-card border h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-foreground mb-1">Trend Analysis</CardTitle>
            <p className="text-muted-foreground text-sm">Last 30 days overview</p>
          </div>
          <div className="flex space-x-2">
            {periodOptions.map((option) => (
              <Button
                key={option.value}
                variant={selectedPeriod === option.value ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedPeriod(option.value)}
                className={
                  selectedPeriod === option.value
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 w-full overflow-hidden min-h-[320px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--popover-foreground))',
                  }}
                />
                <Legend />
                {topTrends.slice(0, 2).map((trend, index) => (
                  <Line
                    key={trend.id}
                    type="monotone"
                    dataKey={trend.name}
                    stroke={index === 0 ? '#ff5a5f' : '#d1f4e0'}
                    strokeWidth={3}
                    dot={{ fill: index === 0 ? '#ff5a5f' : '#d1f4e0', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: index === 0 ? '#ff5a5f' : '#d1f4e0', strokeWidth: 2 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">No trend data available</p>
                <p className="text-muted-foreground text-sm">Create your first trend to see analytics</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
