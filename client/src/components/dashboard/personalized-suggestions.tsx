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
    <Card className="glass-card border-white/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-white">Personalized Suggestions</CardTitle>
            <p className="text-gray-400 text-sm">Based on your interests</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className={`p-4 rounded-lg bg-gradient-to-r ${suggestion.color} border ${suggestion.borderColor}`}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-sm text-white">{suggestion.title}</h4>
                <Badge className={`${suggestion.statusColor} text-xs`}>
                  {suggestion.status}
                </Badge>
              </div>
              <p className="text-gray-400 text-xs mb-3">{suggestion.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  Relevance: {suggestion.relevance}%
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTrackSuggestion(suggestion)}
                  className="text-bright-yellow hover:text-yellow-300 text-xs p-0 h-auto"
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
