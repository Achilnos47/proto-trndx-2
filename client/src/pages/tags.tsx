import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit2, Trash2, Tag, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import Header from '@/components/layout/header';
import { usePagination } from '@/hooks/use-pagination';
import { Pagination } from '@/components/ui/pagination';

// TrndX brand colors and hardcoded palette for MVP
const TAG_COLORS = [
  '#1a1e3f', // Navy (brand color)
  '#ff6b9d', // Vibrant Pink (brand color)
  '#4ecdc4', // Bright Mint (brand color)
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#10b981', // Green
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#84cc16', // Lime
];

const tagSchema = z.object({
  name: z.string().min(1, 'Tag name is required').max(50, 'Tag name must be 50 characters or less'),
  color: z.string().min(1, 'Color is required'),
});

type TagFormData = z.infer<typeof tagSchema>;

interface Tag {
  id: number;
  name: string;
  color: string;
  createdAt: string;
}

interface TagStats {
  totalTags: number;
  totalAssignments: number;
}

export default function Tags() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isAllTagsExpanded, setIsAllTagsExpanded] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: tags = [], isLoading: tagsLoading } = useQuery({
    queryKey: ['/api/tags'],
    refetchInterval: 30000,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/tags/stats'],
    refetchInterval: 30000,
  });

  const createForm = useForm<TagFormData>({
    resolver: zodResolver(tagSchema),
    defaultValues: {
      name: '',
      color: TAG_COLORS[0],
    },
  });

  const editForm = useForm<TagFormData>({
    resolver: zodResolver(tagSchema),
  });

  const createMutation = useMutation({
    mutationFn: (data: TagFormData) => apiRequest('/api/tags', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tags/stats'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Success",
        description: "Tag created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create tag",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: TagFormData }) => 
      apiRequest(`/api/tags/${id}`, 'PUT', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      setEditingTag(null);
      editForm.reset();
      toast({
        title: "Success",
        description: "Tag updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update tag",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/tags/${id}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tags/stats'] });
      toast({
        title: "Success",
        description: "Tag deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete tag",
        variant: "destructive",
      });
    },
  });

  const onCreateSubmit = (data: TagFormData) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: TagFormData) => {
    if (editingTag) {
      updateMutation.mutate({ id: editingTag.id, data });
    }
  };

  const handleEdit = (tag: Tag) => {
    setEditingTag(tag);
    editForm.reset({
      name: tag.name,
      color: tag.color,
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const getUsageCount = (tagName: string) => {
    // Mock data based on the image - would be calculated from backend in real implementation
    const mockCounts: { [key: string]: number } = {
      'E-commerce': 49,
      'Education': 44,
      'Blockchain': 36,
      'AR/VR': 32,
      'Automotive': 32,
      'Cybersecurity': 27,
      'Demographics': 27,
      'AI': 24,
      'Economy': 10,
      'Consumer Behavior': 8,
    };
    return mockCounts[tagName] || Math.floor(Math.random() * 50);
  };

  // Get sorted tags by usage count
  const sortedTagsByUsage = (tags as Tag[]).sort((a, b) => {
    const aUsage = getUsageCount(a.name);
    const bUsage = getUsageCount(b.name);
    return bUsage - aUsage;
  });

  // Get top 5 most used tags
  const topFiveTags = sortedTagsByUsage.slice(0, 5);

  // Determine which tags to display
  const displayedTags = isAllTagsExpanded ? sortedTagsByUsage : topFiveTags;

  if (tagsLoading || statsLoading) {
    return (
      <div className="p-6">
        <Header title="Tags" subtitle="Manage your global tags for trend organization" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="bg-card border">
              <CardContent className="p-6">
                <div className="w-16 h-8 bg-muted rounded loading-pulse mb-2"></div>
                <div className="w-24 h-4 bg-muted rounded loading-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pt-20 md:pt-6">
      <Header title="Tags" subtitle="Manage your global tags for trend organization" />
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                <Tag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{stats?.totalTags || 0}</h3>
                <p className="text-muted-foreground text-sm">Total Tags</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center">
                <Tag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{stats?.totalAssignments || 0}</h3>
                <p className="text-muted-foreground text-sm">Total Assignments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border">
          <CardContent className="p-6 flex items-center justify-center">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Tag
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-popover border">
                <DialogHeader>
                  <DialogTitle className="text-popover-foreground">Create New Tag</DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                    <FormField
                      control={createForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tag Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Enter tag name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Color</FormLabel>
                          <FormControl>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger>
                                <SelectValue>
                                  <div className="flex items-center space-x-2">
                                    <div 
                                      className="w-4 h-4 rounded-full" 
                                      style={{ backgroundColor: field.value }}
                                    ></div>
                                    <span>{field.value}</span>
                                  </div>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {TAG_COLORS.map((color) => (
                                  <SelectItem key={color} value={color}>
                                    <div className="flex items-center space-x-2">
                                      <div 
                                        className="w-4 h-4 rounded-full" 
                                        style={{ backgroundColor: color }}
                                      ></div>
                                      <span>{color}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createMutation.isPending}>
                        {createMutation.isPending ? 'Creating...' : 'Create Tag'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>

      {/* Tags Grid */}
      <Card className="bg-card border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">
              All Tags {!isAllTagsExpanded && displayedTags.length > 0 && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  (Showing top 5 most used)
                </span>
              )}
            </CardTitle>
            {(tags as Tag[]).length > 5 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAllTagsExpanded(!isAllTagsExpanded)}
                className="text-muted-foreground hover:text-foreground"
              >
                {isAllTagsExpanded ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-1" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-1" />
                    Show All ({(tags as Tag[]).length})
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {(tags as Tag[]).length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No tags found</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                Create Your First Tag
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedTags.map((tag: Tag) => (
                <div
                  key={tag.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-muted/30 hover:bg-accent transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: tag.color }}
                    ></div>
                    <div>
                      <p className="font-medium text-foreground">{tag.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {getUsageCount(tag.name)} uses
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(tag)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-popover border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-popover-foreground">Delete Tag</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">
                            Are you sure you want to delete the tag "{tag.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(tag.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingTag} onOpenChange={() => setEditingTag(null)}>
        <DialogContent className="bg-popover border">
          <DialogHeader>
            <DialogTitle className="text-popover-foreground">Edit Tag</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tag Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter tag name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue>
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-4 h-4 rounded-full" 
                                style={{ backgroundColor: field.value }}
                              ></div>
                              <span>{field.value}</span>
                            </div>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {TAG_COLORS.map((color) => (
                            <SelectItem key={color} value={color}>
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-4 h-4 rounded-full" 
                                  style={{ backgroundColor: color }}
                                ></div>
                                <span>{color}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingTag(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Updating...' : 'Update Tag'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}