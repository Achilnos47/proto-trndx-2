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
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { apiPost } from '@/lib/api';
import Header from '@/components/layout/header';
import FloatingActionButton from '@/components/ui/floating-action-button';
import { 
  Plus, 
  Search, 
  Settings,
  CheckCircle,
  XCircle,
  MessageSquareShare,
  FileText,
  Globe,
  Database,
  MoreVertical,
  Edit,
  Trash2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Source {
  id: number;
  name: string;
  type: string;
  config?: any;
  isActive: boolean;
  createdAt: string;
}

const sourceTypes = [
  { 
    value: 'reddit', 
    label: 'MessageSquareShare', 
    icon: MessageSquareShare, 
    color: 'text-orange-500',
    description: 'Track trends from MessageSquareShare posts and comments'
  },
  { 
    value: 'manual', 
    label: 'Manual Entry', 
    icon: FileText, 
    color: 'text-blue-500',
    description: 'Manually input trend data from offline sources'
  },
  { 
    value: 'api', 
    label: 'Custom API', 
    icon: Globe, 
    color: 'text-green-500',
    description: 'Connect to external APIs for automated data collection'
  },
];

export default function Sources() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    description: '',
    config: {},
    // MessageSquareShare specific
    subreddit: '',
    accessToken: '',
    // Custom API specific
    apiUrl: '',
    apiKey: '',
    headers: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sources = [], isLoading } = useQuery({
    queryKey: ['/api/sources'],
    refetchInterval: 30000,
  });

  const createSourceMutation = useMutation({
    mutationFn: async (sourceData: any) => {
      const config: any = {};
      
      if (sourceData.type === 'reddit') {
        config.subreddit = sourceData.subreddit;
        if (sourceData.accessToken) {
          config.accessToken = sourceData.accessToken;
        }
      } else if (sourceData.type === 'api') {
        config.apiUrl = sourceData.apiUrl;
        config.apiKey = sourceData.apiKey;
        if (sourceData.headers) {
          try {
            config.headers = JSON.parse(sourceData.headers);
          } catch (e) {
            config.headers = {};
          }
        }
      }

      return apiPost('/api/sources', {
        name: sourceData.name,
        type: sourceData.type,
        config,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sources'] });
      setShowCreateDialog(false);
      setFormData({
        name: '',
        type: '',
        description: '',
        config: {},
        subreddit: '',
        accessToken: '',
        apiUrl: '',
        apiKey: '',
        headers: '',
      });
      toast({
        title: 'Success',
        description: 'Source created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create source',
        variant: 'destructive',
      });
    },
  });

  const handleCreateSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type) {
      toast({
        title: 'Error',
        description: 'Name and type are required',
        variant: 'destructive',
      });
      return;
    }
    createSourceMutation.mutate(formData);
  };

  const filteredSources = sources.filter((source: Source) =>
    source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    source.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSourceConfig = (type: string) => {
    return sourceTypes.find(sourceType => sourceType.value === type) || sourceTypes[0];
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <Header title="Sources" subtitle="Manage your data sources" />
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
      <Header title="Sources" subtitle="Manage your data sources for trend tracking" />

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search sources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-64 glass-card bg-white/5 border-white/20 text-white placeholder:text-gray-400"
          />
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold">
              <Plus className="w-4 h-4 mr-2" />
              Add Source
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card bg-navy/90 border-white/20 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Source</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSource} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Source Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="glass-card bg-white/5 border-white/20 text-white"
                  placeholder="e.g., MessageSquareShare Technology"
                  required
                />
              </div>

              <div>
                <Label htmlFor="type" className="text-white">Source Type *</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger className="glass-card bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Select source type" />
                  </SelectTrigger>
                  <SelectContent className="glass-card bg-navy/90 border-white/20">
                    {sourceTypes.map((type) => {
                      const Icon = type.icon;
                      return (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center">
                            <Icon className={`w-4 h-4 mr-2 ${type.color}`} />
                            <div>
                              <div className="font-medium">{type.label}</div>
                              <div className="text-xs text-gray-400">{type.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {formData.type === 'reddit' && (
                <div className="space-y-4 p-4 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <h4 className="font-medium text-orange-300">MessageSquareShare Configuration</h4>
                  <div>
                    <Label htmlFor="subreddit" className="text-white">Default Subreddit</Label>
                    <Input
                      id="subreddit"
                      value={formData.subreddit}
                      onChange={(e) => setFormData(prev => ({ ...prev, subreddit: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="e.g., technology"
                    />
                    <p className="text-xs text-gray-400 mt-1">Leave empty to use 'all' by default</p>
                  </div>
                  <div>
                    <Label htmlFor="accessToken" className="text-white">Access Token (Optional)</Label>
                    <Input
                      id="accessToken"
                      type="password"
                      value={formData.accessToken}
                      onChange={(e) => setFormData(prev => ({ ...prev, accessToken: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="MessageSquareShare access token for higher rate limits"
                    />
                  </div>
                </div>
              )}

              {formData.type === 'api' && (
                <div className="space-y-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <h4 className="font-medium text-green-300">API Configuration</h4>
                  <div>
                    <Label htmlFor="apiUrl" className="text-white">API URL *</Label>
                    <Input
                      id="apiUrl"
                      value={formData.apiUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, apiUrl: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="https://api.example.com/data"
                      required={formData.type === 'api'}
                    />
                  </div>
                  <div>
                    <Label htmlFor="apiKey" className="text-white">API Key</Label>
                    <Input
                      id="apiKey"
                      type="password"
                      value={formData.apiKey}
                      onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white"
                      placeholder="Your API key"
                    />
                  </div>
                  <div>
                    <Label htmlFor="headers" className="text-white">Custom Headers (JSON)</Label>
                    <Textarea
                      id="headers"
                      value={formData.headers}
                      onChange={(e) => setFormData(prev => ({ ...prev, headers: e.target.value }))}
                      className="glass-card bg-white/5 border-white/20 text-white resize-none"
                      placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                      rows={3}
                    />
                  </div>
                </div>
              )}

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
                  disabled={createSourceMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold"
                >
                  {createSourceMutation.isPending ? 'Adding...' : 'Add Source'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sources Grid */}
      {filteredSources.length === 0 ? (
        <Card className="glass-card border-white/20">
          <CardContent className="p-12 text-center">
            <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No sources found</h3>
            <p className="text-gray-400 mb-6">
              {searchQuery ? 
                'Try adjusting your search criteria' : 
                'Add your first data source to start collecting trend data'
              }
            </p>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Source
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSources.map((source: Source) => {
            const sourceConfig = getSourceConfig(source.type);
            const SourceIcon = sourceConfig.icon;
            
            return (
              <Card key={source.id} className="glass-card border-white/20 hover-lift">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${
                        source.type === 'reddit' ? 'from-orange-500 to-red-500' :
                        source.type === 'api' ? 'from-green-500 to-emerald-500' :
                        'from-blue-500 to-cyan-500'
                      } flex items-center justify-center`}>
                        <SourceIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg font-bold text-white mb-1">
                          {source.name}
                        </CardTitle>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                            {sourceConfig.label}
                          </Badge>
                          <div className="flex items-center space-x-1">
                            {source.isActive ? (
                              <CheckCircle className="w-3 h-3 text-green-400" />
                            ) : (
                              <XCircle className="w-3 h-3 text-red-400" />
                            )}
                            <span className={`text-xs ${source.isActive ? 'text-green-400' : 'text-red-400'}`}>
                              {source.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white p-1 h-auto">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-400 text-sm mb-4">
                    {sourceConfig.description}
                  </p>

                  {/* Configuration Details */}
                  {source.config && Object.keys(source.config).length > 0 && (
                    <div className="space-y-2 mb-4">
                      {source.type === 'reddit' && source.config.subreddit && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Subreddit:</span>
                          <span className="text-gray-300">r/{source.config.subreddit}</span>
                        </div>
                      )}
                      {source.type === 'api' && source.config.apiUrl && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Endpoint:</span>
                          <span className="text-gray-300 truncate ml-2">{source.config.apiUrl}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>Added {formatDistanceToNow(new Date(source.createdAt), { addSuffix: true })}</span>
                    <div className="flex items-center space-x-1">
                      <Switch 
                        checked={source.isActive} 
                        size="sm"
                        disabled
                        className="data-[state=checked]:bg-green-500"
                      />
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 glass-button text-white hover:bg-white/20"
                      disabled
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Configure
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 glass-button text-white hover:bg-white/20"
                      disabled
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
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
