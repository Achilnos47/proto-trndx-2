import { eq, desc, and, gte, sql, inArray, or, ilike, asc } from 'drizzle-orm';
import { db } from './db';
import { 
  users, trends, trendData, sources, analytics, notifications, activities, tags, trendTags, sourceTags,
  type User, type InsertUser, type Trend, type InsertTrend, 
  type TrendData, type InsertTrendData, type Source, type InsertSource,
  type Tag, type InsertTag, type TrendTag, type InsertTrendTag,
  type SourceTag, type InsertSourceTag,
  type Analytics, type Notification, type InsertNotification,
  type Activity, type InsertActivity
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

  // Tags
  async getTags(userId: number): Promise<Tag[]> {
    return await db.select().from(tags)
      .where(eq(tags.userId, userId))
      .orderBy(desc(tags.createdAt));
  }

  async createTag(tag: InsertTag): Promise<Tag> {
    const result = await db.insert(tags).values(tag).returning();
    return result[0];
  }

  async deleteTag(id: number): Promise<boolean> {
    const result = await db.delete(tags).where(eq(tags.id, id));
    return result.rowCount > 0;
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
}