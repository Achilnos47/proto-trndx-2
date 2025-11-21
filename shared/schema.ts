import { pgTable, text, varchar, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  plan: text("plan").default("FREE"),
  onboarded: boolean("onboarded").default(false),
  updateInterval: integer("update_interval").default(30), // seconds for real-time updates
  monthlyUsage: jsonb("monthly_usage").default({ period: "", searches: 0, aiAnalyses: 0 }), // Track monthly usage: {period: "YYYY-MM", searches: number, aiAnalyses: number}
  resetToken: varchar("reset_token", { length: 255 }),
  resetTokenExpiry: timestamp("reset_token_expiry"),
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
  type: text("type").notNull(), // 'Google Keywords', 'Social Media', 'Reddit', 'Websites', 'News', 'Reports', 'Statistics', 'Google Trends', 'Newsletters', 'Podcasts', 'Other'
  description: text("description"),
  notes: text("notes"),
  dateRangeStart: timestamp("date_range_start"),
  dateRangeEnd: timestamp("date_range_end"),
  dateEntered: timestamp("date_entered").defaultNow(),
  details: jsonb("details"), // Type-specific fields stored as JSONB
  apiUrl: text("api_url"), // Legacy field for existing API sources
  apiKey: text("api_key"), // Legacy field for existing API sources
  config: jsonb("config"), // Legacy field for existing API sources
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

// Trend Boards for Collaboration Area
export const trendBoards = pgTable("trend_boards", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  creatorId: integer("creator_id").notNull().references(() => users.id),
  visibility: varchar("visibility", { length: 20 }).notNull().default("private"), // public/private
  likesCount: integer("likes_count").notNull().default(0),
  teamId: integer("team_id"), // nullable for future team functionality
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Junction table for board-trend relationships
export const boardTrends = pgTable("board_trends", {
  id: serial("id").primaryKey(),
  boardId: integer("board_id").notNull().references(() => trendBoards.id, { onDelete: "cascade" }),
  trendId: integer("trend_id").notNull().references(() => trends.id, { onDelete: "cascade" }),
  notes: text("notes"), // optional notes for this trend in the board
  addedAt: timestamp("added_at").defaultNow(),
});

// Board invitations for private boards
export const boardInvitations = pgTable("board_invitations", {
  id: serial("id").primaryKey(),
  boardId: integer("board_id").notNull().references(() => trendBoards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull().default("viewer"), // viewer/editor
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending/accepted/declined
  invitedBy: integer("invited_by").notNull().references(() => users.id),
  invitedAt: timestamp("invited_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
});

// Board likes for engagement
export const boardLikes = pgTable("board_likes", {
  id: serial("id").primaryKey(),
  boardId: integer("board_id").notNull().references(() => trendBoards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Board comments for collaboration
export const boardComments = pgTable("board_comments", {
  id: serial("id").primaryKey(),
  boardId: integer("board_id").notNull().references(() => trendBoards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notes table for quick notes and reminders
export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  dueDate: timestamp("due_date"),
  tagId: integer("tag_id").references(() => tags.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User API Keys for multi-source data integration and AI providers
export const userAPIKeys = pgTable("user_api_keys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // Data sources: 'reddit', 'google_trends', 'newsapi', 'twitter', 'custom'
  // AI providers: 'groq', 'openai', 'anthropic', 'google-gemini'
  apiType: text("api_type").notNull(),
  displayName: text("display_name").notNull(), // User-friendly name
  encryptedKey: text("encrypted_key").notNull(), // AES-256 encrypted API key
  enabled: boolean("enabled").default(true), // Toggle for enabling/disabling the API
  requestCount: integer("request_count").default(0), // Track usage
  lastUsed: timestamp("last_used"),
  metadata: jsonb("metadata"), // Additional config: endpoint URL for custom APIs, rate limits, model preferences, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Analysis Results
export const aiAnalyses = pgTable("ai_analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  trendId: integer("trend_id").references(() => trends.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // 'groq', 'openai', 'anthropic', 'google-gemini'
  insights: jsonb("insights").notNull(), // Full AI response with detailed insights
  summary: text("summary").notNull(), // AI-generated summary
  sentiment: text("sentiment"), // 'positive', 'negative', 'neutral', 'mixed'
  sentimentScore: decimal("sentiment_score", { precision: 3, scale: 2 }), // -1.0 to 1.0
  predictions: jsonb("predictions"), // Array of predictions with timeframes
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 0.0 to 1.0
  metadata: jsonb("metadata"), // Additional data: model used, tokens consumed, processing time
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
  description: true,
  notes: true,
  dateRangeStart: true,
  dateRangeEnd: true,
  details: true,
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

// Collaboration Area Insert Schemas
export const insertTrendBoardSchema = createInsertSchema(trendBoards).pick({
  title: true,
  description: true,
  creatorId: true,
  visibility: true,
  teamId: true,
});

export const insertBoardTrendSchema = createInsertSchema(boardTrends).pick({
  boardId: true,
  trendId: true,
  notes: true,
});

export const insertBoardInvitationSchema = createInsertSchema(boardInvitations).pick({
  boardId: true,
  userId: true,
  role: true,
  invitedBy: true,
});

export const insertBoardLikeSchema = createInsertSchema(boardLikes).pick({
  boardId: true,
  userId: true,
});

export const insertBoardCommentSchema = createInsertSchema(boardComments).pick({
  boardId: true,
  userId: true,
  content: true,
});

export const insertNoteSchema = createInsertSchema(notes).pick({
  userId: true,
  title: true,
  content: true,
  dueDate: true,
  tagId: true,
});

// Valid API types for data sources and AI providers
export const API_TYPES = {
  // Data sources
  REDDIT: 'reddit',
  GOOGLE_TRENDS: 'google_trends',
  NEWSAPI: 'newsapi',
  TWITTER: 'twitter',
  CUSTOM: 'custom',
  // AI providers
  GROQ: 'groq',
  OPENAI: 'openai',
  ANTHROPIC: 'anthropic',
  GOOGLE_GEMINI: 'google-gemini',
} as const;

export const AI_PROVIDER_TYPES = [
  API_TYPES.GROQ,
  API_TYPES.OPENAI,
  API_TYPES.ANTHROPIC,
  API_TYPES.GOOGLE_GEMINI,
] as const;

export const DATA_SOURCE_TYPES = [
  API_TYPES.REDDIT,
  API_TYPES.GOOGLE_TRENDS,
  API_TYPES.NEWSAPI,
  API_TYPES.TWITTER,
  API_TYPES.CUSTOM,
] as const;

export const insertUserAPIKeySchema = createInsertSchema(userAPIKeys)
  .omit({ id: true, createdAt: true, updatedAt: true, requestCount: true, lastUsed: true })
  .extend({
    apiType: z.enum([
      ...DATA_SOURCE_TYPES,
      ...AI_PROVIDER_TYPES,
    ] as [string, ...string[]]),
  });

export const insertAIAnalysisSchema = createInsertSchema(aiAnalyses).pick({
  userId: true,
  trendId: true,
  provider: true,
  insights: true,
  summary: true,
  sentiment: true,
  sentimentScore: true,
  predictions: true,
  confidence: true,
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

// Collaboration Area Types
export type TrendBoard = typeof trendBoards.$inferSelect;
export type InsertTrendBoard = z.infer<typeof insertTrendBoardSchema>;
export type BoardTrend = typeof boardTrends.$inferSelect;
export type InsertBoardTrend = z.infer<typeof insertBoardTrendSchema>;
export type BoardInvitation = typeof boardInvitations.$inferSelect;
export type InsertBoardInvitation = z.infer<typeof insertBoardInvitationSchema>;
export type BoardLike = typeof boardLikes.$inferSelect;
export type InsertBoardLike = z.infer<typeof insertBoardLikeSchema>;
export type BoardComment = typeof boardComments.$inferSelect;
export type InsertBoardComment = z.infer<typeof insertBoardCommentSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type UserAPIKey = typeof userAPIKeys.$inferSelect;
export type InsertUserAPIKey = z.infer<typeof insertUserAPIKeySchema>;
export type AIAnalysis = typeof aiAnalyses.$inferSelect;
export type InsertAIAnalysis = z.infer<typeof insertAIAnalysisSchema>;
