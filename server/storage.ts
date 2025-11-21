import { 
  users, trends, trendData, sources, analytics, notifications, activities, tags, trendTags, sourceTags,
  trendBoards, boardTrends, boardInvitations, boardLikes, boardComments, userAPIKeys, aiAnalyses,
  type User, type InsertUser, type Trend, type InsertTrend, 
  type TrendData, type InsertTrendData, type Source, type InsertSource,
  type Tag, type InsertTag, type TrendTag, type InsertTrendTag,
  type SourceTag, type InsertSourceTag,
  type Analytics, type Notification, type InsertNotification,
  type Activity, type InsertActivity,
  type TrendBoard, type InsertTrendBoard, type BoardTrend, type InsertBoardTrend,
  type BoardInvitation, type InsertBoardInvitation, type BoardLike, type InsertBoardLike,
  type BoardComment, type InsertBoardComment,
  type UserAPIKey, type InsertUserAPIKey,
  type AIAnalysis, type InsertAIAnalysis
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Trends
  getTrends(userId: number): Promise<Trend[]>;
  getTrend(id: number): Promise<Trend | undefined>;
  createTrend(trend: InsertTrend): Promise<Trend>;
  updateTrend(id: number, updates: Partial<Trend>): Promise<Trend | undefined>;
  deleteTrend(id: number): Promise<boolean>;
  searchTrends(userId: number, query: string): Promise<Trend[]>;

  // Tags - Global tagging system
  getTags(): Promise<Tag[]>;
  createTag(tag: InsertTag): Promise<Tag>;
  updateTag(id: number, updates: Partial<Tag>): Promise<Tag | undefined>;
  deleteTag(id: number): Promise<boolean>;
  getTagStats(): Promise<{ totalTags: number; totalAssignments: number }>;
  
  // Tag assignments
  getTrendTags(trendId: number): Promise<Tag[]>;
  addTrendTag(trendTag: InsertTrendTag): Promise<TrendTag>;
  removeTrendTag(trendId: number, tagId: number): Promise<boolean>;
  getSourceTags(sourceId: number): Promise<Tag[]>;
  addSourceTag(sourceTag: InsertSourceTag): Promise<SourceTag>;
  removeSourceTag(sourceId: number, tagId: number): Promise<boolean>;

  // Trend Data
  getTrendData(trendId: number, limit?: number): Promise<TrendData[]>;
  addTrendData(data: InsertTrendData): Promise<TrendData>;
  getTrendDataByPeriod(trendId: number, hours: number): Promise<TrendData[]>;

  // Sources
  getSources(userId: number): Promise<Source[]>;
  getSource(id: number): Promise<Source | undefined>;
  createSource(source: InsertSource): Promise<Source>;
  updateSource(id: number, updates: Partial<Source>): Promise<Source | undefined>;
  deleteSource(id: number): Promise<boolean>;

  // Analytics
  getAnalytics(trendId: number): Promise<Analytics[]>;
  saveAnalytics(analytics: Omit<Analytics, 'id' | 'calculatedAt'>): Promise<Analytics>;

  // Notifications
  getNotifications(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<boolean>;

  // Activities
  getActivities(userId: number, limit?: number): Promise<Activity[]>;
  addActivity(activity: InsertActivity): Promise<Activity>;

  // Collaboration Area - Trend Boards
  getTrendBoards(userId?: number, visibility?: string, sortBy?: string, search?: string, limit?: number, offset?: number): Promise<TrendBoard[]>;
  getTrendBoard(id: number): Promise<TrendBoard | undefined>;
  createTrendBoard(board: InsertTrendBoard): Promise<TrendBoard>;
  updateTrendBoard(id: number, updates: Partial<TrendBoard>): Promise<TrendBoard | undefined>;
  deleteTrendBoard(id: number): Promise<boolean>;
  
  // Board Trends
  getBoardTrends(boardId: number): Promise<{ trend: Trend; notes?: string; addedAt: Date }[]>;
  addTrendToBoard(boardTrend: InsertBoardTrend): Promise<BoardTrend>;
  removeTrendFromBoard(boardId: number, trendId: number): Promise<boolean>;
  
  // Board Invitations
  getBoardInvitations(userId: number): Promise<BoardInvitation[]>;
  createBoardInvitation(invitation: InsertBoardInvitation): Promise<BoardInvitation>;
  updateInvitationStatus(id: number, status: string): Promise<BoardInvitation | undefined>;
  getBoardCollaborators(boardId: number): Promise<{ user: User; role: string; status: string }[]>;
  
  // Board Likes
  getBoardLikes(boardId: number): Promise<number>;
  toggleBoardLike(like: InsertBoardLike): Promise<boolean>;
  
  // Board Comments
  getBoardComments(boardId: number): Promise<{ comment: BoardComment; user: User }[]>;
  addBoardComment(comment: InsertBoardComment): Promise<BoardComment>;
  
  // Board Access Control
  canAccessBoard(boardId: number, userId: number): Promise<boolean>;
  canEditBoard(boardId: number, userId: number): Promise<boolean>;

  // Dashboard Analytics
  getTagUsageStats(userId: number): Promise<Array<{ name: string; count: number; color: string }>>;
  getKeywordAnalysis(userId: number): Promise<Array<{ keyword: string; volume: number; sourceType: string }>>;
  getSourceDistribution(userId: number): Promise<Array<{ type: string; count: number; percentage: number }>>;

  // User API Keys Management
  getUserAPIKeys(userId: number): Promise<UserAPIKey[]>;
  getUserAPIKey(id: number): Promise<UserAPIKey | undefined>;
  createUserAPIKey(apiKey: InsertUserAPIKey): Promise<UserAPIKey>;
  updateUserAPIKey(id: number, updates: Partial<UserAPIKey>): Promise<UserAPIKey | undefined>;
  deleteUserAPIKey(id: number): Promise<boolean>;
  toggleUserAPIKey(id: number, enabled: boolean): Promise<boolean>;
  getEnabledUserAPIKeys(userId: number, apiType?: string): Promise<UserAPIKey[]>;
  incrementAPIKeyUsage(id: number): Promise<void>;

  // AI Analysis
  createAIAnalysis(analysis: InsertAIAnalysis): Promise<AIAnalysis>;
  getAIAnalysis(id: number): Promise<AIAnalysis | undefined>;
  getAIAnalysisForTrend(trendId: number): Promise<AIAnalysis | undefined>;
  getUserAIAnalyses(userId: number, limit?: number): Promise<AIAnalysis[]>;
  getTrendAIAnalyses(trendId: number, limit?: number): Promise<AIAnalysis[]>;

  // Usage Tracking
  checkAIUsageLimit(userId: number): Promise<{ allowed: boolean; used: number; limit: number; resetDate: string }>;
  incrementAIUsage(userId: number): Promise<void>;
  getMonthlyUsage(userId: number): Promise<{ period: string; searches: number; aiAnalyses: number }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private trends: Map<number, Trend> = new Map();
  private trendData: Map<number, TrendData> = new Map();
  private sources: Map<number, Source> = new Map();
  private analytics: Map<number, Analytics> = new Map();
  private notifications: Map<number, Notification> = new Map();
  private activities: Map<number, Activity> = new Map();
  private aiAnalyses: Map<number, AIAnalysis> = new Map();
  private currentId: number = 1;

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.resetToken === token);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = {
      id,
      username: insertUser.username,
      email: insertUser.email,
      password: insertUser.password,
      firstName: insertUser.firstName || null,
      lastName: insertUser.lastName || null,
      plan: "FREE",
      onboarded: false,
      updateInterval: 60, // Default 60 minutes
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Trends
  async getTrends(userId: number): Promise<Trend[]> {
    return Array.from(this.trends.values()).filter(trend => trend.userId === userId);
  }

  async getTrend(id: number): Promise<Trend | undefined> {
    return this.trends.get(id);
  }

  async createTrend(insertTrend: InsertTrend): Promise<Trend> {
    const id = this.currentId++;
    const trend: Trend = {
      id,
      name: insertTrend.name,
      createdAt: new Date(),
      status: insertTrend.status || 'active',
      userId: insertTrend.userId || null,
      description: insertTrend.description || null,
      source: insertTrend.source,
      searchTerm: insertTrend.searchTerm,
      category: insertTrend.category || null,
      tags: Array.isArray(insertTrend.tags) ? insertTrend.tags : null,
      sourceData: insertTrend.sourceData || null,
      dateRange: insertTrend.dateRange || null,
      trackingFrequency: insertTrend.trackingFrequency || 'daily',
      isActive: true,
      updatedAt: new Date(),
    };
    this.trends.set(id, trend);
    return trend;
  }

  async updateTrend(id: number, updates: Partial<Trend>): Promise<Trend | undefined> {
    const trend = this.trends.get(id);
    if (!trend) return undefined;
    const updatedTrend = { ...trend, ...updates, updatedAt: new Date() };
    this.trends.set(id, updatedTrend);
    return updatedTrend;
  }

  async deleteTrend(id: number): Promise<boolean> {
    return this.trends.delete(id);
  }

  // Trend Data
  async getTrendData(trendId: number, limit: number = 100): Promise<TrendData[]> {
    return Array.from(this.trendData.values())
      .filter(data => data.trendId === trendId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())
      .slice(0, limit);
  }

  async addTrendData(insertData: InsertTrendData): Promise<TrendData> {
    const id = this.currentId++;
    const data: TrendData = {
      id,
      value: insertData.value,
      source: insertData.source || 'manual',
      trendId: insertData.trendId || null,
      title: insertData.title || '',
      content: insertData.content || null,
      url: insertData.url || null,
      author: insertData.author || null,
      publishedAt: insertData.publishedAt || null,
      mentions: insertData.mentions || null,
      sentiment: insertData.sentiment || null,
      engagement: insertData.engagement || null,
      timestamp: new Date(),
      metadata: insertData.metadata || null,
    };
    this.trendData.set(id, data);
    return data;
  }

  async getTrendDataByPeriod(trendId: number, hours: number): Promise<TrendData[]> {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return Array.from(this.trendData.values())
      .filter(data => data.trendId === trendId && data.timestamp! > cutoff)
      .sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime());
  }

  // Sources
  async getSources(userId: number): Promise<Source[]> {
    return Array.from(this.sources.values()).filter(source => source.userId === userId);
  }

  async getSource(id: number): Promise<Source | undefined> {
    return this.sources.get(id);
  }

  async createSource(insertSource: InsertSource): Promise<Source> {
    const id = this.currentId++;
    const source: Source = {
      id,
      name: insertSource.name,
      createdAt: new Date(),
      type: insertSource.type,
      userId: insertSource.userId || null,
      isActive: true,
      apiUrl: insertSource.apiUrl || null,
      apiKey: insertSource.apiKey || null,
      config: insertSource.config || null,
    };
    this.sources.set(id, source);
    return source;
  }

  async updateSource(id: number, updates: Partial<Source>): Promise<Source | undefined> {
    const source = this.sources.get(id);
    if (!source) return undefined;
    const updatedSource = { ...source, ...updates };
    this.sources.set(id, updatedSource);
    return updatedSource;
  }

  async deleteSource(id: number): Promise<boolean> {
    return this.sources.delete(id);
  }

  // Analytics
  async getAnalytics(trendId: number): Promise<Analytics[]> {
    return Array.from(this.analytics.values()).filter(a => a.trendId === trendId);
  }

  async saveAnalytics(analyticsData: Omit<Analytics, 'id' | 'calculatedAt'>): Promise<Analytics> {
    const id = this.currentId++;
    const analytics: Analytics = {
      ...analyticsData,
      id,
      calculatedAt: new Date(),
    };
    this.analytics.set(id, analytics);
    return analytics;
  }

  // Notifications
  async getNotifications(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = this.currentId++;
    const notification: Notification = {
      id,
      type: insertNotification.type,
      title: insertNotification.title,
      message: insertNotification.message,
      userId: insertNotification.userId || null,
      metadata: insertNotification.metadata || null,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationRead(id: number): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) return false;
    this.notifications.set(id, { ...notification, isRead: true });
    return true;
  }

  // Activities
  async getActivities(userId: number, limit: number = 50): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async addActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentId++;
    const activity: Activity = {
      id,
      type: insertActivity.type,
      description: insertActivity.description,
      userId: insertActivity.userId || null,
      metadata: insertActivity.metadata || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async searchTrends(userId: number, query: string): Promise<Trend[]> {
    return Array.from(this.trends.values())
      .filter(t => t.userId === userId && t.name.toLowerCase().includes(query.toLowerCase()));
  }

  // Tags implementation
  private tags: Map<number, Tag> = new Map();
  private trendTagMap: Map<number, TrendTag> = new Map();
  private sourceTagMap: Map<number, SourceTag> = new Map();
  
  // Collaboration Area storage
  private trendBoards: Map<number, TrendBoard> = new Map();
  private boardTrends: Map<number, BoardTrend> = new Map();
  private boardInvitations: Map<number, BoardInvitation> = new Map();
  private boardLikes: Map<number, BoardLike> = new Map();
  private boardComments: Map<number, BoardComment> = new Map();

  async getTags(): Promise<Tag[]> {
    return Array.from(this.tags.values());
  }

  async createTag(tag: InsertTag): Promise<Tag> {
    const id = this.currentId++;
    const newTag: Tag = {
      id,
      name: tag.name,
      color: tag.color || '#8B5CF6',
      createdAt: new Date(),
    };
    this.tags.set(id, newTag);
    return newTag;
  }

  async updateTag(id: number, updates: Partial<Tag>): Promise<Tag | undefined> {
    const tag = this.tags.get(id);
    if (!tag) return undefined;
    const updated = { ...tag, ...updates };
    this.tags.set(id, updated);
    return updated;
  }

  async deleteTag(id: number): Promise<boolean> {
    return this.tags.delete(id);
  }

  async getTagStats(): Promise<{ totalTags: number; totalAssignments: number }> {
    return {
      totalTags: this.tags.size,
      totalAssignments: this.trendTagMap.size + this.sourceTagMap.size,
    };
  }

  async getTrendTags(trendId: number): Promise<Tag[]> {
    const trendTagIds = Array.from(this.trendTagMap.values())
      .filter(tt => tt.trendId === trendId)
      .map(tt => tt.tagId);
    return Array.from(this.tags.values()).filter(tag => trendTagIds.includes(tag.id));
  }

  async addTrendTag(trendTag: InsertTrendTag): Promise<TrendTag> {
    const id = this.currentId++;
    const newTrendTag: TrendTag = {
      id,
      trendId: trendTag.trendId!,
      tagId: trendTag.tagId!,
    };
    this.trendTagMap.set(id, newTrendTag);
    return newTrendTag;
  }

  async removeTrendTag(trendId: number, tagId: number): Promise<boolean> {
    for (const [id, tt] of Array.from(this.trendTagMap.entries())) {
      if (tt.trendId === trendId && tt.tagId === tagId) {
        this.trendTagMap.delete(id);
        return true;
      }
    }
    return false;
  }

  async getSourceTags(sourceId: number): Promise<Tag[]> {
    const sourceTagIds = Array.from(this.sourceTagMap.values())
      .filter(st => st.sourceId === sourceId)
      .map(st => st.tagId);
    return Array.from(this.tags.values()).filter(tag => sourceTagIds.includes(tag.id));
  }

  async addSourceTag(sourceTag: InsertSourceTag): Promise<SourceTag> {
    const id = this.currentId++;
    const newSourceTag: SourceTag = {
      id,
      sourceId: sourceTag.sourceId!,
      tagId: sourceTag.tagId!,
    };
    this.sourceTagMap.set(id, newSourceTag);
    return newSourceTag;
  }

  async removeSourceTag(sourceId: number, tagId: number): Promise<boolean> {
    for (const [id, st] of Array.from(this.sourceTagMap.entries())) {
      if (st.sourceId === sourceId && st.tagId === tagId) {
        this.sourceTagMap.delete(id);
        return true;
      }
    }
    return false;
  }

  // Initialize default tags
  constructor() {
    this.initializeDefaultTags();
  }

  private async initializeDefaultTags() {
    const defaultTags = [
      { name: 'AI', color: '#8B5CF6' },
      { name: 'Tech', color: '#3B82F6' },
      { name: 'Finance', color: '#10B981' },
      { name: 'Health', color: '#F59E0B' },
      { name: 'Politics', color: '#EF4444' },
      { name: 'Sports', color: '#F97316' },
      { name: 'Entertainment', color: '#EC4899' },
      { name: 'Science', color: '#06B6D4' },
      { name: 'Business', color: '#84CC16' },
      { name: 'Gaming', color: '#8B5CF6' },
    ];

    for (const tag of defaultTags) {
      if (this.tags.size === 0) {
        await this.createTag(tag);
      }
    }
  }

  // Collaboration Area Implementation
  async getTrendBoards(userId?: number, visibility?: string, sortBy?: string, search?: string, limit: number = 20, offset: number = 0): Promise<TrendBoard[]> {
    let boards = Array.from(this.trendBoards.values());
    
    // Filter by visibility
    if (visibility) {
      boards = boards.filter(board => board.visibility === visibility);
    }
    
    // Filter by search term
    if (search) {
      boards = boards.filter(board => 
        board.title.toLowerCase().includes(search.toLowerCase()) ||
        board.description?.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Sort boards
    if (sortBy === 'newest') {
      boards.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
    } else if (sortBy === 'oldest') {
      boards.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
    } else if (sortBy === 'most_liked') {
      boards.sort((a, b) => b.likesCount - a.likesCount);
    }
    
    // Apply pagination
    return boards.slice(offset, offset + limit);
  }

  async getTrendBoard(id: number): Promise<TrendBoard | undefined> {
    return this.trendBoards.get(id);
  }

  async createTrendBoard(board: InsertTrendBoard): Promise<TrendBoard> {
    const id = this.currentId++;
    const newBoard: TrendBoard = {
      id,
      title: board.title,
      description: board.description,
      creatorId: board.creatorId,
      visibility: board.visibility || 'private',
      likesCount: 0,
      teamId: board.teamId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.trendBoards.set(id, newBoard);
    return newBoard;
  }

  async updateTrendBoard(id: number, updates: Partial<TrendBoard>): Promise<TrendBoard | undefined> {
    const board = this.trendBoards.get(id);
    if (!board) return undefined;
    
    const updatedBoard = { ...board, ...updates, updatedAt: new Date() };
    this.trendBoards.set(id, updatedBoard);
    return updatedBoard;
  }

  async deleteTrendBoard(id: number): Promise<boolean> {
    return this.trendBoards.delete(id);
  }

  async getBoardTrends(boardId: number): Promise<{ trend: Trend; notes?: string; addedAt: Date }[]> {
    const boardTrends = Array.from(this.boardTrends.values())
      .filter(bt => bt.boardId === boardId);
    
    return boardTrends.map(bt => {
      const trend = this.trends.get(bt.trendId);
      return {
        trend: trend!,
        notes: bt.notes || undefined,
        addedAt:  bt.addedAt || new Date()
      };
    });
  }

  async addTrendToBoard(boardTrend: InsertBoardTrend): Promise<BoardTrend> {
    const id = this.currentId++;
    const newBoardTrend: BoardTrend = {
      id,
      boardId: boardTrend.boardId,
      trendId: boardTrend.trendId,
      notes: boardTrend.notes,
      addedAt: new Date(),
    };
    this.boardTrends.set(id, newBoardTrend);
    return newBoardTrend;
  }

  async removeTrendFromBoard(boardId: number, trendId: number): Promise<boolean> {
    for (const [id, bt] of Array.from(this.boardTrends.entries())) {
      if (bt.boardId === boardId && bt.trendId === trendId) {
        this.boardTrends.delete(id);
        return true;
      }
    }
    return false;
  }

  async getBoardInvitations(userId: number): Promise<BoardInvitation[]> {
    return Array.from(this.boardInvitations.values())
      .filter(invitation => invitation.userId === userId);
  }

  async createBoardInvitation(invitation: InsertBoardInvitation): Promise<BoardInvitation> {
    const id = this.currentId++;
    const newInvitation: BoardInvitation = {
      id,
      boardId: invitation.boardId,
      userId: invitation.userId,
      role: invitation.role || 'viewer',
      status: 'pending',
      invitedBy: invitation.invitedBy,
      invitedAt: new Date(),
      respondedAt: null,
    };
    this.boardInvitations.set(id, newInvitation);
    return newInvitation;
  }

  async updateInvitationStatus(id: number, status: string): Promise<BoardInvitation | undefined> {
    const invitation = this.boardInvitations.get(id);
    if (!invitation) return undefined;
    
    const updatedInvitation = { ...invitation, status, respondedAt: new Date() };
    this.boardInvitations.set(id, updatedInvitation);
    return updatedInvitation;
  }

  async getBoardCollaborators(boardId: number): Promise<{ user: User; role: string; status: string }[]> {
    const invitations = Array.from(this.boardInvitations.values())
      .filter(inv => inv.boardId === boardId && inv.status === 'accepted');
    
    return invitations.map(inv => {
      const user = this.users.get(inv.userId);
      return {
        user: user!,
        role: inv.role,
        status: inv.status
      };
    });
  }

  async getBoardLikes(boardId: number): Promise<number> {
    return Array.from(this.boardLikes.values())
      .filter(like => like.boardId === boardId).length;
  }

  async toggleBoardLike(like: InsertBoardLike): Promise<boolean> {
    // Check if like already exists
    for (const [id, existingLike] of Array.from(this.boardLikes.entries())) {
      if (existingLike.boardId === like.boardId && existingLike.userId === like.userId) {
        this.boardLikes.delete(id);
        // Update board likes count
        const board = this.trendBoards.get(like.boardId);
        if (board) {
          board.likesCount = Math.max(0, board.likesCount - 1);
          this.trendBoards.set(like.boardId, board);
        }
        return false; // Unliked
      }
    }
    
    // Add new like
    const id = this.currentId++;
    const newLike: BoardLike = {
      id,
      boardId: like.boardId,
      userId: like.userId,
      createdAt: new Date(),
    };
    this.boardLikes.set(id, newLike);
    
    // Update board likes count
    const board = this.trendBoards.get(like.boardId);
    if (board) {
      board.likesCount += 1;
      this.trendBoards.set(like.boardId, board);
    }
    
    return true; // Liked
  }

  async getBoardComments(boardId: number): Promise<{ comment: BoardComment; user: User }[]> {
    const comments = Array.from(this.boardComments.values())
      .filter(comment => comment.boardId === boardId)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
    
    return comments.map(comment => {
      const user = this.users.get(comment.userId);
      return {
        comment,
        user: user!
      };
    });
  }

  async addBoardComment(comment: InsertBoardComment): Promise<BoardComment> {
    const id = this.currentId++;
    const newComment: BoardComment = {
      id,
      boardId: comment.boardId,
      userId: comment.userId,
      content: comment.content,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.boardComments.set(id, newComment);
    return newComment;
  }

  async canAccessBoard(boardId: number, userId: number): Promise<boolean> {
    const board = this.trendBoards.get(boardId);
    if (!board) return false;
    
    // Creator can always access
    if (board.creatorId === userId) return true;
    
    // Public boards can be accessed by anyone
    if (board.visibility === 'public') return true;
    
    // Private boards require invitation
    return Array.from(this.boardInvitations.values()).some(
      inv => inv.boardId === boardId && inv.userId === userId && inv.status === 'accepted'
    );
  }

  async canEditBoard(boardId: number, userId: number): Promise<boolean> {
    const board = this.trendBoards.get(boardId);
    if (!board) return false;
    
    // Creator can always edit
    if (board.creatorId === userId) return true;
    
    // Check if user has editor role
    return Array.from(this.boardInvitations.values()).some(
      inv => inv.boardId === boardId && inv.userId === userId && 
             inv.status === 'accepted' && inv.role === 'editor'
    );
  }

  // AI Analysis
  async createAIAnalysis(insertAnalysis: InsertAIAnalysis): Promise<AIAnalysis> {
    const id = this.currentId++;
    const analysis: AIAnalysis = {
      id,
      userId: insertAnalysis.userId,
      trendId: insertAnalysis.trendId ?? null,
      provider: insertAnalysis.provider,
      insights: insertAnalysis.insights,
      summary: insertAnalysis.summary,
      sentiment: insertAnalysis.sentiment ?? null,
      sentimentScore: insertAnalysis.sentimentScore ?? null,
      predictions: insertAnalysis.predictions ?? null,
      confidence: insertAnalysis.confidence ?? null,
      metadata: insertAnalysis.metadata ?? null,
      createdAt: new Date(),
    };
    this.aiAnalyses.set(id, analysis);
    return analysis;
  }

  async getAIAnalysis(id: number): Promise<AIAnalysis | undefined> {
    return this.aiAnalyses.get(id);
  }

  async getAIAnalysisForTrend(trendId: number): Promise<AIAnalysis | undefined> {
    return Array.from(this.aiAnalyses.values())
      .filter(a => a.trendId === trendId)
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() ?? 0;
        const bTime = b.createdAt?.getTime() ?? 0;
        return bTime - aTime;
      })[0];
  }

  async getUserAIAnalyses(userId: number, limit: number = 10): Promise<AIAnalysis[]> {
    return Array.from(this.aiAnalyses.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() ?? 0;
        const bTime = b.createdAt?.getTime() ?? 0;
        return bTime - aTime;
      })
      .slice(0, limit);
  }

  async getTrendAIAnalyses(trendId: number, limit: number = 5): Promise<AIAnalysis[]> {
    return Array.from(this.aiAnalyses.values())
      .filter(a => a.trendId === trendId)
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() ?? 0;
        const bTime = b.createdAt?.getTime() ?? 0;
        return bTime - aTime;
      })
      .slice(0, limit);
  }
}

import { DatabaseStorage } from './db-storage';

// Using DatabaseStorage for persistent data storage
export const storage = new DatabaseStorage();
