import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
  Lock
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

  // API Settings
  const [apiSettings, setApiSettings] = useState({
    redditApiKey: '',
    googleTrendsApiKey: '',
    autoRefresh: true,
    refreshInterval: '30'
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
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                API Configuration
              </CardTitle>
              <CardDescription>
                Configure external API keys and data collection settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="redditApi">Reddit API Key</Label>
                <Input
                  id="redditApi"
                  type="password"
                  value={apiSettings.redditApiKey}
                  onChange={(e) => setApiSettings({...apiSettings, redditApiKey: e.target.value})}
                  placeholder="Enter your Reddit API key"
                />
                <p className="text-sm text-[#626c76]">Required for Reddit trend data collection</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="googleTrendsApi">Google Trends API Key</Label>
                <Input
                  id="googleTrendsApi"
                  type="password"
                  value={apiSettings.googleTrendsApiKey}
                  onChange={(e) => setApiSettings({...apiSettings, googleTrendsApiKey: e.target.value})}
                  placeholder="Enter your Google Trends API key"
                />
                <p className="text-sm text-[#626c76]">Required for Google Trends data integration</p>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Auto Refresh Data</Label>
                  <p className="text-sm text-[#626c76]">Automatically collect new trend data</p>
                </div>
                <Switch
                  checked={apiSettings.autoRefresh}
                  onCheckedChange={(checked) => 
                    setApiSettings({...apiSettings, autoRefresh: checked})
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Refresh Interval (minutes)</Label>
                <Select
                  value={apiSettings.refreshInterval}
                  onValueChange={(value) => setApiSettings({...apiSettings, refreshInterval: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="240">4 hours</SelectItem>
                    <SelectItem value="1440">24 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleApiSave}
                disabled={updateApiSettingsMutation.isPending}
                className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90"
              >
                <Save className="h-4 w-4 mr-2" />
                Save API Settings
              </Button>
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