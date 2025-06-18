import { eq, desc, and, gte } from 'drizzle-orm';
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
}