import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function KeywordAnalysisChart() {
  const { data: keywordData = [], isLoading } = useQuery({
    queryKey: ['/api/dashboard/keyword-analysis'],
  });

  if (isLoading) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Keyword Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">Loading keyword data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (keywordData.length === 0) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Keyword Analysis</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">No keyword data available</p>
              <p className="text-muted-foreground text-sm">Add Google Keywords or other keyword-based sources to see analysis</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Color mapping for different source types
  const getBarColor = (sourceType: string) => {
    switch (sourceType) {
      case 'Google Keywords': return '#ff5a5f';
      case 'Social Media': return '#d1f4e0';
      case 'News': return '#1a1e3f';
      case 'Google Trends': return '#ff6b9d';
      default: return '#94a3b8';
    }
  };

  return (
    <Card className="bg-card border h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-xl font-bold text-foreground mb-1">Keyword Analysis</CardTitle>
        <p className="text-muted-foreground text-sm">Top keywords from your sources with search volume</p>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 w-full overflow-hidden min-h-[280px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={keywordData} margin={{ top: 20, right: 30, left: 40, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="keyword" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                label={{ value: 'Volume', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--popover-foreground))',
                }}
                formatter={(value, name, props) => [
                  value,
                  'Search Volume',
                  `Source: ${props.payload.sourceType}`
                ]}
              />
              <Legend />
              <Bar 
                dataKey="volume" 
                radius={[4, 4, 0, 0]}
                fill={(entry) => getBarColor(entry.sourceType)}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}