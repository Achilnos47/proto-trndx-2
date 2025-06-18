import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  plan: text("plan").default("FREE"),
  onboarded: boolean("onboarded").default(false),
  updateInterval: integer("update_interval").default(30), // seconds for real-time updates
  createdAt: timestamp("created_at").defaultNow(),
});

export const trends = pgTable("trends", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  searchTerm: text("search_term").notNull(),
  category: text("category"),
  description: text("description"),
  source: text("source").notNull(), // 'reddit', 'news', 'twitter', 'google_trends', 'manual'
  sourceData: jsonb("source_data"), // Flexible data storage for different sources
  dateRange: jsonb("date_range"), // {start: date, end: date}
  isActive: boolean("is_active").default(true),
  trackingFrequency: text("tracking_frequency").default('daily'), // 'hourly', 'daily', 'weekly'
  status: text("status").default('active'), // 'active', 'paused', 'archived'
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trendData = pgTable("trend_data", {
  id: serial("id").primaryKey(),
  trendId: integer("trend_id").references(() => trends.id),
  title: text("title").notNull(),
  content: text("content"),
  url: text("url"),
  author: text("author"),
  publishedAt: timestamp("published_at"),
  source: text("source").notNull(), // Which API/platform this came from
  value: text("value").notNull(),
  mentions: integer("mentions").default(0),
  sentiment: text("sentiment"), // -1.0 to 1.0 as string
  engagement: jsonb("engagement"), // likes, shares, comments, etc.
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata"),
});

export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'news_api', 'reddit', 'twitter', 'google_trends', 'custom'
  apiUrl: text("api_url"),
  apiKey: text("api_key"),
  config: jsonb("config"), // Additional configuration like endpoints, parameters
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Global tags table (shared across all users)
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  color: text("color").notNull().default('#3b82f6'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Junction table for trends and tags
export const trendTags = pgTable("trend_tags", {
  id: serial("id").primaryKey(),
  trendId: integer("trend_id").references(() => trends.id),
  tagId: integer("tag_id").references(() => tags.id),
});

// Junction table for sources and tags
export const sourceTags = pgTable("source_tags", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").references(() => sources.id),
  tagId: integer("tag_id").references(() => tags.id),
});

export const analytics = pgTable("analytics", {
  id: serial("id").primaryKey(),
  trendId: integer("trend_id").references(() => trends.id),
  period: text("period").notNull(), // '1d', '7d', '30d'
  momentum: decimal("momentum", { precision: 5, scale: 4 }),
  volatility: decimal("volatility", { precision: 5, scale: 4 }),
  forecast: jsonb("forecast"), // Array of predicted values
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  calculatedAt: timestamp("calculated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  type: text("type").notNull(), // 'trend_alert', 'volatility_spike', 'forecast_update'
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  type: text("type").notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  firstName: true,
  lastName: true,
});

export const insertTrendSchema = createInsertSchema(trends).pick({
  userId: true,
  name: true,
  searchTerm: true,
  category: true,
  description: true,
  source: true,
  sourceData: true,
  dateRange: true,
  trackingFrequency: true,
  status: true,
  tags: true,
});

export const insertTrendDataSchema = createInsertSchema(trendData).pick({
  trendId: true,
  title: true,
  content: true,
  url: true,
  author: true,
  publishedAt: true,
  source: true,
  value: true,
  mentions: true,
  sentiment: true,
  engagement: true,
  metadata: true,
});

export const insertSourceSchema = createInsertSchema(sources).pick({
  userId: true,
  name: true,
  type: true,
  apiUrl: true,
  apiKey: true,
  config: true,
});

export const insertTagSchema = createInsertSchema(tags).pick({
  name: true,
  color: true,
});

export const insertTrendTagSchema = createInsertSchema(trendTags).pick({
  trendId: true,
  tagId: true,
});

export const insertSourceTagSchema = createInsertSchema(sourceTags).pick({
  sourceId: true,
  tagId: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).pick({
  userId: true,
  type: true,
  title: true,
  message: true,
  metadata: true,
});

export const insertActivitySchema = createInsertSchema(activities).pick({
  userId: true,
  type: true,
  description: true,
  metadata: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Trend = typeof trends.$inferSelect;
export type InsertTrend = z.infer<typeof insertTrendSchema>;
export type TrendData = typeof trendData.$inferSelect;
export type InsertTrendData = z.infer<typeof insertTrendDataSchema>;
export type Source = typeof sources.$inferSelect;
export type InsertSource = z.infer<typeof insertSourceSchema>;
export type Tag = typeof tags.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;
export type TrendTag = typeof trendTags.$inferSelect;
export type InsertTrendTag = z.infer<typeof insertTrendTagSchema>;
export type SourceTag = typeof sourceTags.$inferSelect;
export type InsertSourceTag = z.infer<typeof insertSourceTagSchema>;
export type Analytics = typeof analytics.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
