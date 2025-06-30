import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, Upload, Edit, Trash2, MoreHorizontal, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { apiGet, apiPost, apiPatch, apiDelete } from "@/lib/api";
import { format } from "date-fns";
import Header from "@/components/layout/header";

// Source type definitions
const SOURCE_TYPES = [
  "Google Keywords",
  "Social Media", 
  "Reddit",
  "Websites",
  "News",
  "Reports",
  "Statistics",
  "Google Trends",
  "Newsletters",
  "Podcasts",
  "Other"
];

interface Source {
  id: number;
  userId: number;
  name: string;
  type: string;
  description?: string;
  notes?: string;
  dateRangeStart?: string;
  dateRangeEnd?: string;
  dateEntered: string;
  details?: Record<string, any>;
  tags?: Array<{ id: number; name: string; color: string }>;
  isActive: boolean;
  createdAt: string;
}

interface SourceFormData {
  name: string;
  type: string;
  description: string;
  notes: string;
  dateRangeStart: string | null;
  dateRangeEnd: string | null;
  details: Record<string, any>;
  tagIds: number[];
}

interface Tag {
  id: number;
  name: string;
  color: string;
}

// Type-specific field configurations
const getTypeSpecificFields = (type: string) => {
  switch (type) {
    case "Google Keywords":
      return [
        { key: "searchVolume", label: "Search Volume", type: "number", default: 0 },
        { key: "relatedKeywords", label: "Related Keywords", type: "text", default: "" }
      ];
    case "Social Media":
      return [
        { key: "platform", label: "Platform", type: "text", default: "" },
        { key: "likes", label: "Likes", type: "number", default: 0 },
        { key: "shares", label: "Shares", type: "number", default: 0 }
      ];
    case "Reddit":
      return [
        { key: "commentCount", label: "Comment Count", type: "number", default: 0 },
        { key: "upvotes", label: "Upvotes", type: "number", default: 0 }
      ];
    case "Websites":
      return [
        { key: "pageViews", label: "Page Views", type: "number", default: 0 },
        { key: "domainAuthority", label: "Domain Authority", type: "number", default: 0 }
      ];
    case "News":
      return [
        { key: "publisher", label: "Publisher", type: "text", default: "" },
        { key: "publicationDate", label: "Publication Date", type: "date", default: "" }
      ];
    case "Reports":
      return [
        { key: "author", label: "Author", type: "text", default: "" },
        { key: "pageCount", label: "Page Count", type: "number", default: 0 }
      ];
    case "Statistics":
      return [
        { key: "sampleSize", label: "Sample Size", type: "number", default: 0 },
        { key: "confidenceLevel", label: "Confidence Level", type: "text", default: "" }
      ];
    case "Google Trends":
      return [
        { key: "interestScore", label: "Interest Score", type: "number", default: 0 },
        { key: "region", label: "Region", type: "text", default: "" }
      ];
    case "Newsletters":
      return [
        { key: "subscriberCount", label: "Subscriber Count", type: "number", default: 0 },
        { key: "issueDate", label: "Issue Date", type: "date", default: "" }
      ];
    case "Podcasts":
      return [
        { key: "episodeTitle", label: "Episode Title", type: "text", default: "" },
        { key: "listenerCount", label: "Listener Count", type: "number", default: 0 }
      ];
    case "Other":
      return [
        { key: "customMetricName", label: "Custom Metric Name", type: "text", default: "" },
        { key: "customMetricValue", label: "Custom Metric Value", type: "text", default: "" }
      ];
    default:
      return [];
  }
};

export default function SourcesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("dateEntered");
  const [sortOrder, setSortOrder] = useState("desc");
  const [typeFilter, setTypeFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [selectedSources, setSelectedSources] = useState<number[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<Source | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [formData, setFormData] = useState<SourceFormData>({
    name: "",
    type: "",
    description: "",
    notes: "",
    dateRangeStart: "",
    dateRangeEnd: "",
    details: {},
    tagIds: []
  });

  // Fetch sources with localStorage integration (prioritizing local data for manual entry)
  const { data: sourcesData, isLoading } = useQuery({
    queryKey: ["/api/sources", { 
      search: searchQuery, 
      sortBy, 
      sortOrder, 
      type: typeFilter, 
      tag: tagFilter, 
      page: currentPage, 
      limit: pageSize 
    }],
    queryFn: async () => {
      // Check localStorage first for manual sources
      const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
      console.log('Found localStorage sources:', localSources.length);
      
      // If we have local sources, use them directly (they're manual entries)
      if (localSources.length > 0) {
        let filteredSources = localSources;
        
        if (searchQuery) {
          filteredSources = filteredSources.filter((source: any) => 
            source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            source.description?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        
        if (typeFilter !== "all") {
          filteredSources = filteredSources.filter((source: any) => source.type === typeFilter);
        }
        
        // Apply sorting
        filteredSources.sort((a: any, b: any) => {
          const aVal = a[sortBy] || '';
          const bVal = b[sortBy] || '';
          return sortOrder === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
        });
        
        // Apply pagination
        const start = (currentPage - 1) * pageSize;
        const paginatedSources = filteredSources.slice(start, start + pageSize);
        
        return {
          sources: paginatedSources,
          total: filteredSources.length
        };
      }
      
      // Try API as fallback
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.append("search", searchQuery);
        params.append("sortBy", sortBy);
        params.append("sortOrder", sortOrder);
        if (typeFilter !== "all") params.append("type", typeFilter);
        if (tagFilter !== "all") params.append("tag", tagFilter);
        params.append("page", currentPage.toString());
        params.append("limit", pageSize.toString());
        return await apiGet<{ sources: Source[]; total: number }>(`/api/sources?${params.toString()}`);
      } catch (error) {
        console.warn('API failed, no sources available:', error);
        return { sources: [], total: 0 };
      }
    },
  });

  // Fetch available tags
  const { data: tags = [] } = useQuery({
    queryKey: ["/api/tags"],
    queryFn: () => apiGet<Tag[]>("/api/tags")
  });

  // Create source mutation with localStorage fallback
  const createSourceMutation = useMutation({
    mutationFn: async (sourceData: SourceFormData) => {
      console.log('Creating source with data:', sourceData);
      try {
        return await apiPost("/api/sources", sourceData);
      } catch (error) {
        console.warn('API failed, using localStorage fallback:', error);
        
        // Fallback to localStorage for manual source tracking
        const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
        const newSource = {
          id: Date.now(), // Simple ID generation for local storage
          ...sourceData,
          dateEntered: new Date().toISOString(),
          isActive: true,
          createdAt: new Date().toISOString(),
          userId: 1 // Placeholder for local storage
        };
        
        localSources.push(newSource);
        localStorage.setItem('trndx-sources', JSON.stringify(localSources));
        
        return newSource;
      }
    },
    onSuccess: () => {
      // Force refetch of sources data
      queryClient.invalidateQueries({ queryKey: ["/api/sources"] });
      queryClient.refetchQueries({ queryKey: ["/api/sources"] });
      setIsFormOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Source created successfully",
      });
    },
    onError: (error: any) => {
      console.error('Source creation error:', error);
      
      // Parse error message for better user feedback
      let errorMessage = "Failed to create source";
      if (error.message) {
        if (error.message.includes("Invalid input")) {
          errorMessage = "Please check your input data - some fields may be invalid";
        } else if (error.message.includes("400")) {
          errorMessage = "Invalid data provided. Please verify all required fields are filled correctly.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error Creating Source",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Update source mutation with localStorage integration
  const updateSourceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: SourceFormData }) => {
      try {
        // Try API first
        return await apiPatch(`/api/sources/${id}`, data);
      } catch (error) {
        console.warn('API update failed, updating localStorage:', error);
        
        // Fallback: Update in localStorage
        const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
        const sourceIndex = localSources.findIndex((s: any) => s.id === id);
        
        if (sourceIndex !== -1) {
          // Update the existing source
          localSources[sourceIndex] = {
            ...localSources[sourceIndex],
            ...data,
            updatedAt: new Date().toISOString()
          };
          localStorage.setItem('trndx-sources', JSON.stringify(localSources));
          return { success: true };
        } else {
          throw new Error('Source not found in local storage');
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sources"] });
      setIsFormOpen(false);
      setEditingSource(null);
      resetForm();
      toast({
        title: "Success",
        description: "Source updated successfully",
      });
    },
    onError: (error: any) => {
      console.error('Update source error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update source",
        variant: "destructive",
      });
    },
  });

  // Delete source mutation
  const deleteSourceMutation = useMutation({
    mutationFn: (id: number) => apiDelete(`/api/sources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sources"] });
      toast({
        title: "Success",
        description: "Source deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete source",
        variant: "destructive",
      });
    },
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: number[]) => apiPost("/api/sources/bulk-delete", { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sources"] });
      setSelectedSources([]);
      toast({
        title: "Success",
        description: `${selectedSources.length} sources deleted successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete sources",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      type: "",
      description: "",
      notes: "",
      dateRangeStart: "",
      dateRangeEnd: "",
      details: {},
      tagIds: []
    });
  };

  const openCreateModal = () => {
    resetForm();
    setEditingSource(null);
    setIsFormOpen(true);
  };

  const openEditModal = (source: Source) => {
    setFormData({
      name: source.name,
      type: source.type,
      description: source.description || "",
      notes: source.notes || "",
      dateRangeStart: source.dateRangeStart ? format(new Date(source.dateRangeStart), "yyyy-MM-dd") : "",
      dateRangeEnd: source.dateRangeEnd ? format(new Date(source.dateRangeEnd), "yyyy-MM-dd") : "",
      details: source.details || {},
      tagIds: source.tags?.map(tag => tag.id) || []
    });
    setEditingSource(source);
    setIsFormOpen(true);
  };

  const handleSubmit = () => {
    // Comprehensive validation
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Source name is required",
        variant: "destructive",
      });
      return;
    }

    if (!formData.type.trim()) {
      toast({
        title: "Validation Error", 
        description: "Source type is required",
        variant: "destructive",
      });
      return;
    }

    // Prepare clean submit data
    const submitData = {
      name: formData.name.trim(),
      type: formData.type,
      description: formData.description.trim(),
      notes: formData.notes.trim(),
      dateRangeStart: formData.dateRangeStart && formData.dateRangeStart.trim() ? formData.dateRangeStart : null,
      dateRangeEnd: formData.dateRangeEnd && formData.dateRangeEnd.trim() ? formData.dateRangeEnd : null,
      details: formData.details || {},
      tagIds: formData.tagIds || []
    };

    console.log('Submitting source data:', submitData);

    if (editingSource) {
      updateSourceMutation.mutate({ id: editingSource.id, data: submitData });
    } else {
      createSourceMutation.mutate(submitData);
    }
  };



  const handleBulkDelete = () => {
    if (selectedSources.length === 0) return;
    bulkDeleteMutation.mutate(selectedSources);
  };

  const toggleSourceSelection = (sourceId: number) => {
    setSelectedSources(prev =>
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  const toggleSelectAll = () => {
    if (!sourcesData?.sources) return;
    
    if (selectedSources.length === sourcesData.sources.length) {
      setSelectedSources([]);
    } else {
      setSelectedSources(sourcesData.sources.map(source => source.id));
    }
  };

  const getTypeSpecificSummary = (source: Source) => {
    if (!source.details) return "";
    
    switch (source.type) {
      case "Reddit":
        return `${source.details.upvotes || 0} upvotes, ${source.details.commentCount || 0} comments`;
      case "Google Keywords":
        return `${source.details.searchVolume || 0} search volume`;
      case "Social Media":
        return `${source.details.likes || 0} likes, ${source.details.shares || 0} shares`;
      default:
        return "";
    }
  };

  const sources = sourcesData?.sources || [];
  const totalSources = sourcesData?.total || 0;
  const totalPages = Math.ceil(totalSources / pageSize);

  // Debug: Check localStorage sources
  const localSources = JSON.parse(localStorage.getItem('trndx-sources') || '[]');
  console.log('Current localStorage sources count:', localSources.length);
  console.log('Sources data received:', sourcesData);

  return (
    <div className="min-h-screen">
      <Header title="Sources" />
      <div className="container mx-auto px-4 py-8 pt-20 md:pt-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Sources</h1>
          <p className="text-muted-foreground mb-6">
            Manage your trend data sources and track information across multiple platforms
          </p>
          
          <div className="flex gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" disabled className="text-muted-foreground">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Sources
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Coming Soon - CSV/PDF Import</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <Button onClick={openCreateModal} className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add Source
            </Button>
          </div>
        </div>

        {/* Analytics Summary Card */}
        <Card className="glass-card border-white/20 mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{totalSources}</div>
                <div className="text-sm text-muted-foreground">Total Sources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">
                  {sources.filter(s => s.type === "Reddit").length}
                </div>
                <div className="text-sm text-muted-foreground">Reddit Sources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">
                  {sources.filter(s => s.type === "Google Keywords").length}
                </div>
                <div className="text-sm text-muted-foreground">Keyword Sources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">
                  {sources.filter(s => s.isActive).length}
                </div>
                <div className="text-sm text-muted-foreground">Active Sources</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Controls */}
        <div className="space-y-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {SOURCE_TYPES.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={tagFilter} onValueChange={setTagFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Filter by tag" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tags</SelectItem>
                {tags.map(tag => (
                  <SelectItem key={tag.id} value={tag.id.toString()}>{tag.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
              const [field, order] = value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dateEntered-desc">Newest First</SelectItem>
                <SelectItem value="dateEntered-asc">Oldest First</SelectItem>
                <SelectItem value="name-asc">Name A-Z</SelectItem>
                <SelectItem value="name-desc">Name Z-A</SelectItem>
                <SelectItem value="type-asc">Type A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedSources.length > 0 && (
          <div className="flex items-center gap-4 mb-4 p-4 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">
              {selectedSources.length} sources selected
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={bulkDeleteMutation.isPending}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Selected
            </Button>
          </div>
        )}

        {/* Sources Table */}
        <Card className="glass-card border-white/20">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">
                Loading sources...
              </div>
            ) : sources.length === 0 ? (
              <div className="p-8 text-center">
                <h3 className="text-lg font-semibold text-foreground mb-2">No sources found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || typeFilter !== "all" || tagFilter !== "all"
                    ? "Try adjusting your filters"
                    : "Get started by adding your first source"
                  }
                </p>
                {!searchQuery && typeFilter === "all" && tagFilter === "all" && (
                  <Button onClick={openCreateModal} className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Source
                  </Button>
                )}
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedSources.length === sources.length}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Tags</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead>Date Added</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sources.map((source) => (
                      <TableRow key={source.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedSources.includes(source.id)}
                            onCheckedChange={() => toggleSourceSelection(source.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-foreground">{source.name}</div>
                            {source.description && (
                              <div className="text-sm text-muted-foreground">{source.description}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{source.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {source.tags?.slice(0, 3).map(tag => (
                              <Badge key={tag.id} style={{ backgroundColor: tag.color + '20', color: tag.color }}>
                                {tag.name}
                              </Badge>
                            ))}
                            {source.tags && source.tags.length > 3 && (
                              <Badge variant="outline">+{source.tags.length - 3}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {getTypeSpecificSummary(source)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(source.dateEntered), "MMM d, yyyy")}
                          </div>
                        </TableCell>
                        <TableCell>
                          {source.isActive ? (
                            <div className="flex items-center text-green-600">
                              <Eye className="h-4 w-4 mr-1" />
                              Active
                            </div>
                          ) : (
                            <div className="flex items-center text-muted-foreground">
                              <EyeOff className="h-4 w-4 mr-1" />
                              Inactive
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => openEditModal(source)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => deleteSourceMutation.mutate(source.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between p-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalSources)} of {totalSources} sources
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Modal */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="source-dialog-description">
            <DialogHeader>
              <DialogTitle>
                {editingSource ? "Edit Source" : "Create New Source"}
              </DialogTitle>
              <DialogDescription id="source-dialog-description">
                {editingSource ? "Update source information and tracking details" : "Add a new trend data source for manual tracking"}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="font-medium">Basic Information</h3>
                
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter source name"
                  />
                </div>

                <div>
                  <Label htmlFor="type">Source Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      type: value,
                      details: {} // Reset details when type changes
                    }));
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source type" />
                    </SelectTrigger>
                    <SelectContent>
                      {SOURCE_TYPES.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the source"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional observations or notes"
                    rows={3}
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="space-y-4">
                <h3 className="font-medium">Date Range</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dateRangeStart">Start Date</Label>
                    <Input
                      id="dateRangeStart"
                      type="date"
                      value={formData.dateRangeStart || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, dateRangeStart: e.target.value || null }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="dateRangeEnd">End Date</Label>
                    <Input
                      id="dateRangeEnd"
                      type="date"
                      value={formData.dateRangeEnd || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, dateRangeEnd: e.target.value || null }))}
                    />
                  </div>
                </div>
              </div>

              {/* Type-Specific Fields */}
              {formData.type && (
                <div className="space-y-4">
                  <h3 className="font-medium">{formData.type} Specific Data</h3>
                  
                  {getTypeSpecificFields(formData.type).map(field => (
                    <div key={field.key}>
                      <Label htmlFor={field.key}>{field.label}</Label>
                      <Input
                        id={field.key}
                        type={field.type}
                        value={formData.details[field.key] || field.default}
                        onChange={(e) => {
                          const value = field.type === "number" ? Number(e.target.value) : e.target.value;
                          setFormData(prev => ({
                            ...prev,
                            details: { ...prev.details, [field.key]: value }
                          }));
                        }}
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Tags */}
              <div className="space-y-4">
                <h3 className="font-medium">Tags</h3>
                <div className="grid grid-cols-2 gap-2">
                  {tags.map(tag => (
                    <div key={tag.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag.id}`}
                        checked={formData.tagIds.includes(tag.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData(prev => ({ 
                              ...prev, 
                              tagIds: [...prev.tagIds, tag.id] 
                            }));
                          } else {
                            setFormData(prev => ({ 
                              ...prev, 
                              tagIds: prev.tagIds.filter(id => id !== tag.id) 
                            }));
                          }
                        }}
                      />
                      <Label 
                        htmlFor={`tag-${tag.id}`}
                        className="text-sm font-normal cursor-pointer"
                        style={{ color: tag.color }}
                      >
                        {tag.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={createSourceMutation.isPending || updateSourceMutation.isPending}
                  className="bg-[#ff6b9d] hover:bg-[#ff6b9d]/90"
                >
                  {editingSource ? "Update Source" : "Create Source"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}