import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Search, Filter, Users, Lock, Globe, Heart, MessageSquare, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { apiGet, apiPost } from "@/lib/api";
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

interface CreateBoardForm {
  title: string;
  description: string;
  visibility: string;
}

export default function CollaborationPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateBoardForm>({
    title: "",
    description: "",
    visibility: "private"
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch boards with filters
  const { data: boards = [], isLoading, error } = useQuery({
    queryKey: ["/api/boards", { search: searchQuery, sortBy, visibility: visibilityFilter }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (sortBy) params.append("sortBy", sortBy);
      if (visibilityFilter && visibilityFilter !== "all") params.append("visibility", visibilityFilter);
      return apiGet<any[]>(`/api/boards?${params.toString()}`);
    },
  });

  // Create board mutation
  const createBoardMutation = useMutation({
    mutationFn: (boardData: CreateBoardForm) => apiPost("/api/boards", boardData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
      setIsCreateModalOpen(false);
      setCreateForm({ title: "", description: "", visibility: "private" });
      toast({
        title: "Success",
        description: "Board created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create board",
        variant: "destructive",
      });
    },
  });

  // Like board mutation
  const likeBoardMutation = useMutation({
    mutationFn: (boardId: number) => apiPost(`/api/boards/${boardId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
    },
  });

  const handleCreateBoard = () => {
    if (!createForm.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a board title",
        variant: "destructive",
      });
      return;
    }
    createBoardMutation.mutate(createForm);
  };

  const handleLikeBoard = (boardId: number) => {
    likeBoardMutation.mutate(boardId);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground">Failed to load boards</h3>
          <p className="text-muted-foreground">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pt-20 md:pt-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Collaboration Area</h1>
          <p className="text-muted-foreground">
            Create, share, and collaborate on trend boards with your team
          </p>
        </div>
        
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Board
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Board</DialogTitle>
              <DialogDescription>
                Create a new trend board to organize and share your insights
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={createForm.title}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter board title"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={createForm.description}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your board (optional)"
                  rows={3}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="visibility">Public Board</Label>
                <Switch
                  id="visibility"
                  checked={createForm.visibility === "public"}
                  onCheckedChange={(checked) => 
                    setCreateForm(prev => ({ ...prev, visibility: checked ? "public" : "private" }))
                  }
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateBoard}
                  disabled={createBoardMutation.isPending}
                  className="flex-1 bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
                >
                  {createBoardMutation.isPending ? "Creating..." : "Create"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search boards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-[#d1f4e0]"
          />
        </div>
        
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="most_liked">Most Liked</SelectItem>
          </SelectContent>
        </Select>

        <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Boards" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Boards</SelectItem>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="private">Private</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Boards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded mb-4"></div>
                <div className="flex justify-between items-center">
                  <div className="h-3 bg-muted rounded w-1/4"></div>
                  <div className="h-3 bg-muted rounded w-1/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : boards.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No boards found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery ? "Try adjusting your search criteria" : "Be the first to create a board"}
          </p>
          {!searchQuery && (
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Board
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board: TrendBoard) => (
            <Card 
              key={board.id} 
              className="group hover:shadow-lg transition-all duration-200 bg-card/50 backdrop-blur-sm border-border/50"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-1 group-hover:text-[#ff6b9d] transition-colors">
                      <Link href={`/collaboration/boards/${board.id}`} className="hover:underline">
                        {board.title}
                      </Link>
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {board.visibility === 'public' ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      <span className="capitalize">{board.visibility}</span>
                    </div>
                  </div>
                  <Badge variant={board.visibility === 'public' ? 'default' : 'secondary'}>
                    {board.visibility === 'public' ? 'Public' : 'Private'}
                  </Badge>
                </div>
                {board.description && (
                  <CardDescription className="line-clamp-2">
                    {board.description}
                  </CardDescription>
                )}
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>Creator ID: {board.creatorId}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{format(new Date(board.createdAt), 'MMM dd')}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLikeBoard(board.id)}
                    className="text-muted-foreground hover:text-[#ff6b9d] hover:bg-[#ff6b9d]/10"
                  >
                    <Heart className="h-4 w-4 mr-1" />
                    {board.likesCount}
                  </Button>
                  
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/collaboration/boards/${board.id}`}>
                        <MessageSquare className="h-4 w-4 mr-1" />
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}