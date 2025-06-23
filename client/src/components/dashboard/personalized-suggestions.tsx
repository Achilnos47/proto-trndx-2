import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Plus } from 'lucide-react';

const suggestions = [
  {
    id: 1,
    title: 'Electric Vehicles',
    description: 'Emerging trend in automotive industry with 45% growth',
    relevance: 89,
    status: 'New',
    color: 'from-purple-500/10 to-pink-500/10',
    borderColor: 'border-purple-500/20',
    statusColor: 'bg-purple-500/20 text-purple-300',
  },
  {
    id: 2,
    title: 'Web3 Gaming',
    description: 'Blockchain gaming shows strong momentum in Q4',
    relevance: 76,
    status: 'Trending',
    color: 'from-blue-500/10 to-cyan-500/10',
    borderColor: 'border-blue-500/20',
    statusColor: 'bg-blue-500/20 text-blue-300',
  },
  {
    id: 3,
    title: 'Plant-Based Nutrition',
    description: 'Health and wellness trend gaining traction globally',
    relevance: 82,
    status: 'Rising',
    color: 'from-green-500/10 to-emerald-500/10',
    borderColor: 'border-green-500/20',
    statusColor: 'bg-green-500/20 text-green-300',
  },
];

export default function PersonalizedSuggestions() {
  const handleTrackSuggestion = (suggestion: any) => {
    // This would normally create a new trend based on the suggestion
    console.log('Track suggestion:', suggestion);
  };

  return (
    <Card className="glass-card border-white/20 h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-[#ff5a5f]">Personalized Suggestions</CardTitle>
            <p className="text-muted-foreground text-sm">Based on your interests</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col min-h-0">
        <div className="flex-1 space-y-4 overflow-hidden min-h-[320px]">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className={`p-4 rounded-lg bg-gradient-to-r ${suggestion.color} border ${suggestion.borderColor} min-w-0`}
            >
              <div className="flex items-start justify-between mb-2 min-w-0">
                <h4 className="font-medium text-sm text-foreground truncate flex-1 mr-2">{suggestion.title}</h4>
                <Badge className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 bg-blue-500/20 text-xs text-[#000000] flex-shrink-0">
                  {suggestion.status}
                </Badge>
              </div>
              <p className="text-muted-foreground text-xs mb-3 line-clamp-2">{suggestion.description}</p>
              <div className="flex items-center justify-between min-w-0">
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  Relevance: {suggestion.relevance}%
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTrackSuggestion(suggestion)}
                  className="text-[#ff5a5f] hover:text-[#ff5a5f]/80 text-xs p-0 h-auto font-medium flex-shrink-0"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Track
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
