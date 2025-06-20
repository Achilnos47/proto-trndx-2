import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  TrendingUp, 
  Search, 
  Plus, 
  Filter, 
  Calendar as CalendarIcon,
  Tag,
  Play,
  Pause,
  Archive,
  BarChart3,
  ExternalLink,
  Settings
} from 'lucide-react';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';

interface Trend {
  id: number;
  name: string;
  searchTerm: string;
  category?: string;
  description?: string;
  source: string;
  sourceData?: any;
  dateRange?: { start: string; end: string };
  isActive: boolean;
  trackingFrequency: string;
  status: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

interface TrendData {
  id: number;
  title: string;
  content?: string;
  url?: string;
  author?: string;
  publishedAt: string;
  source: string;
  value: number;
  engagement?: any;
}

interface Tag {
  id: number;
  name: string;
  color: string;
}

interface Source {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
}

export default function Trends() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTrendData, setSelectedTrendData] = useState<TrendData[]>([]);
  const [isDataDialogOpen, setIsDataDialogOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    searchTerm: '',
    description: '',
    category: '',
    source: '',
    trackingFrequency: 'daily',
    dateRange: { start: new Date(), end: new Date() },
    selectedTags: [] as number[]
  });

  const queryClient = useQueryClient();

  const { data: trends = [], isLoading } = useQuery({
    queryKey: ['/api/trends'],
  });

  const { data: sources = [] } = useQuery({
    queryKey: ['/api/sources'],
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['/api/tags'],
  });

  const createTrendMutation = useMutation({
    mutationFn: async (newTrend: any) => {
      return apiRequest('/api/trends', {
        method: 'POST',
        body: JSON.stringify(newTrend),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      setIsCreateDialogOpen(false);
      setFormData({
        name: '',
        searchTerm: '',
        description: '',
        category: '',
        source: '',
        trackingFrequency: 'daily',
        dateRange: { start: new Date(), end: new Date() },
        selectedTags: []
      });
    },
  });

  const updateTrendMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      return apiRequest(`/api/trends/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
    },
  });

  const collectDataMutation = useMutation({
    mutationFn: async (trendId: number) => {
      return apiRequest(`/api/trends/${trendId}/collect`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
    },
  });

  const filteredTrends = trends.filter((trend: Trend) => {
    const matchesSearch = trend.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         trend.searchTerm.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         trend.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || trend.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || trend.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = Array.from(new Set(trends.map((trend: Trend) => trend.category).filter(Boolean)));
  const activeSources = sources.filter((source: Source) => source.isActive);

  const handleCreateTrend = () => {
    const trendData = {
      name: formData.name,
      searchTerm: formData.searchTerm,
      description: formData.description,
      category: formData.category,
      source: formData.source,
      trackingFrequency: formData.trackingFrequency,
      dateRange: {
        start: formData.dateRange.start.toISOString(),
        end: formData.dateRange.end.toISOString()
      },
      tags: formData.selectedTags
    };
    
    createTrendMutation.mutate(trendData);
  };

  const handleStatusChange = (trendId: number, newStatus: string) => {
    updateTrendMutation.mutate({ 
      id: trendId, 
      updates: { status: newStatus, isActive: newStatus === 'active' } 
    });
  };

  const handleViewData = async (trendId: number) => {
    try {
      const data = await apiRequest(`/api/trends/${trendId}/data`);
      setSelectedTrendData(data);
      setIsDataDialogOpen(true);
    } catch (error) {
      console.error('Failed to fetch trend data:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Trends</h1>
          <p className="text-muted-foreground">Track and analyze trends across multiple platforms</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#ff5a5f] text-white hover:bg-[#ff5a5f]/90">
              <Plus className="w-4 h-4 mr-2" />
              Create Trend
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground">Create New Trend</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Trend Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="AI Technology Trends"
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Search Term</Label>
                  <Input
                    value={formData.searchTerm}
                    onChange={(e) => setFormData({...formData, searchTerm: e.target.value})}
                    placeholder="artificial intelligence"
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              <div>
                <Label className="text-foreground">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Track AI technology developments and news"
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Category</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    placeholder="Technology"
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <Label className="text-foreground">Data Source</Label>
                  <Select value={formData.source} onValueChange={(value) => setFormData({...formData, source: value})}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border">
                      {activeSources.map((source: Source) => (
                        <SelectItem key={source.id} value={source.id.toString()} className="text-foreground">
                          {source.name} ({source.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-foreground">Tracking Frequency</Label>
                  <Select value={formData.trackingFrequency} onValueChange={(value) => setFormData({...formData, trackingFrequency: value})}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border">
                      <SelectItem value="hourly" className="text-foreground">Hourly</SelectItem>
                      <SelectItem value="daily" className="text-foreground">Daily</SelectItem>
                      <SelectItem value="weekly" className="text-foreground">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-foreground">Date Range</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start bg-background border-border text-foreground">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(formData.dateRange.start, 'MMM dd')} - {format(formData.dateRange.end, 'MMM dd')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-background border-border">
                      <Calendar
                        mode="range"
                        selected={{
                          from: formData.dateRange.start,
                          to: formData.dateRange.end
                        }}
                        onSelect={(range) => {
                          if (range?.from && range?.to) {
                            setFormData({
                              ...formData,
                              dateRange: { start: range.from, end: range.to }
                            });
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div>
                <Label className="text-white dark:text-white light:text-navy">Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag: Tag) => (
                    <Badge
                      key={tag.id}
                      variant={formData.selectedTags.includes(tag.id) ? "default" : "outline"}
                      className={`cursor-pointer ${
                        formData.selectedTags.includes(tag.id) 
                          ? "bg-bright-mint text-navy" 
                          : "border-gray-600 text-gray-300 hover:bg-white/10"
                      }`}
                      onClick={() => {
                        const newSelectedTags = formData.selectedTags.includes(tag.id)
                          ? formData.selectedTags.filter(id => id !== tag.id)
                          : [...formData.selectedTags, tag.id];
                        setFormData({...formData, selectedTags: newSelectedTags});
                      }}
                      style={{ borderColor: tag.color }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleCreateTrend}
                  disabled={createTrendMutation.isPending}
                  className="flex-1 bg-bright-mint text-navy hover:bg-bright-mint/90"
                >
                  {createTrendMutation.isPending ? 'Creating...' : 'Create Trend'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsCreateDialogOpen(false)}
                  className="border-gray-600 text-gray-300 hover:bg-white/10"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search trends, terms, or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48 bg-white/10 border-white/20 text-white">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category || ''}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-48 bg-white/10 border-white/20 text-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Trends Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrends.map((trend: Trend) => {
          const statusColors = {
            active: 'bg-bright-mint text-navy',
            paused: 'bg-yellow-500 text-navy',
            archived: 'bg-gray-600 text-gray-300'
          };
          
          return (
            <Card key={trend.id} className="glass-card hover:bg-white/15 transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white dark:text-white light:text-navy">{trend.name}</CardTitle>
                  <Badge 
                    className={statusColors[trend.status as keyof typeof statusColors] || statusColors.paused}
                  >
                    {trend.status}
                  </Badge>
                </div>
                <p className="text-sm text-bright-mint">"{trend.searchTerm}"</p>
                {trend.description && (
                  <p className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600">{trend.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">Frequency:</span>
                    <span className="text-white dark:text-white light:text-navy">{trend.trackingFrequency}</span>
                  </div>
                  
                  {trend.category && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">Category:</span>
                      <span className="text-white dark:text-white light:text-navy">{trend.category}</span>
                    </div>
                  )}

                  {trend.dateRange && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">Date Range:</span>
                      <span className="text-white dark:text-white light:text-navy text-xs">
                        {format(new Date(trend.dateRange.start), 'MMM dd')} - {format(new Date(trend.dateRange.end), 'MMM dd')}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewData(trend.id)}
                      className="flex-1 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-navy"
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      View Data
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => collectDataMutation.mutate(trend.id)}
                      disabled={collectDataMutation.isPending}
                      className="flex-1 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-navy"
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Collect
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    {trend.status === 'active' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStatusChange(trend.id, 'paused')}
                        className="flex-1 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-navy"
                      >
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStatusChange(trend.id, 'active')}
                        className="flex-1 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-navy"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Resume
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStatusChange(trend.id, 'archived')}
                      className="flex-1 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-navy"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archive
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Trend Data Dialog */}
      <Dialog open={isDataDialogOpen} onOpenChange={setIsDataDialogOpen}>
        <DialogContent className="glass-card max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white dark:text-white light:text-navy">Trend Data Results</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedTrendData.map((item: TrendData) => (
              <Card key={item.id} className="bg-white/5 border-white/10">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-white dark:text-white light:text-navy mb-2">{item.title}</h3>
                      {item.content && (
                        <p className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600 mb-3 line-clamp-3">
                          {item.content}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Source: {item.source}</span>
                        {item.author && <span>By: {item.author}</span>}
                        <span>{format(new Date(item.publishedAt), 'MMM dd, yyyy')}</span>
                        <span>Value: {item.value}</span>
                      </div>
                    </div>
                    {item.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(item.url, '_blank')}
                        className="ml-4 text-bright-mint hover:text-bright-mint/80"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {filteredTrends.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white dark:text-white light:text-navy mb-2">No trends found</h3>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600 mb-4">Start tracking trends to see insights and analytics</p>
          <Button 
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-bright-mint text-navy hover:bg-bright-mint/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Trend
          </Button>
        </div>
      )}
    </div>
  );
}