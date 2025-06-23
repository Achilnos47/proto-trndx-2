import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function TagUsageChart() {
  const { data: tagUsage = [], isLoading } = useQuery({
    queryKey: ['/api/dashboard/tag-usage'],
  });

  if (isLoading) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Tag Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">Loading tag usage data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (tagUsage.length === 0) {
    return (
      <Card className="bg-card border">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Tag Usage</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">No tag usage data</p>
              <p className="text-muted-foreground text-sm">Add tags to your trends and sources to see usage statistics</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-xl font-bold text-foreground mb-1">Tag Usage</CardTitle>
        <p className="text-muted-foreground text-sm">Your most used tags across trends and sources</p>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 w-full overflow-hidden min-h-[280px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={tagUsage} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={60}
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
                formatter={(value, name) => [value, 'Usage Count']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {tagUsage.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}