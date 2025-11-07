import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { 
  TrendingUp, 
  Search, 
  Plus, 
  Filter, 
  Tag,
  Play,
  Pause,
  Archive,
  BarChart3,
  ExternalLink,
  Settings,
  Edit,
  Trash2,
  Save,
  BookmarkPlus,
  Clock,
  Globe,
  MessageCircle,
  Heart,
  Share,
  Eye,
  RefreshCw
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import Header from '@/components/layout/header';
import { TrendDetailDialog } from '@/components/trends/TrendDetailDialog';

interface Trend {
  id: number;
  name: string;
  searchTerm: string;
  category?: string;
  description?: string;
  notes?: string;
  source: string;
  sourceData?: any;
  isActive: boolean;
  isPastTrend?: boolean;
  trackingFrequency: string;
  status: 'active' | 'paused' | 'archived';
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
}

interface TrendSearchResult {
  id: string;
  title: string;
  content: string;
  url: string;
  author?: string;
  publishedAt: string;
  source: {
    name: string;
    type: string;
    icon?: string;
  };
  engagement: {
    likes?: number;
    shares?: number;
    comments?: number;
    views?: number;
  };
  sentiment?: 'positive' | 'negative' | 'neutral';
  relevanceScore: number;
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
  config?: any;
}

export default function Trends() {
  const [activeTab, setActiveTab] = useState('search');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedSources, setSelectedSources] = useState<number[]>([]);
  const [selectedApiKeys, setSelectedApiKeys] = useState<number[]>([]);
  const [searchResults, setSearchResults] = useState<TrendSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filterKeyword, setFilterKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  
  // Dialog states
  const [isCreateTrendOpen, setIsCreateTrendOpen] = useState(false);
  const [isEditTrendOpen, setIsEditTrendOpen] = useState(false);
  const [isTrendDetailOpen, setIsTrendDetailOpen] = useState(false);
  const [selectedTrend, setSelectedTrend] = useState<Trend | null>(null);
  const [selectedResult, setSelectedResult] = useState<TrendSearchResult | null>(null);
  const [isResultDetailOpen, setIsResultDetailOpen] = useState(false);

  // Form state
  const [trendForm, setTrendForm] = useState({
    name: '',
    searchTerm: '',
    description: '',
    notes: '',
    category: '',
    source: '',
    trackingFrequency: 'daily',
    selectedTags: [] as number[]
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing trends
  const { data: trends = [], isLoading: trendsLoading } = useQuery({
    queryKey: ['/api/trends'],
  });

  // Fetch available sources (API returns paginated response)
  const { data: sourcesData } = useQuery<{ sources: Source[]; total: number; page: number; totalPages: number }>({
    queryKey: ['/api/sources'],
  });
  const sources = sourcesData?.sources || [];

  // Fetch available tags
  const { data: tags = [] } = useQuery({
    queryKey: ['/api/tags'],
  });

  // Fetch user API keys for search
  const { data: userApiKeys = [], isLoading: isLoadingApiKeys } = useQuery<any[]>({
    queryKey: ['/api/user-api-keys'],
  });

  // Create trend mutation
  const createTrendMutation = useMutation({
    mutationFn: async (trendData: any) => {
      const response = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trendData),
      });
      if (!response.ok) throw new Error('Failed to create trend');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      setIsCreateTrendOpen(false);
      resetTrendForm();
      toast({
        title: "Success",
        description: "Trend created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create trend",
        variant: "destructive",
      });
    },
  });

  // Update trend mutation
  const updateTrendMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const response = await fetch(`/api/trends/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update trend');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      setIsEditTrendOpen(false);
      setSelectedTrend(null);
      toast({
        title: "Success",
        description: "Trend updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update trend",
        variant: "destructive",
      });
    },
  });

  // Delete trend mutation
  const deleteTrendMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/trends/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete trend');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trends'] });
      toast({
        title: "Success",
        description: "Trend deleted successfully",
      });
    },
  });

  const activeSources = (sources as Source[]).filter(source => source.isActive);
  const filteredTrends = (trends as Trend[]).filter(trend => {
    const matchesKeyword = !filterKeyword || 
      trend.name.toLowerCase().includes(filterKeyword.toLowerCase()) ||
      trend.searchTerm.toLowerCase().includes(filterKeyword.toLowerCase());
    const matchesStatus = filterStatus === 'all' || trend.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || trend.category === filterCategory;
    return matchesKeyword && matchesStatus && matchesCategory;
  });

  const categories = Array.from(new Set((trends as Trend[]).map(trend => trend.category).filter(Boolean))) as string[];

  const resetTrendForm = () => {
    setTrendForm({
      name: '',
      searchTerm: '',
      description: '',
      notes: '',
      category: '',
      source: '',
      trackingFrequency: 'daily',
      selectedTags: []
    });
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim() || selectedApiKeys.length === 0) {
      toast({
        title: "Search Error",
        description: "Please enter a keyword and select at least one API key",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    try {
      // Use the multi-API orchestrator endpoint
      const apiTypes = selectedApiKeys
        .map(keyId => {
          const apiKey = userApiKeys.find((k: any) => k.id === keyId);
          return apiKey?.apiType;
        })
        .filter(Boolean)
        .join(',');
      
      const response = await fetch(
        `/api/trends/search/${encodeURIComponent(searchKeyword)}?apiTypes=${apiTypes}&timeframe=7d`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Search failed');
      }

      const data = await response.json();
      
      // Transform aggregated data into search results format
      const results: TrendSearchResult[] = Object.entries(data.sourceData || {}).map(([sourceKey, sourceData]: [string, any]) => {
        const [apiType, apiKeyId] = sourceKey.split('-');
        return {
          id: sourceKey,
          title: `${searchKeyword} trends from ${apiType}`,
          content: `Volume: ${sourceData.volume.toFixed(0)} | Growth: ${(sourceData.growth * 100).toFixed(1)}% | Sentiment: ${sourceData.sentiment.toFixed(2)}`,
          url: sourceData.sources?.[0] || '#',
          author: apiType,
          publishedAt: new Date().toISOString(),
          source: {
            name: apiType,
            type: apiType,
          },
          engagement: {
            likes: 0,
            shares: 0,
            comments: 0,
            views: sourceData.volume,
          },
          sentiment: sourceData.sentiment > 0.1 ? 'positive' : sourceData.sentiment < -0.1 ? 'negative' : 'neutral',
          relevanceScore: sourceData.confidence * 100,
        };
      });

      // Sort by relevance score
      results.sort((a, b) => b.relevanceScore - a.relevanceScore);
      setSearchResults(results);
      
      toast({
        title: "Search Complete",
        description: `Found ${results.length} results from ${Object.keys(data.sourceData || {}).length} sources`,
      });
      
    } catch (error: any) {
      toast({
        title: "Search Error",
        description: error.message || "Failed to search trends",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const generateMockResults = (keyword: string, source: Source): TrendSearchResult[] => {
    // This would be replaced with actual API calls to the connected sources
    const mockData = [
      {
        id: `${source.id}-1`,
        title: `${keyword} trends in ${source.type}`,
        content: `Latest developments and discussions about ${keyword}...`,
        url: `https://example.com/${keyword.replace(' ', '-')}`,
        author: 'TrendAnalyst',
        publishedAt: new Date().toISOString(),
        source: {
          name: source.name,
          type: source.type,
        },
        engagement: {
          likes: Math.floor(Math.random() * 1000),
          shares: Math.floor(Math.random() * 500),
          comments: Math.floor(Math.random() * 200),
          views: Math.floor(Math.random() * 10000),
        },
        sentiment: ['positive', 'negative', 'neutral'][Math.floor(Math.random() * 3)] as any,
        relevanceScore: Math.random() * 100,
      }
    ];
    
    return mockData;
  };

  const handleCreateTrendFromResult = (result: TrendSearchResult) => {
    setTrendForm({
      name: result.title,
      searchTerm: searchKeyword,
      description: `Trend created from ${result.source.name}`,
      notes: '',
      category: result.source.type,
      source: result.source.name,
      trackingFrequency: 'daily',
      selectedTags: []
    });
    setIsCreateTrendOpen(true);
  };

  const handleSaveTrend = () => {
    const trendData = {
      ...trendForm,
      tags: trendForm.selectedTags
    };
    createTrendMutation.mutate(trendData);
  };

  const handleEditTrend = (trend: Trend) => {
    setSelectedTrend(trend);
    setTrendForm({
      name: trend.name,
      searchTerm: trend.searchTerm,
      description: trend.description || '',
      notes: trend.notes || '',
      category: trend.category || '',
      source: trend.source,
      trackingFrequency: trend.trackingFrequency,
      selectedTags: trend.tags?.map(tag => tag.id) || []
    });
    setIsEditTrendOpen(true);
  };

  const handleUpdateTrend = () => {
    if (!selectedTrend) return;
    
    const updates = {
      ...trendForm,
      tags: trendForm.selectedTags
    };
    updateTrendMutation.mutate({ id: selectedTrend.id, updates });
  };

  const handleStatusChange = (trend: Trend, newStatus: string) => {
    updateTrendMutation.mutate({ 
      id: trend.id, 
      updates: { 
        status: newStatus, 
        isActive: newStatus === 'active' 
      } 
    });
  };

  const handleMarkAsPastTrend = (trend: Trend) => {
    updateTrendMutation.mutate({ 
      id: trend.id, 
      updates: { 
        isPastTrend: true,
        status: 'archived',
        isActive: false
      } 
    });
  };

  const handleViewTrendDetail = (trend: Trend) => {
    setSelectedTrend(trend);
    setIsTrendDetailOpen(true);
  };

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSentimentIcon = (sentiment?: string) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      default: return '😐';
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'reddit': return '🔴';
      case 'twitter': case 'x': return '🐦';
      case 'google trends': return '📈';
      case 'news': return '📰';
      default: return '🌐';
    }
  };

  if (trendsLoading || isLoadingApiKeys) {
    return (
      <div className="min-h-screen bg-[#f6fffb]">
        <Header title="Trends" />
        <div className="container mx-auto px-4 py-8 pt-20 md:pt-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6fffb]">
      <Header title="Trends" />
      <div className="container mx-auto px-4 py-8 pt-20 md:pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Trends</h1>
            <p className="text-muted-foreground">
              Search and track trends across your connected data sources
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="search">Search Trends</TabsTrigger>
            <TabsTrigger value="manage">Manage Trends</TabsTrigger>
          </TabsList>

          {/* Search Trends Tab */}
          <TabsContent value="search" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  Search Trends
                </CardTitle>
                <p className="text-muted-foreground">
                  Enter keywords to search across your connected API sources
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Enter keywords or phrases (e.g., 'artificial intelligence', 'climate change')"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="bg-background border-border text-foreground"
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  <Button 
                    onClick={handleSearch}
                    disabled={isSearching || !searchKeyword.trim() || selectedApiKeys.length === 0}
                    className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white px-8"
                    data-testid="button-search-trends"
                  >
                    {isSearching ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Search
                      </>
                    )}
                  </Button>
                </div>

                <div>
                  <Label className="text-sm font-medium text-foreground mb-2 block">
                    Select API Keys to Search ({selectedApiKeys.length} selected)
                  </Label>
                  {isLoadingApiKeys ? (
                    <div className="text-sm text-muted-foreground py-4">Loading API keys...</div>
                  ) : userApiKeys.length === 0 ? (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        No API keys configured. Add API keys in Settings → API & Data to enable search.
                      </p>
                    </div>
                  ) : userApiKeys.filter((key: any) => key.enabled).length === 0 ? (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        All API keys are disabled. Enable at least one API key in Settings to search.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {userApiKeys.filter((key: any) => key.enabled).map((apiKey: any) => (
                        <div key={apiKey.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`apikey-${apiKey.id}`}
                            checked={selectedApiKeys.includes(apiKey.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedApiKeys([...selectedApiKeys, apiKey.id]);
                              } else {
                                setSelectedApiKeys(selectedApiKeys.filter(id => id !== apiKey.id));
                              }
                            }}
                            data-testid={`checkbox-apikey-${apiKey.id}`}
                          />
                          <Label 
                            htmlFor={`apikey-${apiKey.id}`}
                            className="text-sm text-foreground cursor-pointer flex items-center gap-1"
                          >
                            <span>{apiKey.displayName}</span>
                            <Badge variant="outline" className="text-xs capitalize">
                              {apiKey.apiType.replace('_', ' ')}
                            </Badge>
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <Card className="bg-white/80 backdrop-blur-sm border-border">
                <CardHeader>
                  <CardTitle className="text-foreground">
                    Search Results ({searchResults.length} found)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {searchResults.map((result) => (
                        <div key={result.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span>{getSourceIcon(result.source.type)}</span>
                                <Badge variant="outline" className="text-xs">
                                  {result.source.name}
                                </Badge>
                                <span className={`text-xs ${getSentimentColor(result.sentiment)}`}>
                                  {getSentimentIcon(result.sentiment)} {result.sentiment}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  Relevance: {result.relevanceScore.toFixed(0)}%
                                </span>
                              </div>
                              
                              <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                                {result.title}
                              </h3>
                              
                              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                {result.content}
                              </p>
                              
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                {result.engagement.likes && (
                                  <span className="flex items-center gap-1">
                                    <Heart className="w-3 h-3" />
                                    {result.engagement.likes}
                                  </span>
                                )}
                                {result.engagement.shares && (
                                  <span className="flex items-center gap-1">
                                    <Share className="w-3 h-3" />
                                    {result.engagement.shares}
                                  </span>
                                )}
                                {result.engagement.comments && (
                                  <span className="flex items-center gap-1">
                                    <MessageCircle className="w-3 h-3" />
                                    {result.engagement.comments}
                                  </span>
                                )}
                                {result.engagement.views && (
                                  <span className="flex items-center gap-1">
                                    <Eye className="w-3 h-3" />
                                    {result.engagement.views}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex flex-col gap-2 ml-4">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedResult(result);
                                  setIsResultDetailOpen(true);
                                }}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => window.open(result.url, '_blank')}
                                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
                              >
                                <ExternalLink className="w-4 h-4 mr-1" />
                                Source
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCreateTrendFromResult(result)}
                              >
                                <BookmarkPlus className="w-4 h-4 mr-1" />
                                Track
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Manage Trends Tab */}
          <TabsContent value="manage" className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 flex gap-4">
                <Input
                  placeholder="Search trends..."
                  value={filterKeyword}
                  onChange={(e) => setFilterKeyword(e.target.value)}
                  className="max-w-xs bg-background border-border"
                />
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40 bg-background border-border">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-40 bg-background border-border">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={() => setIsCreateTrendOpen(true)}
                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Trend
              </Button>
            </div>

            <div className="grid gap-4">
              {filteredTrends.map((trend) => (
                <Card key={trend.id} className="bg-white/80 backdrop-blur-sm border-border">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-foreground">
                            {trend.name}
                          </h3>
                          <Badge 
                            variant={trend.status === 'active' ? 'default' : 'secondary'}
                            className={trend.status === 'active' ? 'bg-green-500 text-white' : ''}
                          >
                            {trend.status}
                          </Badge>
                          {trend.isPastTrend && (
                            <Badge variant="outline" className="text-amber-600 border-amber-600">
                              Past Trend
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          Search Term: <span className="font-medium">{trend.searchTerm}</span>
                        </p>
                        
                        {trend.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {trend.description}
                          </p>
                        )}
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Source: {trend.source}</span>
                          <span>Frequency: {trend.trackingFrequency}</span>
                          {trend.category && <span>Category: {trend.category}</span>}
                        </div>
                        
                        {trend.tags && trend.tags.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {trend.tags.map((tag) => (
                              <Badge 
                                key={tag.id} 
                                variant="outline" 
                                className="text-xs"
                                style={{ borderColor: tag.color }}
                              >
                                {tag.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewTrendDetail(trend)}
                          className="bg-[#ff5a5f] text-white hover:bg-[#ff5a5f]/90 border-[#ff5a5f]"
                          data-testid={`button-view-trend-${trend.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {trend.status === 'active' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(trend, 'paused')}
                          >
                            <Pause className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(trend, 'active')}
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditTrend(trend)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkAsPastTrend(trend)}
                          disabled={trend.isPastTrend}
                        >
                          <Archive className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteTrendMutation.mutate(trend.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Create Trend Dialog */}
        <Dialog open={isCreateTrendOpen} onOpenChange={setIsCreateTrendOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Trend</DialogTitle>
              <DialogDescription>
                Set up a new trend to track across your data sources
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Trend Name</Label>
                  <Input
                    value={trendForm.name}
                    onChange={(e) => setTrendForm({ ...trendForm, name: e.target.value })}
                    placeholder="AI Technology Trends"
                  />
                </div>
                <div>
                  <Label>Search Term</Label>
                  <Input
                    value={trendForm.searchTerm}
                    onChange={(e) => setTrendForm({ ...trendForm, searchTerm: e.target.value })}
                    placeholder="artificial intelligence"
                  />
                </div>
              </div>
              
              <div>
                <Label>Description</Label>
                <Textarea
                  value={trendForm.description}
                  onChange={(e) => setTrendForm({ ...trendForm, description: e.target.value })}
                  placeholder="Describe what you want to track..."
                />
              </div>
              
              <div>
                <Label>Notes</Label>
                <Textarea
                  value={trendForm.notes}
                  onChange={(e) => setTrendForm({ ...trendForm, notes: e.target.value })}
                  placeholder="Add any notes or observations..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Input
                    value={trendForm.category}
                    onChange={(e) => setTrendForm({ ...trendForm, category: e.target.value })}
                    placeholder="Technology, Finance, etc."
                  />
                </div>
                <div>
                  <Label>Tracking Frequency</Label>
                  <Select 
                    value={trendForm.trackingFrequency} 
                    onValueChange={(value) => setTrendForm({ ...trendForm, trackingFrequency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(tags as Tag[]).map((tag) => (
                    <Badge
                      key={tag.id}
                      variant={trendForm.selectedTags.includes(tag.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      style={{ 
                        backgroundColor: trendForm.selectedTags.includes(tag.id) ? tag.color : 'transparent',
                        borderColor: tag.color 
                      }}
                      onClick={() => {
                        const newSelectedTags = trendForm.selectedTags.includes(tag.id)
                          ? trendForm.selectedTags.filter(id => id !== tag.id)
                          : [...trendForm.selectedTags, tag.id];
                        setTrendForm({ ...trendForm, selectedTags: newSelectedTags });
                      }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleSaveTrend}
                  disabled={createTrendMutation.isPending}
                  className="flex-1 bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
                >
                  {createTrendMutation.isPending ? 'Creating...' : 'Create Trend'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsCreateTrendOpen(false);
                    resetTrendForm();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Trend Dialog */}
        <Dialog open={isEditTrendOpen} onOpenChange={setIsEditTrendOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Trend</DialogTitle>
              <DialogDescription>
                Update trend details and settings
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Trend Name</Label>
                  <Input
                    value={trendForm.name}
                    onChange={(e) => setTrendForm({ ...trendForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Search Term</Label>
                  <Input
                    value={trendForm.searchTerm}
                    onChange={(e) => setTrendForm({ ...trendForm, searchTerm: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <Label>Description</Label>
                <Textarea
                  value={trendForm.description}
                  onChange={(e) => setTrendForm({ ...trendForm, description: e.target.value })}
                />
              </div>
              
              <div>
                <Label>Notes</Label>
                <Textarea
                  value={trendForm.notes}
                  onChange={(e) => setTrendForm({ ...trendForm, notes: e.target.value })}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Input
                    value={trendForm.category}
                    onChange={(e) => setTrendForm({ ...trendForm, category: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Tracking Frequency</Label>
                  <Select 
                    value={trendForm.trackingFrequency} 
                    onValueChange={(value) => setTrendForm({ ...trendForm, trackingFrequency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(tags as Tag[]).map((tag) => (
                    <Badge
                      key={tag.id}
                      variant={trendForm.selectedTags.includes(tag.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      style={{ 
                        backgroundColor: trendForm.selectedTags.includes(tag.id) ? tag.color : 'transparent',
                        borderColor: tag.color 
                      }}
                      onClick={() => {
                        const newSelectedTags = trendForm.selectedTags.includes(tag.id)
                          ? trendForm.selectedTags.filter(id => id !== tag.id)
                          : [...trendForm.selectedTags, tag.id];
                        setTrendForm({ ...trendForm, selectedTags: newSelectedTags });
                      }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleUpdateTrend}
                  disabled={updateTrendMutation.isPending}
                  className="flex-1 bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
                >
                  {updateTrendMutation.isPending ? 'Updating...' : 'Update Trend'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsEditTrendOpen(false);
                    setSelectedTrend(null);
                    resetTrendForm();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Result Detail Dialog */}
        <Dialog open={isResultDetailOpen} onOpenChange={setIsResultDetailOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Trend Detail</DialogTitle>
            </DialogHeader>
            {selectedResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span>{getSourceIcon(selectedResult.source.type)}</span>
                  <Badge variant="outline">{selectedResult.source.name}</Badge>
                  <Badge variant="outline" className={getSentimentColor(selectedResult.sentiment)}>
                    {selectedResult.sentiment}
                  </Badge>
                </div>
                
                <h2 className="text-xl font-semibold">{selectedResult.title}</h2>
                
                <p className="text-muted-foreground">{selectedResult.content}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    <span>{selectedResult.engagement.likes || 0} likes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Share className="w-4 h-4" />
                    <span>{selectedResult.engagement.shares || 0} shares</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>{selectedResult.engagement.comments || 0} comments</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    <span>{selectedResult.engagement.views || 0} views</span>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    onClick={() => window.open(selectedResult.url, '_blank')}
                    className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Original Source
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      handleCreateTrendFromResult(selectedResult);
                      setIsResultDetailOpen(false);
                    }}
                  >
                    <BookmarkPlus className="w-4 h-4 mr-2" />
                    Track as Trend
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Trend Detail Dialog with AI Analysis */}
        <TrendDetailDialog
          trend={selectedTrend}
          open={isTrendDetailOpen}
          onOpenChange={setIsTrendDetailOpen}
        />
      </div>
    </div>
  );
}