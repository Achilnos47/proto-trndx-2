import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useState, useEffect } from 'react';

export default function TagUsageChart() {
  const [localTagUsage, setLocalTagUsage] = useState<Array<{ name: string; count: number; color: string }>>([]);
  
  const { data: dbTagUsage = [], isLoading } = useQuery({
    queryKey: ['/api/dashboard/tag-usage'],
  });

  const { data: allTags = [] } = useQuery({
    queryKey: ['/api/tags'],
  });

  // Calculate tag usage from localStorage sources
  useEffect(() => {
    const calculateLocalTagUsage = () => {
      try {
        const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
        console.log('Calculating tag usage from local sources:', localSources);
        
        const tagCounts = new Map();
        
        localSources.forEach((source: any) => {
          if (source.tagIds && Array.isArray(source.tagIds)) {
            source.tagIds.forEach((tagId: number) => {
              const tag = (allTags as any[]).find((t: any) => t.id === tagId);
              if (tag) {
                const current = tagCounts.get(tag.name) || { name: tag.name, color: tag.color, count: 0 };
                tagCounts.set(tag.name, { ...current, count: current.count + 1 });
              }
            });
          }
        });
        
        const localUsage = Array.from(tagCounts.values()).sort((a, b) => b.count - a.count);
        console.log('Local tag usage calculated:', localUsage);
        setLocalTagUsage(localUsage);
      } catch (error) {
        console.error('Error calculating local tag usage:', error);
        setLocalTagUsage([]);
      }
    };

    if ((allTags as any[]).length > 0) {
      calculateLocalTagUsage();
    }
  }, [allTags]);

  // Combine database and localStorage tag usage
  const combinedTagUsage = () => {
    if (localTagUsage.length === 0 && dbTagUsage.length === 0) {
      return [];
    }
    
    const combined = new Map();
    
    // Add database usage
    dbTagUsage.forEach((tag: any) => {
      combined.set(tag.name, tag);
    });
    
    // Add or merge localStorage usage
    localTagUsage.forEach((tag) => {
      if (combined.has(tag.name)) {
        const existing = combined.get(tag.name);
        combined.set(tag.name, {
          ...existing,
          count: existing.count + tag.count
        });
      } else {
        combined.set(tag.name, tag);
      }
    });
    
    return Array.from(combined.values()).sort((a, b) => b.count - a.count);
  };

  const tagUsage = combinedTagUsage();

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
        <div className="flex-1 w-full overflow-hidden min-h-[320px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart 
              data={tagUsage} 
              margin={{ top: 20, right: 30, left: 40, bottom: 80 }}
              maxBarSize={tagUsage.length > 10 ? 40 : tagUsage.length > 5 ? 60 : 80}
            >
              <CartesianGrid 
                strokeDasharray="2 2" 
                stroke="hsl(var(--border))" 
                strokeOpacity={0.3}
                horizontal={true}
                vertical={false}
              />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                angle={tagUsage.length > 8 ? -45 : 0}
                textAnchor={tagUsage.length > 8 ? "end" : "middle"}
                height={tagUsage.length > 8 ? 80 : 60}
                interval={0}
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
                formatter={(value: any, name: any, props: any) => [
                  <span key="value" style={{ color: props.payload.color, fontWeight: '600' }}>
                    {value} uses
                  </span>, 
                  ''
                ]}
                labelFormatter={(label) => `Tag: ${label}`}
                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              />
              <Bar 
                dataKey="count" 
                radius={[4, 4, 0, 0]}
                stroke="hsl(var(--border))"
                strokeWidth={0.5}
              >
                {tagUsage.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    fillOpacity={0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}