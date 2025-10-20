import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertUserAPIKeySchema } from "@shared/schema";
import { z } from "zod";
import { 
  User, 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Database, 
  Trash2, 
  Save,
  Key,
  Globe,
  Mail,
  Phone,
  Lock,
  Plus,
  Edit,
  Eye,
  EyeOff,
  BarChart,
  AlertCircle
} from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Profile Settings
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    username: user?.username || '',
    bio: ''
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    trendAlerts: true,
    weeklyReports: false,
    collaborationUpdates: true,
    securityAlerts: true
  });

  // Privacy Settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    allowCollaboration: true,
    showActivity: true,
    dataSharing: false
  });

  // API Settings (legacy)
  const [apiSettings, setApiSettings] = useState({
    redditApiKey: '',
    googleTrendsApiKey: '',
    autoRefresh: true,
    refreshInterval: '30'
  });

  // API Keys Management
  const [isAddApiDialogOpen, setIsAddApiDialogOpen] = useState(false);
  const [isEditApiDialogOpen, setIsEditApiDialogOpen] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState<any>(null);

  // Form schema for API Key (extends base schema with custom validation)
  const apiKeyFormSchema = insertUserAPIKeySchema.omit({ userId: true, encryptedKey: true }).extend({
    apiKey: z.string().min(10, "API key must be at least 10 characters"),
  });

  // Form for adding API keys
  const apiKeyForm = useForm({
    resolver: zodResolver(apiKeyFormSchema),
    defaultValues: {
      apiType: '',
      displayName: '',
      apiKey: '',
      metadata: {}
    }
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Profile updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
    onError: () => {
      toast({ 
        title: "Error updating profile", 
        variant: "destructive" 
      });
    }
  });

  const updateNotificationsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/settings/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update notifications');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Notification settings updated" });
    }
  });

  const updatePrivacyMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/settings/privacy', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update privacy settings');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Privacy settings updated" });
    }
  });

  const updateApiSettingsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/settings/api', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update API settings');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "API settings updated" });
    }
  });

  // Fetch user API keys
  const { data: userApiKeys = [], isLoading: isLoadingApiKeys } = useQuery<any[]>({
    queryKey: ['/api/user-api-keys'],
    enabled: !!user
  });

  // Fetch monthly usage stats
  const { data: monthlyUsage, isLoading: isLoadingUsage } = useQuery<any>({
    queryKey: ['/api/usage/monthly'],
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch recent AI analyses
  const { data: recentAnalyses = [], isLoading: isLoadingAnalyses } = useQuery<any[]>({
    queryKey: ['/api/ai-analyses/recent'],
    enabled: !!user,
  });

  // Create API key mutation
  const createApiKeyMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/user-api-keys', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "API key added successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/user-api-keys'] });
      setIsAddApiDialogOpen(false);
      apiKeyForm.reset();
    },
    onError: (error: any) => {
      const message = error.message || "Failed to add API key";
      toast({ 
        title: "Error", 
        description: message,
        variant: "destructive" 
      });
    }
  });

  const handleAddApiKey = apiKeyForm.handleSubmit((data) => {
    createApiKeyMutation.mutate(data);
  });

  // Toggle API key mutation
  const toggleApiKeyMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: number; enabled: boolean }) => {
      const res = await apiRequest('POST', `/api/user-api-keys/${id}/toggle`, { enabled });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-api-keys'] });
    }
  });

  // Delete API key mutation
  const deleteApiKeyMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('DELETE', `/api/user-api-keys/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "API key deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/user-api-keys'] });
    },
    onError: () => {
      toast({ 
        title: "Error deleting API key", 
        variant: "destructive" 
      });
    }
  });

  const handleProfileSave = () => {
    updateProfileMutation.mutate(profileData);
  };

  const handleNotificationSave = () => {
    updateNotificationsMutation.mutate(notifications);
  };

  const handlePrivacySave = () => {
    updatePrivacyMutation.mutate(privacy);
  };

  const handleApiSave = () => {
    updateApiSettingsMutation.mutate(apiSettings);
  };

  return (
    <div className="container mx-auto px-4 py-8 pt-20 md:pt-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <SettingsIcon className="h-8 w-8 text-[#ff5a5f]" />
        <div>
          <h1 className="text-3xl font-bold text-[#1a1e3f]">Settings</h1>
          <p className="text-[#626c76]">Manage your account preferences and application settings</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Privacy
          </TabsTrigger>
          <TabsTrigger value="api" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API & Data
          </TabsTrigger>
        </TabsList>

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information and account details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                    placeholder="Enter your first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                    placeholder="Enter your last name"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={profileData.username}
                  onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                  placeholder="Enter your username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                  placeholder="Tell us about yourself"
                />
              </div>

              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium">Account Plan</h4>
                  <p className="text-sm text-[#626c76]">Your current subscription plan</p>
                </div>
                <Badge variant="secondary" className="bg-[#d1f4e0] text-[#1a1e3f]">
                  {user?.plan || 'FREE'}
                </Badge>
              </div>

              <Button 
                onClick={handleProfileSave}
                disabled={updateProfileMutation.isPending}
                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Choose how you want to be notified about activity and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Email Notifications</Label>
                  <p className="text-sm text-[#626c76]">Receive notifications via email</p>
                </div>
                <Switch
                  checked={notifications.emailNotifications}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, emailNotifications: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Push Notifications</Label>
                  <p className="text-sm text-[#626c76]">Get browser push notifications</p>
                </div>
                <Switch
                  checked={notifications.pushNotifications}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, pushNotifications: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Trend Alerts</Label>
                  <p className="text-sm text-[#626c76]">Alert when trends show significant changes</p>
                </div>
                <Switch
                  checked={notifications.trendAlerts}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, trendAlerts: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Weekly Reports</Label>
                  <p className="text-sm text-[#626c76]">Weekly summary of your trends</p>
                </div>
                <Switch
                  checked={notifications.weeklyReports}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, weeklyReports: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Collaboration Updates</Label>
                  <p className="text-sm text-[#626c76]">Notifications from shared boards</p>
                </div>
                <Switch
                  checked={notifications.collaborationUpdates}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, collaborationUpdates: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Security Alerts</Label>
                  <p className="text-sm text-[#626c76]">Important security notifications</p>
                </div>
                <Switch
                  checked={notifications.securityAlerts}
                  onCheckedChange={(checked) => 
                    setNotifications({...notifications, securityAlerts: checked})
                  }
                />
              </div>

              <Button 
                onClick={handleNotificationSave}
                disabled={updateNotificationsMutation.isPending}
                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
              <CardDescription>
                Control your privacy settings and data sharing preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Profile Visibility</Label>
                <Select
                  value={privacy.profileVisibility}
                  onValueChange={(value) => setPrivacy({...privacy, profileVisibility: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public - Anyone can see</SelectItem>
                    <SelectItem value="private">Private - Only you can see</SelectItem>
                    <SelectItem value="friends">Friends - Only collaborators can see</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Allow Collaboration Invites</Label>
                  <p className="text-sm text-[#626c76]">Let others invite you to collaborate</p>
                </div>
                <Switch
                  checked={privacy.allowCollaboration}
                  onCheckedChange={(checked) => 
                    setPrivacy({...privacy, allowCollaboration: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Show Activity Status</Label>
                  <p className="text-sm text-[#626c76]">Display when you're online</p>
                </div>
                <Switch
                  checked={privacy.showActivity}
                  onCheckedChange={(checked) => 
                    setPrivacy({...privacy, showActivity: checked})
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Anonymous Usage Data</Label>
                  <p className="text-sm text-[#626c76]">Help improve TrndX with anonymous usage statistics</p>
                </div>
                <Switch
                  checked={privacy.dataSharing}
                  onCheckedChange={(checked) => 
                    setPrivacy({...privacy, dataSharing: checked})
                  }
                />
              </div>

              <Button 
                onClick={handlePrivacySave}
                disabled={updatePrivacyMutation.isPending}
                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Privacy Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API & Data Settings */}
        <TabsContent value="api" className="space-y-6">
          {/* Tier Info Banner */}
          <Card className="bg-gradient-to-r from-[#4ecdc4]/10 to-[#ff6b9d]/10 border-[#4ecdc4]">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-[#ff6b9d] mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-[#1a1e3f]">API Integration Limits</h4>
                  <p className="text-sm text-[#626c76] mt-1">
                    {user?.plan === 'FREE' ? (
                      <>You can connect <strong>1 API</strong> on the Free plan. Upgrade to Premium for unlimited API integrations.</>
                    ) : (
                      <>You can connect <strong>unlimited APIs</strong> with your Premium plan.</>
                    )}
                  </p>
                  {user?.plan === 'FREE' && (
                    <Button 
                      size="sm" 
                      className="mt-3 bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
                      data-testid="button-upgrade-premium"
                    >
                      Upgrade to Premium
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="h-5 w-5" />
                Usage Statistics
              </CardTitle>
              <CardDescription className="mt-1">
                Track your API usage and search limits
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingUsage || isLoadingApiKeys ? (
                <div className="text-center py-4 text-[#626c76]">Loading usage stats...</div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-[#f6fffb] rounded-lg border border-[#e5e7eb]">
                    <div>
                      <p className="text-sm font-medium text-[#1a1e3f]">Monthly Searches</p>
                      <p className="text-2xl font-bold text-[#ff5a5f] mt-1">
                        {monthlyUsage?.used || 0}
                      </p>
                      {user?.plan === 'FREE' && (
                        <p className="text-xs text-[#626c76] mt-1">
                          Limit: {monthlyUsage?.limit || 50} searches/month
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#626c76]">Plan: {monthlyUsage?.plan || user?.plan || 'FREE'}</p>
                      {user?.plan === 'FREE' && (
                        <p className="text-xs text-[#626c76] mt-1">
                          {monthlyUsage?.remaining || 0} searches remaining
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#f6fffb] rounded-lg border border-[#e5e7eb]">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#1a1e3f]">AI Analyses</p>
                      <p className="text-2xl font-bold text-[#4ecdc4] mt-1">
                        {monthlyUsage?.aiAnalyses?.used || 0}
                      </p>
                      {user?.plan === 'FREE' && (
                        <>
                          <p className="text-xs text-[#626c76] mt-1">
                            Limit: {monthlyUsage?.aiAnalyses?.limit || 10} analyses/month (subsidized)
                          </p>
                          <div className="mt-2">
                            <div className="flex justify-between text-xs text-[#626c76] mb-1">
                              <span>Usage</span>
                              <span>{monthlyUsage?.aiAnalyses?.used || 0}/{monthlyUsage?.aiAnalyses?.limit || 10}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-[#4ecdc4] h-2 rounded-full transition-all"
                                style={{ 
                                  width: `${Math.min(((monthlyUsage?.aiAnalyses?.used || 0) / (monthlyUsage?.aiAnalyses?.limit || 10)) * 100, 100)}%` 
                                }}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#626c76]">Plan: {user?.plan || 'FREE'}</p>
                      {user?.plan === 'FREE' && (
                        <>
                          <p className="text-xs text-[#626c76] mt-1">
                            {monthlyUsage?.aiAnalyses?.remaining || 0} analyses remaining
                          </p>
                          <p className="text-xs text-[#626c76] mt-1">
                            Resets: {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString()}
                          </p>
                        </>
                      )}
                      {user?.plan === 'PREMIUM' && (
                        <p className="text-xs text-[#4ecdc4] mt-1">
                          Unlimited analyses
                        </p>
                      )}
                    </div>
                  </div>

                  {recentAnalyses.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-[#1a1e3f]">Recent AI Analyses</p>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {recentAnalyses.slice(0, 10).map((analysis: any) => (
                          <div key={analysis.id} className="flex items-center justify-between p-3 bg-white rounded border border-[#e5e7eb]">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-[#1a1e3f] font-medium">{analysis.trendName || 'Unknown Trend'}</span>
                                <Badge variant="outline" className="text-xs">
                                  {analysis.aiProvider === 'groq' ? 'Subsidized Groq' : `Your ${analysis.aiProvider} Key`}
                                </Badge>
                              </div>
                              <p className="text-xs text-[#626c76] mt-1">
                                {new Date(analysis.analyzedAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                    {userApiKeys.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-[#1a1e3f]">Requests by API</p>
                        {userApiKeys.map((apiKey: any) => (
                          <div key={apiKey.id} className="flex items-center justify-between p-3 bg-white rounded border border-[#e5e7eb]">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-[#1a1e3f]">{apiKey.displayName}</span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {apiKey.apiType.replace('_', ' ')}
                              </Badge>
                            </div>
                            <span className="text-sm font-medium text-[#626c76]">
                              {apiKey.requestCount || 0} requests
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Connected APIs */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    Connected APIs
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Manage your API keys for trend data collection
                  </CardDescription>
                </div>
                <Dialog open={isAddApiDialogOpen} onOpenChange={setIsAddApiDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
                      disabled={user?.plan === 'FREE' && userApiKeys.length >= 1}
                      data-testid="button-add-api"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add API
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="dialog-add-api">
                    <DialogHeader>
                      <DialogTitle>Add New API Integration</DialogTitle>
                      <DialogDescription>
                        Connect a new data source to enrich your trend analysis
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...apiKeyForm}>
                      <form onSubmit={handleAddApiKey} className="space-y-4 py-4">
                        <FormField
                          control={apiKeyForm.control}
                          name="apiType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Type</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-api-type">
                                    <SelectValue placeholder="Select API type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <div className="px-2 py-1.5 text-xs font-semibold text-[#626c76]">Data Sources</div>
                                  <SelectItem value="reddit">Reddit API</SelectItem>
                                  <SelectItem value="google_trends">Google Trends API</SelectItem>
                                  <SelectItem value="newsapi">NewsAPI</SelectItem>
                                  <SelectItem value="twitter">Twitter/X API</SelectItem>
                                  <SelectItem value="youtube">YouTube API</SelectItem>
                                  <div className="h-px bg-[#e5e7eb] my-1"></div>
                                  <div className="px-2 py-1.5 text-xs font-semibold text-[#626c76]">AI Providers</div>
                                  <SelectItem value="openai">OpenAI</SelectItem>
                                  <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                                  <SelectItem value="google-gemini">Google Gemini</SelectItem>
                                  <SelectItem value="groq">Groq (Your Own Key)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={apiKeyForm.control}
                          name="displayName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Display Name</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  data-testid="input-display-name"
                                  placeholder="e.g., My Reddit API"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={apiKeyForm.control}
                          name="apiKey"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Key</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  data-testid="input-api-key"
                                  type="password"
                                  placeholder="Enter your API key"
                                />
                              </FormControl>
                              <p className="text-xs text-[#626c76]">
                                Your API key will be encrypted and stored securely
                              </p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <DialogFooter className="mt-6">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddApiDialogOpen(false)}
                            data-testid="button-cancel-add"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={createApiKeyMutation.isPending}
                            className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
                            data-testid="button-confirm-add"
                          >
                            {createApiKeyMutation.isPending ? "Adding..." : "Add API"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingApiKeys ? (
                <div className="text-center py-8 text-[#626c76]">Loading API keys...</div>
              ) : userApiKeys.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-[#e5e7eb] rounded-lg">
                  <Key className="h-12 w-12 mx-auto text-[#626c76] mb-3" />
                  <h3 className="font-medium text-[#1a1e3f] mb-1">No APIs Connected</h3>
                  <p className="text-sm text-[#626c76] mb-4">
                    Get started by connecting your first API integration
                  </p>
                  <Button
                    onClick={() => setIsAddApiDialogOpen(true)}
                    className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
                    data-testid="button-add-first-api"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First API
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userApiKeys.map((apiKey: any) => (
                    <div
                      key={apiKey.id}
                      className="border border-[#e5e7eb] rounded-lg p-4 hover:border-[#4ecdc4] transition-colors"
                      data-testid={`api-key-${apiKey.id}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium text-[#1a1e3f]">{apiKey.displayName}</h4>
                            <Badge variant={apiKey.enabled ? "default" : "secondary"} className="text-xs">
                              {apiKey.enabled ? "Active" : "Inactive"}
                            </Badge>
                            <Badge variant="outline" className="text-xs capitalize">
                              {apiKey.apiType.replace('_', ' ')}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-[#626c76]">
                            <Lock className="h-3 w-3" />
                            <span className="font-mono" data-testid={`text-api-key-${apiKey.id}`}>
                              {apiKey.apiKey || '••••••••••••'}
                            </span>
                            <span className="text-xs text-[#626c76]">(masked for security)</span>
                          </div>
                          {apiKey.requestCount > 0 && (
                            <div className="flex items-center gap-2 mt-2 text-xs text-[#626c76]">
                              <BarChart className="h-3 w-3" />
                              <span>{apiKey.requestCount} requests made</span>
                              {apiKey.lastUsed && (
                                <span>• Last used {new Date(apiKey.lastUsed).toLocaleDateString()}</span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={apiKey.enabled}
                            onCheckedChange={(checked) => 
                              toggleApiKeyMutation.mutate({ id: apiKey.id, enabled: checked })
                            }
                            data-testid={`switch-toggle-${apiKey.id}`}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteApiKeyMutation.mutate(apiKey.id)}
                            disabled={deleteApiKeyMutation.isPending}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            data-testid={`button-delete-${apiKey.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Irreversible actions that will permanently affect your account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                <div>
                  <h4 className="text-sm font-medium">Clear All Data</h4>
                  <p className="text-sm text-[#626c76]">Remove all trends, sources, and collected data</p>
                </div>
                <Button variant="destructive" size="sm">
                  Clear Data
                </Button>
              </div>
              
              <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                <div>
                  <h4 className="text-sm font-medium">Delete Account</h4>
                  <p className="text-sm text-[#626c76]">Permanently delete your account and all data</p>
                </div>
                <Button variant="destructive" size="sm">
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}