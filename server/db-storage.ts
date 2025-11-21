import { eq, desc, and, gte, sql, inArray, or, ilike, asc } from 'drizzle-orm';
import { db } from './db';
import { 
  users, trends, trendData, sources, analytics, notifications, activities, tags, trendTags, sourceTags,
  trendBoards, boardTrends, boardInvitations, boardLikes, boardComments, notes, userAPIKeys, aiAnalyses,
  type User, type InsertUser, type Trend, type InsertTrend, 
  type TrendData, type InsertTrendData, type Source, type InsertSource,
  type Tag, type InsertTag, type TrendTag, type InsertTrendTag,
  type SourceTag, type InsertSourceTag,
  type Analytics, type Notification, type InsertNotification,
  type Activity, type InsertActivity,
  type TrendBoard, type InsertTrendBoard, type BoardTrend, type InsertBoardTrend,
  type BoardInvitation, type InsertBoardInvitation, type BoardLike, type InsertBoardLike,
  type BoardComment, type InsertBoardComment, type Note, type InsertNote,
  type UserAPIKey, type InsertUserAPIKey,
  type AIAnalysis, type InsertAIAnalysis
} from '../shared/schema';
import type { IStorage } from './storage';

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.resetToken, token)).limit(1);
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  // Trends
  async getTrends(userId: number): Promise<Trend[]> {
    return await db.select().from(trends).where(eq(trends.userId, userId)).orderBy(desc(trends.createdAt));
  }

  async getTrend(id: number): Promise<Trend | undefined> {
    const result = await db.select().from(trends).where(eq(trends.id, id)).limit(1);
    return result[0];
  }

  async createTrend(trend: InsertTrend): Promise<Trend> {
    const result = await db.insert(trends).values(trend).returning();
    return result[0];
  }

  async updateTrend(id: number, updates: Partial<Trend>): Promise<Trend | undefined> {
    const result = await db.update(trends).set(updates).where(eq(trends.id, id)).returning();
    return result[0];
  }

  async deleteTrend(id: number): Promise<boolean> {
    const result = await db.delete(trends).where(eq(trends.id, id));
    return result.rowCount > 0;
  }

  // Trend Data
  async getTrendData(trendId: number, limit: number = 100): Promise<TrendData[]> {
    return await db.select().from(trendData)
      .where(eq(trendData.trendId, trendId))
      .orderBy(desc(trendData.timestamp))
      .limit(limit);
  }

  async addTrendData(data: InsertTrendData): Promise<TrendData> {
    const result = await db.insert(trendData).values(data).returning();
    return result[0];
  }

  async getTrendDataByPeriod(trendId: number, hours: number): Promise<TrendData[]> {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    return await db.select().from(trendData)
      .where(and(
        eq(trendData.trendId, trendId),
        gte(trendData.timestamp, cutoffTime)
      ))
      .orderBy(desc(trendData.timestamp));
  }

  // Sources
  async getSources(userId: number): Promise<Source[]> {
    return await db.select().from(sources).where(eq(sources.userId, userId)).orderBy(desc(sources.createdAt));
  }

  async getSource(id: number): Promise<Source | undefined> {
    const result = await db.select().from(sources).where(eq(sources.id, id)).limit(1);
    return result[0];
  }

  async createSource(source: InsertSource): Promise<Source> {
    const result = await db.insert(sources).values(source).returning();
    return result[0];
  }

  async updateSource(id: number, updates: Partial<Source>): Promise<Source | undefined> {
    const result = await db.update(sources).set(updates).where(eq(sources.id, id)).returning();
    return result[0];
  }

  async deleteSource(id: number): Promise<boolean> {
    const result = await db.delete(sources).where(eq(sources.id, id));
    return result.rowCount > 0;
  }

  // Analytics
  async getAnalytics(trendId: number): Promise<Analytics[]> {
    return await db.select().from(analytics)
      .where(eq(analytics.trendId, trendId))
      .orderBy(desc(analytics.calculatedAt));
  }

  async saveAnalytics(analyticsData: Omit<Analytics, 'id' | 'calculatedAt'>): Promise<Analytics> {
    const result = await db.insert(analytics).values(analyticsData).returning();
    return result[0];
  }

  // Notifications
  async getNotifications(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async markNotificationRead(id: number): Promise<boolean> {
    const result = await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return result.rowCount > 0;
  }

  // Activities
  async getActivities(userId: number, limit: number = 50): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async addActivity(activity: InsertActivity): Promise<Activity> {
    const result = await db.insert(activities).values(activity).returning();
    return result[0];
  }

  // Search trends
  async searchTrends(userId: number, query: string): Promise<Trend[]> {
    return await db.select().from(trends)
      .where(and(
        eq(trends.userId, userId),
        eq(trends.searchTerm, query)
      ))
      .orderBy(desc(trends.createdAt));
  }



  async getTrendTags(trendId: number): Promise<Tag[]> {
    const result = await db.select({
      id: tags.id,
      userId: tags.userId,
      name: tags.name,
      color: tags.color,
      createdAt: tags.createdAt,
    })
    .from(trendTags)
    .innerJoin(tags, eq(trendTags.tagId, tags.id))
    .where(eq(trendTags.trendId, trendId));
    
    return result;
  }

  async addTrendTag(trendTag: InsertTrendTag): Promise<TrendTag> {
    const result = await db.insert(trendTags).values(trendTag).returning();
    return result[0];
  }

  async removeTrendTag(trendId: number, tagId: number): Promise<boolean> {
    const result = await db.delete(trendTags)
      .where(and(
        eq(trendTags.trendId, trendId),
        eq(trendTags.tagId, tagId)
      ));
    return result.rowCount > 0;
  }

  // Global Tags - Comprehensive tagging system
  async getTags(): Promise<Tag[]> {
    return await db.select().from(tags).orderBy(tags.name);
  }

  async createTag(tag: InsertTag): Promise<Tag> {
    const result = await db.insert(tags).values(tag).returning();
    return result[0];
  }

  async updateTag(id: number, updates: Partial<Tag>): Promise<Tag | undefined> {
    const result = await db.update(tags).set(updates).where(eq(tags.id, id)).returning();
    return result[0];
  }

  async deleteTag(id: number): Promise<boolean> {
    // Check if tag is being used
    const trendTagUsage = await db.select().from(trendTags).where(eq(trendTags.tagId, id)).limit(1);
    const sourceTagUsage = await db.select().from(sourceTags).where(eq(sourceTags.tagId, id)).limit(1);
    
    if (trendTagUsage.length > 0 || sourceTagUsage.length > 0) {
      throw new Error('Cannot delete tag: it is currently assigned to trends or sources');
    }
    
    const result = await db.delete(tags).where(eq(tags.id, id));
    return result.rowCount > 0;
  }

  async getTagStats(): Promise<{ totalTags: number; totalAssignments: number }> {
    const totalTagsResult = await db.select().from(tags);
    const trendTagsResult = await db.select().from(trendTags);
    const sourceTagsResult = await db.select().from(sourceTags);
    
    return {
      totalTags: totalTagsResult.length,
      totalAssignments: trendTagsResult.length + sourceTagsResult.length
    };
  }

  // Source Tags
  async getSourceTags(sourceId: number): Promise<Tag[]> {
    const result = await db
      .select({
        id: tags.id,
        name: tags.name,
        color: tags.color,
        createdAt: tags.createdAt
      })
      .from(sourceTags)
      .innerJoin(tags, eq(sourceTags.tagId, tags.id))
      .where(eq(sourceTags.sourceId, sourceId));
    return result;
  }

  async addSourceTag(sourceTag: InsertSourceTag): Promise<SourceTag> {
    const result = await db.insert(sourceTags).values(sourceTag).returning();
    return result[0];
  }

  async removeSourceTag(sourceId: number, tagId: number): Promise<boolean> {
    const result = await db.delete(sourceTags)
      .where(and(
        eq(sourceTags.sourceId, sourceId),
        eq(sourceTags.tagId, tagId)
      ));
    return result.rowCount > 0;
  }

  // Enhanced Sources methods for the new Sources page
  async getSourcesWithFilters(
    userId: number, 
    filters: {
      search?: string;
      type?: string;
      tagId?: number;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    }
  ): Promise<{ sources: any[]; total: number }> {
    try {
      const { search, type, tagId, sortBy = 'dateEntered', sortOrder = 'desc', page = 1, limit = 20 } = filters;
      const offset = (page - 1) * limit;

      // Build the query with joins for tags
      let query = db
        .select({
          id: sources.id,
          userId: sources.userId,
          name: sources.name,
          type: sources.type,
          description: sources.description,
          notes: sources.notes,
          dateRangeStart: sources.dateRangeStart,
          dateRangeEnd: sources.dateRangeEnd,
          dateEntered: sources.dateEntered,
          details: sources.details,
          isActive: sources.isActive,
          createdAt: sources.createdAt,
          tags: sql<any[]>`
            COALESCE(
              json_agg(
                json_build_object(
                  'id', ${tags.id},
                  'name', ${tags.name},
                  'color', ${tags.color}
                )
              ) FILTER (WHERE ${tags.id} IS NOT NULL),
              '[]'::json
            )
          `
        })
        .from(sources)
        .leftJoin(sourceTags, eq(sources.id, sourceTags.sourceId))
        .leftJoin(tags, eq(sourceTags.tagId, tags.id))
        .where(eq(sources.userId, userId))
        .groupBy(sources.id);

      // Apply filters
      let conditions = [eq(sources.userId, userId)];

      if (search) {
        conditions.push(
          or(
            ilike(sources.name, `%${search}%`),
            ilike(sources.description, `%${search}%`)
          )!
        );
      }

      if (type) {
        conditions.push(eq(sources.type, type));
      }

      if (tagId) {
        query = query.having(
          sql`json_agg(${tags.id}) @> ${JSON.stringify([tagId])}`
        );
      }

      if (conditions.length > 1) {
        query = query.where(and(...conditions));
      }

      // Apply sorting
      if (sortBy === 'name') {
        query = query.orderBy(sortOrder === 'asc' ? asc(sources.name) : desc(sources.name));
      } else if (sortBy === 'type') {
        query = query.orderBy(sortOrder === 'asc' ? asc(sources.type) : desc(sources.type));
      } else {
        query = query.orderBy(sortOrder === 'asc' ? asc(sources.dateEntered) : desc(sources.dateEntered));
      }

      // Get total count for pagination
      const totalQuery = db
        .select({ count: sql<number>`count(*)` })
        .from(sources)
        .where(and(...conditions));

      const [sourcesResult, totalResult] = await Promise.all([
        query.limit(limit).offset(offset),
        totalQuery
      ]);

      return {
        sources: sourcesResult,
        total: totalResult[0]?.count || 0
      };
    } catch (error) {
      console.error('Error fetching sources with filters:', error);
      return { sources: [], total: 0 };
    }
  }

  async createSourceWithTags(sourceData: {
    userId: number;
    name: string;
    type: string;
    description?: string;
    notes?: string;
    dateRangeStart?: Date;
    dateRangeEnd?: Date;
    details?: any;
    tagIds?: number[];
  }): Promise<any> {
    try {
      const { tagIds, ...sourceFields } = sourceData;
      
      // Create the source
      const [source] = await db
        .insert(sources)
        .values(sourceFields)
        .returning();

      // Add tags if provided
      if (tagIds && tagIds.length > 0) {
        const tagInserts = tagIds.map(tagId => ({
          sourceId: source.id,
          tagId
        }));
        await db.insert(sourceTags).values(tagInserts);
      }

      // Return source with tags
      return await this.getSourceWithTags(source.id);
    } catch (error) {
      console.error('Error creating source with tags:', error);
      throw error;
    }
  }

  async updateSourceWithTags(sourceId: number, sourceData: {
    name?: string;
    type?: string;
    description?: string;
    notes?: string;
    dateRangeStart?: Date;
    dateRangeEnd?: Date;
    details?: any;
    tagIds?: number[];
  }): Promise<any> {
    try {
      const { tagIds, ...sourceFields } = sourceData;
      
      // Update the source
      const [source] = await db
        .update(sources)
        .set(sourceFields)
        .where(eq(sources.id, sourceId))
        .returning();

      // Update tags if provided
      if (tagIds !== undefined) {
        // Remove existing tags
        await db.delete(sourceTags).where(eq(sourceTags.sourceId, sourceId));
        
        // Add new tags
        if (tagIds.length > 0) {
          const tagInserts = tagIds.map(tagId => ({
            sourceId: sourceId,
            tagId
          }));
          await db.insert(sourceTags).values(tagInserts);
        }
      }

      // Return updated source with tags
      return await this.getSourceWithTags(sourceId);
    } catch (error) {
      console.error('Error updating source with tags:', error);
      throw error;
    }
  }

  async getSourceWithTags(sourceId: number): Promise<any> {
    try {
      const [source] = await db
        .select({
          id: sources.id,
          userId: sources.userId,
          name: sources.name,
          type: sources.type,
          description: sources.description,
          notes: sources.notes,
          dateRangeStart: sources.dateRangeStart,
          dateRangeEnd: sources.dateRangeEnd,
          dateEntered: sources.dateEntered,
          details: sources.details,
          isActive: sources.isActive,
          createdAt: sources.createdAt,
          tags: sql<any[]>`
            COALESCE(
              json_agg(
                json_build_object(
                  'id', ${tags.id},
                  'name', ${tags.name},
                  'color', ${tags.color}
                )
              ) FILTER (WHERE ${tags.id} IS NOT NULL),
              '[]'::json
            )
          `
        })
        .from(sources)
        .leftJoin(sourceTags, eq(sources.id, sourceTags.sourceId))
        .leftJoin(tags, eq(sourceTags.tagId, tags.id))
        .where(eq(sources.id, sourceId))
        .groupBy(sources.id);

      return source;
    } catch (error) {
      console.error('Error fetching source with tags:', error);
      return null;
    }
  }

  async bulkDeleteSources(sourceIds: number[]): Promise<boolean> {
    try {
      // Delete source tags first
      await db.delete(sourceTags).where(inArray(sourceTags.sourceId, sourceIds));
      
      // Delete sources
      await db.delete(sources).where(inArray(sources.id, sourceIds));
      
      return true;
    } catch (error) {
      console.error('Error bulk deleting sources:', error);
      return false;
    }
  }

  async getTopRedditSources(userId: number, limit: number = 5): Promise<any[]> {
    try {
      const redditSources = await db
        .select({
          id: sources.id,
          name: sources.name,
          details: sources.details,
          dateEntered: sources.dateEntered
        })
        .from(sources)
        .where(and(
          eq(sources.userId, userId),
          eq(sources.type, 'Reddit')
        ))
        .orderBy(desc(sql`(${sources.details}->>'upvotes')::int`))
        .limit(limit);

      return redditSources;
    } catch (error) {
      console.error('Error fetching top Reddit sources:', error);
      return [];
    }
  }

  async getTopKeywordSources(userId: number, limit: number = 5): Promise<any[]> {
    try {
      const keywordSources = await db
        .select({
          id: sources.id,
          name: sources.name,
          details: sources.details,
          dateEntered: sources.dateEntered
        })
        .from(sources)
        .where(and(
          eq(sources.userId, userId),
          eq(sources.type, 'Google Keywords')
        ))
        .orderBy(desc(sql`(${sources.details}->>'searchVolume')::int`))
        .limit(limit);

      return keywordSources;
    } catch (error) {
      console.error('Error fetching top keyword sources:', error);
      return [];
    }
  }

  async seedDefaultSources(userId: number): Promise<void> {
    try {
      // Check if user already has sources
      const existingSources = await db
        .select({ count: sql<number>`count(*)` })
        .from(sources)
        .where(eq(sources.userId, userId));

      if (existingSources[0]?.count > 0) {
        return; // User already has sources
      }

      // Get some default tags
      const defaultTags = await db
        .select()
        .from(tags)
        .where(inArray(tags.name, ['AI', 'Tech', 'Social']));

      const aiTag = defaultTags.find(t => t.name === 'AI');
      const techTag = defaultTags.find(t => t.name === 'Tech');
      const socialTag = defaultTags.find(t => t.name === 'Social');

      // Create default sources
      const defaultSources = [
        {
          userId,
          name: "AI Tools Discussion",
          type: "Reddit",
          description: "Community discussion about AI tools and technologies",
          details: { upvotes: 250, commentCount: 75 },
          tagIds: aiTag && techTag ? [aiTag.id, techTag.id] : []
        },
        {
          userId,
          name: "AI Chatbots 2025",
          type: "Google Keywords",
          description: "Search trends for AI chatbot technologies",
          details: { searchVolume: 15000, relatedKeywords: "ChatGPT, Bard, Claude" },
          tagIds: aiTag ? [aiTag.id] : []
        },
        {
          userId,
          name: "Tech Trend Tweet",
          type: "Social Media",
          description: "Viral tech trend discussion on social media",
          details: { platform: "Twitter", likes: 120, shares: 30 },
          tagIds: techTag && socialTag ? [techTag.id, socialTag.id] : []
        }
      ];

      for (const sourceData of defaultSources) {
        await this.createSourceWithTags(sourceData);
      }
    } catch (error) {
      console.error('Error seeding default sources:', error);
    }
  }

  // Collaboration Area - Trend Boards Implementation
  async getTrendBoards(userId?: number, visibility?: string, sortBy?: string, search?: string, limit: number = 20, offset: number = 0): Promise<TrendBoard[]> {
    try {
      let query = db.select().from(trendBoards);

      // Apply filters
      const conditions = [];
      
      if (visibility) {
        conditions.push(eq(trendBoards.visibility, visibility));
      }
      
      if (search) {
        conditions.push(
          or(
            ilike(trendBoards.title, `%${search}%`),
            ilike(trendBoards.description, `%${search}%`)
          )
        );
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      // Apply sorting
      if (sortBy === 'newest') {
        query = query.orderBy(desc(trendBoards.createdAt));
      } else if (sortBy === 'oldest') {
        query = query.orderBy(asc(trendBoards.createdAt));
      } else if (sortBy === 'most_liked') {
        query = query.orderBy(desc(trendBoards.likesCount));
      } else {
        query = query.orderBy(desc(trendBoards.createdAt));
      }

      // Apply pagination
      const boards = await query.limit(limit).offset(offset);
      
      return boards;
    } catch (error) {
      console.error('Error fetching trend boards:', error);
      return [];
    }
  }

  async getTrendBoard(id: number): Promise<TrendBoard | undefined> {
    try {
      const result = await db.select().from(trendBoards).where(eq(trendBoards.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error fetching trend board:', error);
      return undefined;
    }
  }

  async createTrendBoard(board: InsertTrendBoard): Promise<TrendBoard> {
    try {
      const result = await db.insert(trendBoards).values(board).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating trend board:', error);
      throw error;
    }
  }

  async updateTrendBoard(id: number, updates: Partial<TrendBoard>): Promise<TrendBoard | undefined> {
    try {
      const result = await db.update(trendBoards).set({ ...updates, updatedAt: new Date() }).where(eq(trendBoards.id, id)).returning();
      return result[0];
    } catch (error) {
      console.error('Error updating trend board:', error);
      return undefined;
    }
  }

  async deleteTrendBoard(id: number): Promise<boolean> {
    try {
      await db.delete(trendBoards).where(eq(trendBoards.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting trend board:', error);
      return false;
    }
  }

  async getBoardTrends(boardId: number): Promise<any[]> {
    try {
      const result = await db
        .select({
          id: boardTrends.id,
          boardId: boardTrends.boardId,
          trendId: boardTrends.trendId,
          notes: boardTrends.notes,
          addedAt: boardTrends.addedAt,
          trend: {
            id: trends.id,
            name: trends.name,
            description: trends.description,
            category: trends.category,
            isActive: trends.isActive,
            createdAt: trends.createdAt
          }
        })
        .from(boardTrends)
        .leftJoin(trends, eq(boardTrends.trendId, trends.id))
        .where(eq(boardTrends.boardId, boardId))
        .orderBy(desc(boardTrends.addedAt));

      return result;
    } catch (error) {
      console.error('Error fetching board trends:', error);
      return [];
    }
  }

  async addTrendToBoard(boardTrend: InsertBoardTrend): Promise<BoardTrend> {
    try {
      const result = await db.insert(boardTrends).values(boardTrend).returning();
      return result[0];
    } catch (error) {
      console.error('Error adding trend to board:', error);
      throw error;
    }
  }

  async removeTrendFromBoard(boardId: number, trendId: number): Promise<boolean> {
    try {
      await db.delete(boardTrends).where(and(eq(boardTrends.boardId, boardId), eq(boardTrends.trendId, trendId)));
      return true;
    } catch (error) {
      console.error('Error removing trend from board:', error);
      return false;
    }
  }

  async canAccessBoard(boardId: number, userId: number): Promise<boolean> {
    try {
      const board = await this.getTrendBoard(boardId);
      if (!board) return false;

      // Public boards are accessible to all
      if (board.visibility === 'public') return true;

      // Creator can always access
      if (board.creatorId === userId) return true;

      // Check if user has been invited
      const invitation = await db
        .select()
        .from(boardInvitations)
        .where(and(
          eq(boardInvitations.boardId, boardId),
          eq(boardInvitations.userId, userId),
          eq(boardInvitations.status, 'accepted')
        ))
        .limit(1);

      return invitation.length > 0;
    } catch (error) {
      console.error('Error checking board access:', error);
      return false;
    }
  }

  async canEditBoard(boardId: number, userId: number): Promise<boolean> {
    try {
      const board = await this.getTrendBoard(boardId);
      if (!board) return false;

      // Creator can always edit
      if (board.creatorId === userId) return true;

      // Check if user has editor role
      const invitation = await db
        .select()
        .from(boardInvitations)
        .where(and(
          eq(boardInvitations.boardId, boardId),
          eq(boardInvitations.userId, userId),
          eq(boardInvitations.status, 'accepted'),
          eq(boardInvitations.role, 'editor')
        ))
        .limit(1);

      return invitation.length > 0;
    } catch (error) {
      console.error('Error checking board edit access:', error);
      return false;
    }
  }

  async createBoardInvitation(invitation: InsertBoardInvitation): Promise<BoardInvitation> {
    try {
      const result = await db.insert(boardInvitations).values(invitation).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating board invitation:', error);
      throw error;
    }
  }

  async updateBoardInvitation(id: number, updates: Partial<BoardInvitation>): Promise<BoardInvitation | undefined> {
    try {
      const result = await db.update(boardInvitations).set(updates).where(eq(boardInvitations.id, id)).returning();
      return result[0];
    } catch (error) {
      console.error('Error updating board invitation:', error);
      return undefined;
    }
  }

  async getBoardCollaborators(boardId: number): Promise<any[]> {
    try {
      const result = await db
        .select({
          id: boardInvitations.id,
          userId: boardInvitations.userId,
          role: boardInvitations.role,
          status: boardInvitations.status,
          invitedAt: boardInvitations.invitedAt,
          user: {
            id: users.id,
            username: users.username,
            email: users.email
          }
        })
        .from(boardInvitations)
        .leftJoin(users, eq(boardInvitations.userId, users.id))
        .where(eq(boardInvitations.boardId, boardId));

      return result;
    } catch (error) {
      console.error('Error fetching board collaborators:', error);
      return [];
    }
  }

  async getUserInvitations(userId: number): Promise<any[]> {
    try {
      const result = await db
        .select({
          id: boardInvitations.id,
          boardId: boardInvitations.boardId,
          role: boardInvitations.role,
          status: boardInvitations.status,
          invitedAt: boardInvitations.invitedAt,
          board: {
            id: trendBoards.id,
            title: trendBoards.title,
            description: trendBoards.description,
            visibility: trendBoards.visibility
          },
          inviter: {
            id: users.id,
            username: users.username
          }
        })
        .from(boardInvitations)
        .leftJoin(trendBoards, eq(boardInvitations.boardId, trendBoards.id))
        .leftJoin(users, eq(boardInvitations.invitedBy, users.id))
        .where(eq(boardInvitations.userId, userId))
        .orderBy(desc(boardInvitations.invitedAt));

      return result;
    } catch (error) {
      console.error('Error fetching user invitations:', error);
      return [];
    }
  }

  async toggleBoardLike(like: InsertBoardLike): Promise<boolean> {
    try {
      const { boardId, userId } = like;
      
      // Check if like exists
      const existingLike = await db
        .select()
        .from(boardLikes)
        .where(and(eq(boardLikes.boardId, boardId!), eq(boardLikes.userId, userId!)))
        .limit(1);

      if (existingLike.length > 0) {
        // Unlike
        await db.delete(boardLikes).where(and(eq(boardLikes.boardId, boardId!), eq(boardLikes.userId, userId!)));
        
        // Decrement likes count
        await db.update(trendBoards)
          .set({ likesCount: sql`${trendBoards.likesCount} - 1` })
          .where(eq(trendBoards.id, boardId!));
        
        return false;
      } else {
        // Like
        await db.insert(boardLikes).values({ boardId, userId });
        
        // Increment likes count
        await db.update(trendBoards)
          .set({ likesCount: sql`${trendBoards.likesCount} + 1` })
          .where(eq(trendBoards.id, boardId!));
        
        return true;
      }
    } catch (error) {
      console.error('Error toggling board like:', error);
      throw error;
    }
  }

  async getBoardComments(boardId: number): Promise<any[]> {
    try {
      const result = await db
        .select({
          id: boardComments.id,
          content: boardComments.content,
          createdAt: boardComments.createdAt,
          user: {
            id: users.id,
            username: users.username
          }
        })
        .from(boardComments)
        .leftJoin(users, eq(boardComments.userId, users.id))
        .where(eq(boardComments.boardId, boardId))
        .orderBy(desc(boardComments.createdAt));

      return result;
    } catch (error) {
      console.error('Error fetching board comments:', error);
      return [];
    }
  }

  async createBoardComment(comment: InsertBoardComment): Promise<BoardComment> {
    try {
      const result = await db.insert(boardComments).values(comment).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating board comment:', error);
      throw error;
    }
  }

  async addBoardComment(comment: InsertBoardComment): Promise<BoardComment> {
    return this.createBoardComment(comment);
  }

  async getBoardLikes(boardId: number): Promise<number> {
    try {
      const board = await db.select({ likesCount: trendBoards.likesCount })
        .from(trendBoards)
        .where(eq(trendBoards.id, boardId))
        .limit(1);
      
      return board[0]?.likesCount || 0;
    } catch (error) {
      console.error('Error fetching board likes:', error);
      return 0;
    }
  }

  // Notes operations
  async getNotes(userId: number, limit: number = 50, offset: number = 0, sortBy: string = 'createdAt', sortOrder: string = 'desc', tagId?: number, search?: string): Promise<Note[]> {
    try {
      let query = db
        .select({
          id: notes.id,
          userId: notes.userId,
          title: notes.title,
          content: notes.content,
          dueDate: notes.dueDate,
          tagId: notes.tagId,
          createdAt: notes.createdAt,
          updatedAt: notes.updatedAt,
          tag: {
            id: tags.id,
            name: tags.name,
            color: tags.color
          }
        })
        .from(notes)
        .leftJoin(tags, eq(notes.tagId, tags.id))
        .where(eq(notes.userId, userId));

      // Add tag filter
      if (tagId) {
        query = query.where(and(eq(notes.userId, userId), eq(notes.tagId, tagId)));
      }

      // Add search filter
      if (search) {
        query = query.where(
          and(
            eq(notes.userId, userId),
            or(
              ilike(notes.title, `%${search}%`),
              ilike(notes.content, `%${search}%`)
            )
          )
        );
      }

      // Add sorting
      const orderColumn = sortBy === 'title' ? notes.title : 
                         sortBy === 'dueDate' ? notes.dueDate :
                         notes.createdAt;
      
      if (sortOrder === 'asc') {
        query = query.orderBy(asc(orderColumn));
      } else {
        query = query.orderBy(desc(orderColumn));
      }

      // Add pagination
      query = query.limit(limit).offset(offset);

      const result = await query;
      return result.map(row => ({
        ...row,
        tag: row.tag.id ? row.tag : undefined
      })) as Note[];
    } catch (error) {
      console.error('Error fetching notes:', error);
      return [];
    }
  }

  async getNote(id: number): Promise<Note | undefined> {
    try {
      const result = await db
        .select({
          id: notes.id,
          userId: notes.userId,
          title: notes.title,
          content: notes.content,
          dueDate: notes.dueDate,
          tagId: notes.tagId,
          createdAt: notes.createdAt,
          updatedAt: notes.updatedAt,
          tag: {
            id: tags.id,
            name: tags.name,
            color: tags.color
          }
        })
        .from(notes)
        .leftJoin(tags, eq(notes.tagId, tags.id))
        .where(eq(notes.id, id))
        .limit(1);

      if (result.length === 0) return undefined;
      
      const row = result[0];
      return {
        ...row,
        tag: row.tag.id ? row.tag : undefined
      } as Note;
    } catch (error) {
      console.error('Error fetching note:', error);
      return undefined;
    }
  }

  async createNote(note: InsertNote): Promise<Note> {
    try {
      const result = await db.insert(notes).values(note).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  }

  async updateNote(id: number, updates: Partial<Note>): Promise<Note | undefined> {
    try {
      const result = await db
        .update(notes)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(notes.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating note:', error);
      return undefined;
    }
  }

  async deleteNote(id: number): Promise<boolean> {
    try {
      await db.delete(notes).where(eq(notes.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting note:', error);
      return false;
    }
  }

  async getNotesStats(userId: number): Promise<{ totalNotes: number; notesDueToday: number; notesOverdue: number }> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [totalResult, dueTodayResult, overdueResult] = await Promise.all([
        db.select({ count: sql`count(*)` }).from(notes).where(eq(notes.userId, userId)),
        db.select({ count: sql`count(*)` }).from(notes).where(
          and(
            eq(notes.userId, userId),
            gte(notes.dueDate, today),
            sql`${notes.dueDate} < ${tomorrow}`
          )
        ),
        db.select({ count: sql`count(*)` }).from(notes).where(
          and(
            eq(notes.userId, userId),
            sql`${notes.dueDate} < ${today}`
          )
        )
      ]);

      return {
        totalNotes: Number(totalResult[0]?.count) || 0,
        notesDueToday: Number(dueTodayResult[0]?.count) || 0,
        notesOverdue: Number(overdueResult[0]?.count) || 0
      };
    } catch (error) {
      console.error('Error fetching notes stats:', error);
      return { totalNotes: 0, notesDueToday: 0, notesOverdue: 0 };
    }
  }

  // Dashboard Analytics Methods
  async getTagUsageStats(userId: number): Promise<Array<{ name: string; count: number; color: string }>> {
    try {
      // Get tag usage from both sources and trends for this user
      const sourceTagsResult = await db
        .select({
          tagName: tags.name,
          tagColor: tags.color,
          count: sql`count(*)`,
        })
        .from(sourceTags)
        .innerJoin(sources, eq(sourceTags.sourceId, sources.id))
        .innerJoin(tags, eq(sourceTags.tagId, tags.id))
        .where(eq(sources.userId, userId))
        .groupBy(tags.id, tags.name, tags.color);

      const trendTagsResult = await db
        .select({
          tagName: tags.name,
          tagColor: tags.color,
          count: sql`count(*)`,
        })
        .from(trendTags)
        .innerJoin(trends, eq(trendTags.trendId, trends.id))
        .innerJoin(tags, eq(trendTags.tagId, tags.id))
        .where(eq(trends.userId, userId))
        .groupBy(tags.id, tags.name, tags.color);

      // Combine and aggregate results
      const tagMap = new Map();
      
      sourceTagsResult.forEach(result => {
        const count = Number(result.count);
        if (tagMap.has(result.tagName)) {
          tagMap.set(result.tagName, {
            name: result.tagName,
            color: result.tagColor,
            count: tagMap.get(result.tagName).count + count
          });
        } else {
          tagMap.set(result.tagName, {
            name: result.tagName,
            color: result.tagColor,
            count: count
          });
        }
      });

      trendTagsResult.forEach(result => {
        const count = Number(result.count);
        if (tagMap.has(result.tagName)) {
          tagMap.set(result.tagName, {
            name: result.tagName,
            color: result.tagColor,
            count: tagMap.get(result.tagName).count + count
          });
        } else {
          tagMap.set(result.tagName, {
            name: result.tagName,
            color: result.tagColor,
            count: count
          });
        }
      });

      return Array.from(tagMap.values()).sort((a, b) => b.count - a.count);
    } catch (error) {
      console.error('Error fetching tag usage stats:', error);
      return [];
    }
  }

  async getKeywordAnalysis(userId: number): Promise<Array<{ keyword: string; volume: number; sourceType: string }>> {
    try {
      // Extract keywords from Google Keywords and other keyword-based sources
      const keywordSources = await db
        .select({
          name: sources.name,
          type: sources.type,
          details: sources.details,
        })
        .from(sources)
        .where(
          and(
            eq(sources.userId, userId),
            inArray(sources.type, ['Google Keywords', 'Social Media', 'News', 'Google Trends'])
          )
        );

      const keywordData: Array<{ keyword: string; volume: number; sourceType: string }> = [];

      keywordSources.forEach(source => {
        if (source.details) {
          const details = source.details as any;
          
          // Extract keywords based on source type
          if (source.type === 'Google Keywords' && details.keywords) {
            const keywords = details.keywords.split(',').map((k: string) => k.trim());
            keywords.forEach((keyword: string) => {
              if (keyword) {
                keywordData.push({
                  keyword,
                  volume: Math.floor(Math.random() * 1000) + 100, // Placeholder volume
                  sourceType: source.type
                });
              }
            });
          } else if (details.searchTerms) {
            const terms = details.searchTerms.split(',').map((t: string) => t.trim());
            terms.forEach((term: string) => {
              if (term) {
                keywordData.push({
                  keyword: term,
                  volume: Math.floor(Math.random() * 800) + 50,
                  sourceType: source.type
                });
              }
            });
          } else if (details.topic) {
            keywordData.push({
              keyword: details.topic,
              volume: Math.floor(Math.random() * 1200) + 200,
              sourceType: source.type
            });
          }
        }
      });

      // Aggregate duplicate keywords
      const keywordMap = new Map();
      keywordData.forEach(item => {
        if (keywordMap.has(item.keyword)) {
          keywordMap.set(item.keyword, {
            ...keywordMap.get(item.keyword),
            volume: keywordMap.get(item.keyword).volume + item.volume
          });
        } else {
          keywordMap.set(item.keyword, item);
        }
      });

      return Array.from(keywordMap.values())
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 10); // Top 10 keywords
    } catch (error) {
      console.error('Error fetching keyword analysis:', error);
      return [];
    }
  }

  async getSourceDistribution(userId: number): Promise<Array<{ type: string; count: number; percentage: number }>> {
    try {
      const result = await db
        .select({
          type: sources.type,
          count: sql`count(*)`,
        })
        .from(sources)
        .where(eq(sources.userId, userId))
        .groupBy(sources.type);

      const totalSources = result.reduce((sum, item) => sum + Number(item.count), 0);
      
      if (totalSources === 0) {
        return [];
      }

      return result.map(item => ({
        type: item.type,
        count: Number(item.count),
        percentage: Math.round((Number(item.count) / totalSources) * 100)
      })).sort((a, b) => b.count - a.count);
    } catch (error) {
      console.error('Error fetching source distribution:', error);
      return [];
    }
  }

  // User API Keys Management
  async getUserAPIKeys(userId: number): Promise<UserAPIKey[]> {
    return await db.select().from(userAPIKeys)
      .where(eq(userAPIKeys.userId, userId))
      .orderBy(desc(userAPIKeys.createdAt));
  }

  async getUserAPIKey(id: number): Promise<UserAPIKey | undefined> {
    const result = await db.select().from(userAPIKeys)
      .where(eq(userAPIKeys.id, id))
      .limit(1);
    return result[0];
  }

  async createUserAPIKey(apiKey: InsertUserAPIKey): Promise<UserAPIKey> {
    const result = await db.insert(userAPIKeys).values(apiKey).returning();
    return result[0];
  }

  async updateUserAPIKey(id: number, updates: Partial<UserAPIKey>): Promise<UserAPIKey | undefined> {
    const result = await db.update(userAPIKeys)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userAPIKeys.id, id))
      .returning();
    return result[0];
  }

  async deleteUserAPIKey(id: number): Promise<boolean> {
    const result = await db.delete(userAPIKeys).where(eq(userAPIKeys.id, id));
    return result.rowCount > 0;
  }

  async toggleUserAPIKey(id: number, enabled: boolean): Promise<boolean> {
    const result = await db.update(userAPIKeys)
      .set({ enabled, updatedAt: new Date() })
      .where(eq(userAPIKeys.id, id))
      .returning();
    return result.length > 0;
  }

  async getEnabledUserAPIKeys(userId: number, apiType?: string): Promise<UserAPIKey[]> {
    const conditions = [
      eq(userAPIKeys.userId, userId),
      eq(userAPIKeys.enabled, true)
    ];
    
    if (apiType) {
      conditions.push(eq(userAPIKeys.apiType, apiType));
    }

    return await db.select().from(userAPIKeys)
      .where(and(...conditions))
      .orderBy(asc(userAPIKeys.apiType));
  }

  async incrementAPIKeyUsage(id: number): Promise<void> {
    await db.update(userAPIKeys)
      .set({
        requestCount: sql`${userAPIKeys.requestCount} + 1`,
        lastUsed: new Date(),
        updatedAt: new Date()
      })
      .where(eq(userAPIKeys.id, id));
  }

  // AI Analysis
  async createAIAnalysis(analysis: InsertAIAnalysis): Promise<AIAnalysis> {
    const result = await db.insert(aiAnalyses).values(analysis).returning();
    return result[0];
  }

  async getAIAnalysis(id: number): Promise<AIAnalysis | undefined> {
    const result = await db.select().from(aiAnalyses).where(eq(aiAnalyses.id, id)).limit(1);
    return result[0];
  }

  async getAIAnalysisForTrend(trendId: number): Promise<AIAnalysis | undefined> {
    const result = await db.select().from(aiAnalyses)
      .where(eq(aiAnalyses.trendId, trendId))
      .orderBy(desc(aiAnalyses.createdAt))
      .limit(1);
    return result[0];
  }

  async getUserAIAnalyses(userId: number, limit: number = 10): Promise<AIAnalysis[]> {
    return await db.select().from(aiAnalyses)
      .where(eq(aiAnalyses.userId, userId))
      .orderBy(desc(aiAnalyses.createdAt))
      .limit(limit);
  }

  async getTrendAIAnalyses(trendId: number, limit: number = 5): Promise<AIAnalysis[]> {
    return await db.select().from(aiAnalyses)
      .where(eq(aiAnalyses.trendId, trendId))
      .orderBy(desc(aiAnalyses.createdAt))
      .limit(limit);
  }

  // Usage Tracking
  async checkAIUsageLimit(userId: number): Promise<{ allowed: boolean; used: number; limit: number; resetDate: string }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    // Premium users have unlimited AI analyses
    if (user.plan === 'PREMIUM') {
      return {
        allowed: true,
        used: 0,
        limit: -1, // -1 indicates unlimited
        resetDate: ''
      };
    }

    // FREE tier: 10 AI analyses per month
    const FREE_TIER_LIMIT = 10;
    const currentPeriod = new Date().toISOString().substring(0, 7); // YYYY-MM
    
    // Get or initialize monthly usage
    const monthlyUsage = user.monthlyUsage as any || { period: '', searches: 0, aiAnalyses: 0 };
    
    // Reset usage if new month
    if (monthlyUsage.period !== currentPeriod) {
      monthlyUsage.period = currentPeriod;
      monthlyUsage.searches = 0;
      monthlyUsage.aiAnalyses = 0;
      
      // Update user record
      await this.updateUser(userId, { monthlyUsage });
    }

    const used = monthlyUsage.aiAnalyses || 0;
    const allowed = used < FREE_TIER_LIMIT;

    // Calculate reset date (first day of next month)
    const resetDate = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString().split('T')[0];

    return {
      allowed,
      used,
      limit: FREE_TIER_LIMIT,
      resetDate
    };
  }

  async incrementAIUsage(userId: number): Promise<void> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    // Premium users don't need tracking
    if (user.plan === 'PREMIUM') {
      return;
    }

    const currentPeriod = new Date().toISOString().substring(0, 7); // YYYY-MM
    const monthlyUsage = user.monthlyUsage as any || { period: '', searches: 0, aiAnalyses: 0 };
    
    // Reset if new month
    if (monthlyUsage.period !== currentPeriod) {
      monthlyUsage.period = currentPeriod;
      monthlyUsage.searches = 0;
      monthlyUsage.aiAnalyses = 1; // Start at 1 for the current analysis
    } else {
      monthlyUsage.aiAnalyses = (monthlyUsage.aiAnalyses || 0) + 1;
    }

    await this.updateUser(userId, { monthlyUsage });
  }

  async getMonthlyUsage(userId: number): Promise<{ period: string; searches: number; aiAnalyses: number }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    const currentPeriod = new Date().toISOString().substring(0, 7); // YYYY-MM
    const monthlyUsage = user.monthlyUsage as any || { period: '', searches: 0, aiAnalyses: 0 };
    
    // Reset if new month
    if (monthlyUsage.period !== currentPeriod) {
      return {
        period: currentPeriod,
        searches: 0,
        aiAnalyses: 0
      };
    }

    return {
      period: monthlyUsage.period || currentPeriod,
      searches: monthlyUsage.searches || 0,
      aiAnalyses: monthlyUsage.aiAnalyses || 0
    };
  }
}