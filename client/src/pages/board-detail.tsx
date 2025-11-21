import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Heart, MessageSquare, Users, Edit3, Trash2, Eye, EyeOff, Share, Settings } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import PresenceIndicator from "@/components/collaboration/presence-indicator";
import RealTimeActivity from "@/components/collaboration/real-time-activity";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { apiGet, apiPost, apiPatch, apiDelete } from "@/lib/api";
import { format } from "date-fns";

interface TrendBoard {
  id: number;
  title: string;
  description?: string;
  creatorId: number;
  visibility: string;
  likesCount: number;
  teamId?: number;
  createdAt: string;
  updatedAt: string;
}

interface BoardTrend {
  trend: {
    id: number;
    name: string;
    searchTerm: string;
    category: string;
    description?: string;
    source: string;
    isActive: boolean;
    createdAt: string;
  };
  notes?: string;
  addedAt: string;
}

interface BoardComment {
  comment: {
    id: number;
    boardId: number;
    userId: number;
    content: string;
    createdAt: string;
    updatedAt: string;
  };
  user: {
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
  };
}

export default function BoardDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [isAddTrendModalOpen, setIsAddTrendModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [selectedTrendId, setSelectedTrendId] = useState("");
  const [trendNotes, setTrendNotes] = useState("");
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [realtimeActivities, setRealtimeActivities] = useState<any[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const boardId = parseInt(id || "0");

  // Real-time collaboration with WebSocket (optional - page works without it)
  const websocket = useWebSocket({
    boardId: boardId || undefined,
    onPresenceUpdate: (data) => {
      toast({
        title: `${data.username} ${data.action === 'joined' ? 'joined' : 'left'} the board`,
        duration: 3000,
      });
      
      // Add to activity feed
      setRealtimeActivities(prev => [...prev, {
        id: `presence-${Date.now()}`,
        type: 'presence_update',
        user: { id: data.userId, username: data.username },
        data,
        timestamp: new Date().toISOString()
      }]);
    },
    onCommentAdded: (data) => {
      toast({
        title: `${data.user.username} added a comment`,
        duration: 3000,
      });
      
      // Refresh comments
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "comments"] });
      
      // Add to activity feed
      setRealtimeActivities(prev => [...prev, {
        id: `comment-${Date.now()}`,
        type: 'comment_added',
        user: data.user,
        data,
        timestamp: new Date().toISOString()
      }]);
    },
    onTrendAdded: (data) => {
      toast({
        title: `${data.addedBy.username} added a trend`,
        description: data.trend?.name,
        duration: 3000,
      });
      
      // Refresh board trends
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "trends"] });
      
      // Add to activity feed
      setRealtimeActivities(prev => [...prev, {
        id: `trend-add-${Date.now()}`,
        type: 'trend_added',
        user: data.addedBy,
        data,
        timestamp: new Date().toISOString()
      }]);
    },
    onTrendRemoved: (data) => {
      toast({
        title: `${data.removedBy.username} removed a trend`,
        duration: 3000,
      });
      
      // Refresh board trends
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "trends"] });
      
      // Add to activity feed
      setRealtimeActivities(prev => [...prev, {
        id: `trend-remove-${Date.now()}`,
        type: 'trend_removed',
        user: data.removedBy,
        data,
        timestamp: new Date().toISOString()
      }]);
    },
    onLikeToggled: (data) => {
      toast({
        title: `${data.username} ${data.liked ? 'liked' : 'unliked'} the board`,
        duration: 3000,
      });
      
      // Refresh board data
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId] });
      
      // Add to activity feed
      setRealtimeActivities(prev => [...prev, {
        id: `like-${Date.now()}`,
        type: 'like_toggled',
        user: { id: data.userId, username: data.username },
        data,
        timestamp: new Date().toISOString()
      }]);
    }
  });

  // Fetch board details
  const { data: board, isLoading: boardLoading, error: boardError } = useQuery({
    queryKey: ["/api/boards", boardId],
    queryFn: () => apiGet<TrendBoard>(`/api/boards/${boardId}`),
    enabled: !!boardId,
  });

  // Fetch board trends
  const { data: boardTrends = [], isLoading: trendsLoading } = useQuery({
    queryKey: ["/api/boards", boardId, "trends"],
    queryFn: () => apiGet<any[]>(`/api/boards/${boardId}/trends`),
    enabled: !!boardId,
  });

  // Fetch user's trends for adding
  const { data: userTrends = [] } = useQuery({
    queryKey: ["/api/trends"],
    queryFn: () => apiGet<any[]>("/api/trends"),
  });

  // Fetch board comments
  const { data: comments = [] } = useQuery({
    queryKey: ["/api/boards", boardId, "comments"],
    queryFn: () => apiGet<any[]>(`/api/boards/${boardId}/comments`),
    enabled: !!boardId,
  });

  // Fetch collaborators
  const { data: collaborators = [] } = useQuery({
    queryKey: ["/api/boards", boardId, "collaborators"],
    queryFn: () => apiGet<any[]>(`/api/boards/${boardId}/collaborators`),
    enabled: !!boardId,
  });

  // Like board mutation
  const likeBoardMutation = useMutation({
    mutationFn: () => apiPost(`/api/boards/${boardId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId] });
    },
  });

  // Add trend to board mutation
  const addTrendMutation = useMutation({
    mutationFn: ({ trendId, notes }: { trendId: number; notes?: string }) =>
      apiPost(`/api/boards/${boardId}/trends`, { trendId, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "trends"] });
      setIsAddTrendModalOpen(false);
      setSelectedTrendId("");
      setTrendNotes("");
      toast({
        title: "Success",
        description: "Trend added to board successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add trend to board",
        variant: "destructive",
      });
    },
  });

  // Remove trend from board mutation
  const removeTrendMutation = useMutation({
    mutationFn: (trendId: number) =>
      apiDelete(`/api/boards/${boardId}/trends/${trendId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "trends"] });
      toast({
        title: "Success",
        description: "Trend removed from board",
      });
    },
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: (content: string) =>
      apiPost(`/api/boards/${boardId}/comments`, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "comments"] });
      setNewComment("");
      toast({
        title: "Success",
        description: "Comment added successfully!",
      });
    },
  });

  const handleAddTrend = () => {
    if (!selectedTrendId) {
      toast({
        title: "Error",
        description: "Please select a trend to add",
        variant: "destructive",
      });
      return;
    }
    addTrendMutation.mutate({
      trendId: parseInt(selectedTrendId),
      notes: trendNotes.trim() || undefined,
    });
  };

  const handleRemoveTrend = (trendId: number) => {
    removeTrendMutation.mutate(trendId);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) {
      toast({
        title: "Error",
        description: "Please enter a comment",
        variant: "destructive",
      });
      return;
    }
    addCommentMutation.mutate(newComment.trim());
  };

  if (boardError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground">Board not found</h3>
          <p className="text-muted-foreground mb-4">This board may be private or doesn't exist</p>
          <Button onClick={() => setLocation("/collaboration")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Collaboration
          </Button>
        </div>
      </div>
    );
  }

  if (boardLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-4 bg-muted rounded w-2/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-40 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setLocation("/collaboration")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Board Info */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">{board?.title}</h1>
            <Badge variant={board?.visibility === 'public' ? 'default' : 'secondary'}>
              {board?.visibility === 'public' ? (
                <>
                  <Eye className="h-3 w-3 mr-1" />
                  Public
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3 mr-1" />
                  Private
                </>
              )}
            </Badge>
          </div>
          {board?.description && (
            <p className="text-muted-foreground mb-4">{board.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
            <span>Created {format(new Date(board?.createdAt || ''), 'PPP')}</span>
            <span>•</span>
            <span>{collaborators.length + 1} collaborator{collaborators.length !== 0 ? 's' : ''}</span>
          </div>
          
          {/* Real-time Presence Indicator */}
          <PresenceIndicator onlineUsers={websocket?.onlineUsers || []} className="mb-2" />
          
          {/* WebSocket Connection Status */}
          {websocket?.isConnected && (
            <div className="flex items-center gap-2 text-xs text-green-600">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span>Real-time collaboration active</span>
            </div>
          )}
          {websocket?.connectionError && (
            <div className="flex items-center gap-2 text-xs text-amber-600 mt-2">
              <div className="h-2 w-2 rounded-full bg-amber-500" />
              <span>{websocket.connectionError}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => likeBoardMutation.mutate()}
            className="text-muted-foreground hover:text-[#ff6b9d]"
          >
            <Heart className="h-4 w-4 mr-2" />
            {board?.likesCount || 0}
          </Button>
          <Button variant="outline">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Trends */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="trends" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="trends">Trends ({boardTrends.length})</TabsTrigger>
              <TabsTrigger value="comments">Comments ({comments.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="trends" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Board Trends</h3>
                <Dialog open={isAddTrendModalOpen} onOpenChange={setIsAddTrendModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Trend
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Trend to Board</DialogTitle>
                      <DialogDescription>
                        Select a trend from your collection to add to this board
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="trend-select">Select Trend</Label>
                        <Select value={selectedTrendId} onValueChange={setSelectedTrendId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a trend" />
                          </SelectTrigger>
                          <SelectContent>
                            {userTrends.map((trend: any) => (
                              <SelectItem key={trend.id} value={trend.id.toString()}>
                                {trend.name} ({trend.source})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          value={trendNotes}
                          onChange={(e) => setTrendNotes(e.target.value)}
                          placeholder="Add notes about this trend for the board"
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setIsAddTrendModalOpen(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleAddTrend}
                          disabled={addTrendMutation.isPending}
                          className="flex-1 bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
                        >
                          {addTrendMutation.isPending ? "Adding..." : "Add Trend"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {trendsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : boardTrends.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No trends added to this board yet</p>
                  <Button
                    onClick={() => setIsAddTrendModalOpen(true)}
                    className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Trend
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {boardTrends.map((item: BoardTrend) => (
                    <Card key={item.trend.id} className="bg-card/50 backdrop-blur-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">{item.trend.name}</CardTitle>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline" className="text-xs">
                                {item.trend.source}
                              </Badge>
                              <span>•</span>
                              <span>{item.trend.category}</span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveTrend(item.trend.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      {(item.trend.description || item.notes) && (
                        <CardContent className="pt-0">
                          {item.trend.description && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {item.trend.description}
                            </p>
                          )}
                          {item.notes && (
                            <div className="bg-muted/50 rounded-md p-3">
                              <p className="text-sm">
                                <strong>Board Notes:</strong> {item.notes}
                              </p>
                            </div>
                          )}
                          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                            <span>Added {format(new Date(item.addedAt), 'PPp')}</span>
                            <Badge variant={item.trend.isActive ? 'default' : 'secondary'}>
                              {item.trend.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="comments" className="space-y-4">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>You</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      rows={3}
                    />
                    <Button
                      onClick={handleAddComment}
                      disabled={addCommentMutation.isPending || !newComment.trim()}
                      size="sm"
                      className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
                    >
                      {addCommentMutation.isPending ? "Adding..." : "Add Comment"}
                    </Button>
                  </div>
                </div>

                {comments.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No comments yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.map((item: BoardComment) => (
                      <div key={item.comment.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {item.user.firstName?.[0] || item.user.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-muted/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">
                                {item.user.firstName && item.user.lastName
                                  ? `${item.user.firstName} ${item.user.lastName}`
                                  : item.user.username}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(item.comment.createdAt), 'PPp')}
                              </span>
                            </div>
                            <p className="text-sm">{item.comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Collaborators */}
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Collaborators</CardTitle>
                <Button variant="ghost" size="sm">
                  <Users className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>C</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">Creator</p>
                    <p className="text-xs text-muted-foreground">Owner</p>
                  </div>
                </div>
                {collaborators.map((collab: any) => (
                  <div key={collab.user.id} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {collab.user.firstName?.[0] || collab.user.username[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">
                        {collab.user.firstName && collab.user.lastName
                          ? `${collab.user.firstName} ${collab.user.lastName}`
                          : collab.user.username}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">{collab.role}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              {board?.visibility === 'private' && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-4"
                  onClick={() => setIsInviteModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Invite
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Board Stats */}
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Board Stats</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trends:</span>
                  <span>{boardTrends.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Comments:</span>
                  <span>{comments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Likes:</span>
                  <span>{board?.likesCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Collaborators:</span>
                  <span>{collaborators.length + 1}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Real-time Activity Feed */}
          <RealTimeActivity 
            activities={realtimeActivities}
            maxItems={8}
            className="mt-6"
          />
        </div>
      </div>
    </div>
  );
}