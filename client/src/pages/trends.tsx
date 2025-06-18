import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { apiPost, apiRequest } from '@/lib/api';
import Header from '@/components/layout/header';
import FloatingActionButton from '@/components/ui/floating-action-button';
import { 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Play,
  Pause,
  BarChart3,
  AlertCircle,
  MessageSquareShare,
  FileText,
  Globe
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Trend {
  id: number;
  name: string;
  category?: string;
  description?: string;
  source: string;
  sourceData?: any;
  isActive: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

const sourceOptions = [
  { value: 'reddit', label: 'MessageSquareShare', icon: MessageSquareShare, color: 'text-orange-500' },
  { value: 'manual', label: 'Manual Entry', icon: FileText, color: 'text-blue-500' },
  { value: 'google_trends', label: 'Google Trends', icon: Globe, color: 'text-green-500' },
];

const categoryOptions = [
  'Technology',
  'Business',
  'Entertainment',
  'Sports',
  'Politics',
  'Health',
  'Science',
  'Fashion',
  'Food',
  'Travel',
  'Other'
];

export default function Trends() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    source: '',
    tags: '',
    subreddit: '',
    query: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: trends = [], isLoading } = useQuery({
    queryKey: ['/api/trends'],
    refetchInterval: 30000,
  });

  const createTrendMutation = useMutation({
    mutationFn: async (trendData: any) => {
      const sourceData: any = {};
      
      if (trendData.source === 'reddit') {
        sourceData.subreddit = trendData.subreddit;
        sourceData.query = trendData.query;
      }

      return apiPost('/api/trends', {
        name: trendData.name,
        category: trendData.category,
        description: trendData.description,
        source: trendData.source,
        sourceData,
        tags: trendData.tags ? trendData.tags.split(',').map((t: string) => t.trim()) : [],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      setShowCreateDialog(false);
      setFormData({
        name: '',
        category: '',
        description: '',
        source: '',
        tags: '',
        subreddit: '',
        query: '',
      });
      toast({
        title: 'Success',
        description: 'Trend created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create trend',
        variant: 'destructive',
      });
    },
  });

  const collectDataMutation = useMutation({
    mutationFn: async (trendId: number) => {
      const response = await apiRequest('POST', `/api/trends/${trendId}/collect`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      toast({
        title: 'Success',
        description: 'Data collected successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to collect data',
        variant: 'destructive',
      });
    },
  });

  const handleCreateTrend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.source) {
      toast({
        title: 'Error',
        description: 'Name and source are required',
        variant: 'destructive',
      });
      return;
    }
    createTrendMutation.mutate(formData);
  };

  const handleCollectData = (trendId: number) => {
    collectDataMutation.mutate(trendId);
  };

  const filteredTrends = trends.filter((trend: Trend) => {
    const matchesSearch = trend.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         trend.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || trend.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getSourceConfig = (source: string) => {
    return sourceOptions.find(option => option.value === source) || sourceOptions[1];
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <Header title="Trends" subtitle="Manage and track your trends" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="glass-card border-white/20">
              <CardContent className="p-6">
                <div className="w-full h-32 bg-gray-500/20 rounded loading-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Header title="Trends" subtitle="Manage and track your trends" />

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search trends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64 glass-card bg-white/5 border-white/20 text-white placeholder:text-gray-400"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48 glass-card bg-white/5 border-white/20 text-white">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent className="glass-card bg-navy/90 border-white/20">
              <SelectItem value="">All Categories</SelectItem>
              {categoryOptions.map((category) => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold">
              <Plus className="w-4 h-4 mr-2" />
              Create Trend
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card bg-navy/90 border-white/20 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Trend</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTrend} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Trend Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="glass-card bg-white/5 border-white/20 text-white"
                  placeholder="e.g., AI Technology"
                  required
                />
              </div>

              <div>
                <Label htmlFor="source" className="text-white">Data Source *</Label>
                <Select 
                  value={formData.source} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, source: value }))}
                >
                  <SelectTrigger className="glass-card bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent className="glass-card bg-navy/90 border-white/20">
                    {sourceOptions.map((option) => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center">
                            <Icon className={`w-4 h-4 mr-2 ${option.color}`} />
                            {option.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {formData.source === 'reddit' && (
                <>
                  <div>
                    <Label htmlFor="subreddit" className="text-white">Subreddit</Label>
                    <Input
                      id="subreddit"
                      value={formData.subreddit}
                      onChange={(e) => setFormData(prev => ({ ...prev, subreddit: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="e.g., technology"
                    />
                  </div>
                  <div>
                    <Label htmlFor="query" className="text-white">Search Query</Label>
                    <Input
                      id="query"
                      value={formData.query}
                      onChange={(e) => setFormData(prev => ({ ...prev, query: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="Leave empty to track general posts"
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="category" className="text-white">Category</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className="glass-card bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="glass-card bg-navy/90 border-white/20">
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description" className="text-white">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="glass-card bg-white/5 border-white/20 text-white resize-none"
                  placeholder="Brief description of the trend"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="tags" className="text-white">Tags</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  className="glass-card bg-white/5 border-white/20 text-white"
                  placeholder="e.g., tech, innovation, AI (comma separated)"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowCreateDialog(false)}
                  className="flex-1 border border-gray-400 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTrendMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold"
                >
                  {createTrendMutation.isPending ? 'Creating...' : 'Create Trend'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Trends Grid */}
      {filteredTrends.length === 0 ? (
        <Card className="glass-card border-white/20">
          <CardContent className="p-12 text-center">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No trends found</h3>
            <p className="text-gray-400 mb-6">
              {searchQuery || selectedCategory ? 
                'Try adjusting your search or filter criteria' : 
                'Create your first trend to start tracking data'
              }
            </p>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Trend
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrends.map((trend: Trend) => {
            const sourceConfig = getSourceConfig(trend.source);
            const SourceIcon = sourceConfig.icon;
            
            return (
              <Card key={trend.id} className="glass-card border-white/20 hover-lift">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-bold text-white mb-2">
                        {trend.name}
                      </CardTitle>
                      <div className="flex items-center space-x-2 mb-2">
                        <SourceIcon className={`w-4 h-4 ${sourceConfig.color}`} />
                        <span className="text-xs text-gray-400">{sourceConfig.label}</span>
                        {trend.category && (
                          <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                            {trend.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={trend.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                        {trend.isActive ? 'Active' : 'Paused'}
                      </Badge>
                      <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white p-1 h-auto">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {trend.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {trend.description}
                    </p>
                  )}
                  
                  {trend.tags && trend.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {trend.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs bg-white/10 text-gray-300">
                          {tag}
                        </Badge>
                      ))}
                      {trend.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs bg-white/10 text-gray-300">
                          +{trend.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>Created {formatDistanceToNow(new Date(trend.createdAt), { addSuffix: true })}</span>
                    <span>Updated {formatDistanceToNow(new Date(trend.updatedAt), { addSuffix: true })}</span>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCollectData(trend.id)}
                      disabled={collectDataMutation.isPending || !trend.isActive}
                      className="flex-1 glass-button text-white hover:bg-white/20"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Collect Data
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 glass-button text-white hover:bg-white/20"
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <FloatingActionButton onClick={() => setShowCreateDialog(true)} />
    </div>
  );
}
