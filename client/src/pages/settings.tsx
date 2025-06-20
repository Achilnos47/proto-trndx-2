import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Key,
  Users,
  FileText,
  Bell,
  Shield,
  Download,
  HelpCircle,
  Edit,
  Trash2,
  Plus,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Crown,
  CreditCard,
  Lock,
  Mail,
  Smartphone,
  Globe,
  UserPlus,
  ExternalLink,
  BookOpen,
  MessageCircle,
  Save
} from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("account");

  // Account states
  const [accountData, setAccountData] = useState({
    email: user?.email || "",
    username: user?.username || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  // API keys states
  const [apiKeys, setApiKeys] = useState([
    { id: 1, name: "Reddit API", key: "sk_live_*********************xyz", status: "active", lastUsed: "2 hours ago" },
    { id: 2, name: "Google Trends", key: "AIza*********************abc", status: "active", lastUsed: "1 day ago" },
    { id: 3, name: "Twitter API", key: "Bearer *********************def", status: "inactive", lastUsed: "Never" }
  ]);
  const [showApiKey, setShowApiKey] = useState<number | null>(null);
  const [newApiKey, setNewApiKey] = useState({ name: "", key: "", service: "" });

  // Collaboration states
  const [collaborationSettings, setCollaborationSettings] = useState({
    defaultVisibility: "private",
    allowInvitations: true,
    autoAcceptTeamInvites: false
  });

  const [teamMembers] = useState([
    { id: 1, name: "John Doe", email: "john@example.com", role: "Editor", status: "Active" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Viewer", status: "Pending" }
  ]);

  // Notification states
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    trendAlerts: true,
    collaborationUpdates: true,
    weeklyReports: false,
    securityAlerts: true
  });

  // Security states
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: "24",
    loginAlerts: true
  });

  const [activeSessions] = useState([
    { id: 1, device: "Chrome on Windows", location: "New York, US", lastActive: "Now", current: true },
    { id: 2, device: "Safari on iPhone", location: "New York, US", lastActive: "2 hours ago", current: false },
    { id: 3, device: "Firefox on Mac", location: "San Francisco, US", lastActive: "1 day ago", current: false }
  ]);

  // Handlers
  const handleSaveAccount = () => {
    // TODO: Integrate with backend API
    toast({
      title: "Account Updated",
      description: "Your account settings have been saved successfully."
    });
  };

  const handleAddApiKey = () => {
    if (!newApiKey.name || !newApiKey.key) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }
    
    const newKey = {
      id: Date.now(),
      name: newApiKey.name,
      key: newApiKey.key,
      status: "active" as const,
      lastUsed: "Never"
    };
    
    setApiKeys([...apiKeys, newKey]);
    setNewApiKey({ name: "", key: "", service: "" });
    
    toast({
      title: "API Key Added",
      description: "Your API key has been added successfully."
    });
  };

  const handleDeleteApiKey = (id: number) => {
    setApiKeys(apiKeys.filter(key => key.id !== id));
    toast({
      title: "API Key Deleted",
      description: "The API key has been removed."
    });
  };

  const handleExportData = (type: string) => {
    // TODO: Integrate with backend API for data export
    toast({
      title: "Export Started",
      description: `Your ${type} export will be ready for download shortly.`
    });
  };

  const handleLogoutAllSessions = () => {
    // TODO: Integrate with backend API
    toast({
      title: "Sessions Terminated",
      description: "You have been logged out from all devices."
    });
  };

  const handleInviteTeamMember = () => {
    // TODO: Integrate with backend API
    toast({
      title: "Invitation Sent",
      description: "Team member invitation has been sent."
    });
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold gradient-text mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account and application preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 h-auto p-1">
          <TabsTrigger value="account" className="flex items-center gap-2 text-xs">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Account</span>
          </TabsTrigger>
          <TabsTrigger value="apis" className="flex items-center gap-2 text-xs">
            <Key className="h-4 w-4" />
            <span className="hidden sm:inline">APIs</span>
          </TabsTrigger>
          <TabsTrigger value="collaboration" className="flex items-center gap-2 text-xs">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Team</span>
          </TabsTrigger>
          <TabsTrigger value="legal" className="flex items-center gap-2 text-xs">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Legal</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2 text-xs">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Alerts</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2 text-xs">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="flex items-center gap-2 text-xs">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </TabsTrigger>
          <TabsTrigger value="support" className="flex items-center gap-2 text-xs">
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Help</span>
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Profile Information
                </CardTitle>
                <CardDescription>Update your basic account information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={accountData.email}
                    onChange={(e) => setAccountData({...accountData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={accountData.username}
                    onChange={(e) => setAccountData({...accountData, username: e.target.value})}
                  />
                </div>
                <Button onClick={handleSaveAccount} className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Change Password
                </CardTitle>
                <CardDescription>Update your account password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={accountData.currentPassword}
                    onChange={(e) => setAccountData({...accountData, currentPassword: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={accountData.newPassword}
                    onChange={(e) => setAccountData({...accountData, newPassword: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={accountData.confirmPassword}
                    onChange={(e) => setAccountData({...accountData, confirmPassword: e.target.value})}
                  />
                </div>
                <Button variant="outline" className="w-full">
                  Update Password
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5" />
                  Subscription Plan
                </CardTitle>
                <CardDescription>Manage your TrndX subscription</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Free Plan</h3>
                    <p className="text-sm text-muted-foreground">Basic trend analysis features</p>
                  </div>
                  <Badge variant="secondary">Current</Badge>
                </div>
                <Button className="w-full" variant="outline">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Upgrade to Pro
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Pro includes unlimited trends, advanced analytics, and priority support
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* APIs Tab */}
        <TabsContent value="apis">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add New API Key
                </CardTitle>
                <CardDescription>Connect external services to enhance your trend analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="apiService">Service</Label>
                    <Select value={newApiKey.service} onValueChange={(value) => setNewApiKey({...newApiKey, service: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reddit">Reddit API</SelectItem>
                        <SelectItem value="google">Google Trends</SelectItem>
                        <SelectItem value="twitter">Twitter API</SelectItem>
                        <SelectItem value="youtube">YouTube API</SelectItem>
                        <SelectItem value="custom">Custom API</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apiName">Display Name</Label>
                    <Input
                      id="apiName"
                      placeholder="My API Key"
                      value={newApiKey.name}
                      onChange={(e) => setNewApiKey({...newApiKey, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input
                      id="apiKey"
                      type="password"
                      placeholder="Enter your API key"
                      value={newApiKey.key}
                      onChange={(e) => setNewApiKey({...newApiKey, key: e.target.value})}
                    />
                  </div>
                </div>
                <Button onClick={handleAddApiKey}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add API Key
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Connected APIs</CardTitle>
                <CardDescription>Manage your existing API connections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {apiKeys.map((api) => (
                    <div key={api.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{api.name}</h3>
                          <Badge variant={api.status === "active" ? "default" : "secondary"}>
                            {api.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>
                            {showApiKey === api.id ? api.key : api.key.replace(/(.{8}).*(.{4})$/, "$1***$2")}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowApiKey(showApiKey === api.id ? null : api.id)}
                          >
                            {showApiKey === api.id ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(api.key)}>
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">Last used: {api.lastUsed}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteApiKey(api.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Collaboration Tab */}
        <TabsContent value="collaboration">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Collaboration Settings
                </CardTitle>
                <CardDescription>Configure how you collaborate with others</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Default Board Visibility</Label>
                    <p className="text-sm text-muted-foreground">Choose the default visibility for new boards</p>
                  </div>
                  <Select value={collaborationSettings.defaultVisibility} onValueChange={(value) => 
                    setCollaborationSettings({...collaborationSettings, defaultVisibility: value})
                  }>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="public">Public</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Allow Invitations</Label>
                    <p className="text-sm text-muted-foreground">Let others invite you to collaborate</p>
                  </div>
                  <Switch
                    checked={collaborationSettings.allowInvitations}
                    onCheckedChange={(checked) => 
                      setCollaborationSettings({...collaborationSettings, allowInvitations: checked})
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto-accept Team Invites</Label>
                    <p className="text-sm text-muted-foreground">Automatically accept invitations from team members</p>
                  </div>
                  <Switch
                    checked={collaborationSettings.autoAcceptTeamInvites}
                    onCheckedChange={(checked) => 
                      setCollaborationSettings({...collaborationSettings, autoAcceptTeamInvites: checked})
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Team Members
                </CardTitle>
                <CardDescription>Manage your team and collaborators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input placeholder="Enter email address" className="flex-1" />
                  <Select defaultValue="viewer">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={handleInviteTeamMember}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite
                  </Button>
                </div>
                <div className="space-y-2">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{member.name}</h4>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={member.status === "Active" ? "default" : "secondary"}>
                          {member.status}
                        </Badge>
                        <Badge variant="outline">{member.role}</Badge>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Legal Tab */}
        <TabsContent value="legal">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Legal Information
              </CardTitle>
              <CardDescription>Terms of service and privacy policy</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose prose-sm max-w-none">
                <h3>Terms of Service</h3>
                <p className="text-muted-foreground">
                  By using TrndX, you agree to our terms of service. This includes responsible use of our platform,
                  respect for other users' data, and compliance with applicable laws and regulations.
                </p>
                
                <h3>Privacy Policy</h3>
                <p className="text-muted-foreground">
                  We are committed to protecting your privacy. Your trend data, analysis results, and personal information
                  are encrypted and stored securely. We do not share your data with third parties without your explicit consent.
                </p>
                
                <h3>Data Usage</h3>
                <p className="text-muted-foreground">
                  TrndX processes trend data from various public sources. While we strive for accuracy, we recommend
                  validating critical insights through additional research. Historical trend data may be subject to
                  platform-specific limitations and API rate limits.
                </p>
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="legal-acknowledge" className="rounded border-gray-300" />
                  <Label htmlFor="legal-acknowledge" className="text-sm">
                    I acknowledge that I have read and understood the terms and conditions
                  </Label>
                </div>
                <Button className="mt-4" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Download Full Legal Document
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Control how and when you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Delivery Methods</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <div>
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) => setNotifications({...notifications, emailNotifications: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4" />
                      <div>
                        <Label>Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive push notifications in browser</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => setNotifications({...notifications, pushNotifications: checked})}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Notification Types</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Trend Alerts</Label>
                      <p className="text-sm text-muted-foreground">Get notified when trends spike or change significantly</p>
                    </div>
                    <Switch
                      checked={notifications.trendAlerts}
                      onCheckedChange={(checked) => setNotifications({...notifications, trendAlerts: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Collaboration Updates</Label>
                      <p className="text-sm text-muted-foreground">Notifications about board invitations and comments</p>
                    </div>
                    <Switch
                      checked={notifications.collaborationUpdates}
                      onCheckedChange={(checked) => setNotifications({...notifications, collaborationUpdates: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Weekly Reports</Label>
                      <p className="text-sm text-muted-foreground">Summary of your trend analysis activity</p>
                    </div>
                    <Switch
                      checked={notifications.weeklyReports}
                      onCheckedChange={(checked) => setNotifications({...notifications, weeklyReports: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Security Alerts</Label>
                      <p className="text-sm text-muted-foreground">Important security notifications</p>
                    </div>
                    <Switch
                      checked={notifications.securityAlerts}
                      onCheckedChange={(checked) => setNotifications({...notifications, securityAlerts: checked})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Settings
                </CardTitle>
                <CardDescription>Manage your account security preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                  </div>
                  <Switch
                    checked={securitySettings.twoFactorAuth}
                    onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Session Timeout</Label>
                    <p className="text-sm text-muted-foreground">Automatically log out after inactivity</p>
                  </div>
                  <Select value={securitySettings.sessionTimeout} onValueChange={(value) => 
                    setSecuritySettings({...securitySettings, sessionTimeout: value})
                  }>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 hour</SelectItem>
                      <SelectItem value="8">8 hours</SelectItem>
                      <SelectItem value="24">24 hours</SelectItem>
                      <SelectItem value="168">1 week</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Login Alerts</Label>
                    <p className="text-sm text-muted-foreground">Get notified of new login attempts</p>
                  </div>
                  <Switch
                    checked={securitySettings.loginAlerts}
                    onCheckedChange={(checked) => setSecuritySettings({...securitySettings, loginAlerts: checked})}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Sessions</CardTitle>
                <CardDescription>Manage devices where you're currently logged in</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {activeSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{session.device}</h4>
                        {session.current && <Badge variant="default">Current</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{session.location}</p>
                      <p className="text-xs text-muted-foreground">Last active: {session.lastActive}</p>
                    </div>
                    {!session.current && (
                      <Button variant="destructive" size="sm">
                        <LogOut className="h-3 w-3 mr-1" />
                        End Session
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" onClick={handleLogoutAllSessions} className="w-full">
                  <LogOut className="h-4 w-4 mr-2" />
                  Log Out All Sessions
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data Export Tab */}
        <TabsContent value="export">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Your Data
                </CardTitle>
                <CardDescription>Download your data in various formats</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">Trend Data</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Export all your trend analysis data including historical data points and analytics
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleExportData("trend data (CSV)")}>
                        CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleExportData("trend data (JSON)")}>
                        JSON
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">Source Data</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Export your configured data sources and their configurations
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleExportData("source data (CSV)")}>
                        CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleExportData("source data (JSON)")}>
                        JSON
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">Account Data</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Export your account information, settings, and preferences
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleExportData("account data (JSON)")}>
                        JSON
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">Collaboration Data</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Export your trend boards, comments, and collaboration history
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleExportData("collaboration data (JSON)")}>
                        JSON
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-2">Complete Data Archive</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Download everything in a single compressed archive
                  </p>
                  <Button onClick={() => handleExportData("complete archive")}>
                    <Download className="h-4 w-4 mr-2" />
                    Download Complete Archive
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Support Tab */}
        <TabsContent value="support">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Help & Support
                </CardTitle>
                <CardDescription>Get help and connect with our community</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 border rounded-lg">
                    <BookOpen className="h-8 w-8 mb-3 text-primary" />
                    <h3 className="font-semibold mb-2">Documentation</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Comprehensive guides and API documentation
                    </p>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-3 w-3 mr-2" />
                      View Docs
                    </Button>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <MessageCircle className="h-8 w-8 mb-3 text-primary" />
                    <h3 className="font-semibold mb-2">Community Forum</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Connect with other TrndX users and share insights
                    </p>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-3 w-3 mr-2" />
                      Join Forum
                    </Button>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <Mail className="h-8 w-8 mb-3 text-primary" />
                    <h3 className="font-semibold mb-2">Email Support</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get direct help from our support team
                    </p>
                    <Button variant="outline" size="sm">
                      <Mail className="h-3 w-3 mr-2" />
                      Contact Support
                    </Button>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <MessageCircle className="h-8 w-8 mb-3 text-primary" />
                    <h3 className="font-semibold mb-2">Live Chat</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get instant help during business hours
                    </p>
                    <Button variant="outline" size="sm">
                      <MessageCircle className="h-3 w-3 mr-2" />
                      Start Chat
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Send Feedback</CardTitle>
                <CardDescription>Help us improve TrndX with your suggestions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="feedback-type">Feedback Type</Label>
                  <Select defaultValue="suggestion">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bug">Bug Report</SelectItem>
                      <SelectItem value="suggestion">Feature Suggestion</SelectItem>
                      <SelectItem value="improvement">Improvement</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feedback-message">Your Message</Label>
                  <Textarea
                    id="feedback-message"
                    placeholder="Tell us about your experience or suggest improvements..."
                    rows={5}
                  />
                </div>
                <Button>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Send Feedback
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}