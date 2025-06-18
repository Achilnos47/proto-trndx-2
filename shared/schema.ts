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
  createdAt: timestamp("created_at").defaultNow(),
});

export const trends = pgTable("trends", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  category: text("category"),
  description: text("description"),
  source: text("source").notNull(), // 'reddit', 'manual', 'google_trends'
  sourceData: jsonb("source_data"), // Flexible data storage for different sources
  isActive: boolean("is_active").default(true),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trendData = pgTable("trend_data", {
  id: serial("id").primaryKey(),
  trendId: integer("trend_id").references(() => trends.id),
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  mentions: integer("mentions").default(0),
  sentiment: decimal("sentiment", { precision: 3, scale: 2 }), // -1 to 1
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata"),
});

export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'reddit', 'manual', 'api'
  config: jsonb("config"), // API keys, subreddit names, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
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
  category: true,
  description: true,
  source: true,
  sourceData: true,
  tags: true,
});

export const insertTrendDataSchema = createInsertSchema(trendData).pick({
  trendId: true,
  value: true,
  mentions: true,
  sentiment: true,
  metadata: true,
});

export const insertSourceSchema = createInsertSchema(sources).pick({
  userId: true,
  name: true,
  type: true,
  config: true,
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
export type Analytics = typeof analytics.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
