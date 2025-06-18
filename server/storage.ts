import { 
  users, trends, trendData, sources, analytics, notifications, activities, tags, trendTags, sourceTags,
  type User, type InsertUser, type Trend, type InsertTrend, 
  type TrendData, type InsertTrendData, type Source, type InsertSource,
  type Tag, type InsertTag, type TrendTag, type InsertTrendTag,
  type SourceTag, type InsertSourceTag,
  type Analytics, type Notification, type InsertNotification,
  type Activity, type InsertActivity
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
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
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private trends: Map<number, Trend> = new Map();
  private trendData: Map<number, TrendData> = new Map();
  private sources: Map<number, Source> = new Map();
  private analytics: Map<number, Analytics> = new Map();
  private notifications: Map<number, Notification> = new Map();
  private activities: Map<number, Activity> = new Map();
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
}

// Using MemStorage temporarily to fix authentication issues
export const storage = new MemStorage();
