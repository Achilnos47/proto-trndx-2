import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { hashPassword, verifyPassword, generateToken, verifyToken, extractTokenFromHeader } from "./services/auth";
import { redditService } from "./services/reddit";
import { analyticsService } from "./services/analytics";
import { googleTrendsService } from "./services/googleTrends";
import { hackerNewsService } from "./services/hackerNews";
import { githubService } from "./services/github";
import { performanceLogger, logger } from "./middleware/logger";
import { encryptAPIKey, decryptAPIKey, maskAPIKey } from "./utils/crypto";
import { initializeTrendAnalyzer, trendAnalyzer } from "./services/trend-analyzer";
import { batchAnalyzer } from "./services/batch-analyzer";
import { insertUserSchema, insertTrendSchema, insertSourceSchema, insertNotificationSchema, insertActivitySchema, insertTagSchema, insertTrendTagSchema, insertSourceTagSchema, insertUserAPIKeySchema } from "@shared/schema";
import { z } from "zod";
import { emailService } from "./services/email";
import { randomBytes } from "crypto";

// Auth middleware
function authenticateToken(req: Request, res: Response, next: Function) {
  const token = extractTokenFromHeader(req.headers.authorization);
  
  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }

  (req as any).user = payload;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize services
  initializeTrendAnalyzer(storage);

  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(userData.password);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken(user);
      
      // Add welcome activity
      await storage.addActivity({
        userId: user.id,
        type: "user_registered",
        description: "Welcome to TrndX! Your account has been created successfully.",
        metadata: { source: "system" },
      });

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          plan: user.plan,
          onboarded: user.onboarded,
        }, 
        token 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user);
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          plan: user.plan,
          onboarded: user.onboarded,
        }, 
        token 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  });

  app.post("/api/auth/forgot-password", async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(200).json({ message: "If an account exists with this email, a password reset link has been sent." });
      }

      const resetToken = randomBytes(32).toString('hex');
      const resetTokenExpiry = new Date(Date.now() + 3600000);

      await storage.updateUser(user.id, {
        resetToken,
        resetTokenExpiry,
      });

      await emailService.sendPasswordResetEmail({
        email: user.email,
        resetToken,
        username: user.username,
      });

      res.status(200).json({ message: "If an account exists with this email, a password reset link has been sent." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/reset-password", async (req: Request, res: Response) => {
    try {
      const { token, newPassword } = req.body;
      
      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      const user = await storage.getUserByResetToken(token);
      
      if (!user || !user.resetTokenExpiry) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      if (new Date() > new Date(user.resetTokenExpiry)) {
        return res.status(400).json({ message: "Reset token has expired" });
      }

      const hashedPassword = await hashPassword(newPassword);
      
      await storage.updateUser(user.id, {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      });

      await storage.addActivity({
        userId: user.id,
        type: "password_reset",
        description: "Password was reset successfully",
        metadata: { source: "system" },
      });

      res.status(200).json({ message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      logger.info('Fetching user profile', { userId });
      
      const user = await storage.getUser(userId);
      if (!user) {
        logger.warn('User not found', { userId });
        return res.status(404).json({ message: "User not found" });
      }

      logger.info('User profile fetched successfully', { userId, username: user.username });
      res.json({ 
        id: user.id, 
        username: user.username, 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        plan: user.plan,
        onboarded: user.onboarded,
      });
    } catch (error) {
      logger.error('Error fetching user profile', { error, userId: (req as any).user?.userId });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/auth/onboard", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const user = await storage.updateUser(userId, { onboarded: true });
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.addActivity({
        userId,
        type: "onboarding_completed",
        description: "Completed onboarding process",
        metadata: { source: "system" },
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Trends routes
  app.get("/api/trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const trends = await storage.getTrends(userId);
      res.json(trends);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      
      const trendData = {
        userId,
        name: req.body.name,
        searchTerm: req.body.searchTerm,
        description: req.body.description,
        category: req.body.category,
        source: req.body.source,
        dateRange: req.body.dateRange,
        trackingFrequency: req.body.trackingFrequency || 'daily',
        status: 'active',
        isActive: true
      };
      
      const trend = await storage.createTrend(trendData);
      
      // Handle tags
      if (req.body.tags && req.body.tags.length > 0) {
        for (const tagId of req.body.tags) {
          await storage.addTrendTag({ trendId: trend.id, tagId });
        }
      }

      await storage.addActivity({
        userId,
        type: "trend_created",
        description: `Created new trend: ${trend.name}`,
        metadata: { trendId: trend.id, source: trend.source },
      });

      res.json(trend);
    } catch (error) {
      console.error("Error creating trend:", error);
      res.status(500).json({ message: "Failed to create trend" });
    }
  });

  app.get("/api/trends/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const trend = await storage.getTrend(id);
      
      if (!trend) {
        return res.status(404).json({ message: "Trend not found" });
      }

      // Check ownership
      if (trend.userId !== (req as any).user.userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(trend);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/trends/:id/data", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 100;
      
      const trend = await storage.getTrend(id);
      if (!trend || trend.userId !== (req as any).user.userId) {
        return res.status(404).json({ message: "Trend not found" });
      }

      const data = await storage.getTrendData(id, limit);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/trends/:id/collect", authenticateToken, async (req: Request, res: Response) => {
    try {
      const trendId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const trend = await storage.getTrend(trendId);
      if (!trend || trend.userId !== userId) {
        return res.status(404).json({ message: "Trend not found" });
      }

      // Get user's API sources
      const sources = await storage.getSources(userId);
      const activeSources = sources.filter(s => s.isActive);
      
      if (activeSources.length === 0) {
        return res.status(400).json({ message: "No active data sources configured" });
      }

      // For now, use Reddit as primary source
      let trendData;
      if (trend.source === 'reddit') {
        const sourceData = trend.sourceData as any;
        trendData = await redditService.collectTrendData(
          trendId, 
          sourceData?.subreddit || 'all', 
          trend.searchTerm || trend.name
        );
      } else {
        return res.status(400).json({ message: "Data source not yet implemented" });
      }

      const savedData = await storage.addTrendData(trendData);
      
      await storage.addActivity({
        userId,
        type: "data_collected",
        description: `Collected data for trend: ${trend.name}`,
        metadata: { trendId, mentions: trendData.mentions },
      });

      res.json(savedData);
    } catch (error) {
      console.error('Data collection error:', error);
      res.status(500).json({ message: "Failed to collect trend data" });
    }
  });

  // AI Analysis endpoint - On-demand analysis
  app.post("/api/trends/:id/analyze", authenticateToken, async (req: Request, res: Response) => {
    try {
      const trendId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      // Verify trend exists and belongs to user
      const trend = await storage.getTrend(trendId);
      if (!trend || trend.userId !== userId) {
        return res.status(404).json({ message: "Trend not found" });
      }

      // Check AI usage limits
      const usageCheck = await storage.checkAIUsageLimit(userId);
      if (!usageCheck.allowed) {
        return res.status(403).json({ 
          message: `Monthly AI analysis limit reached (${usageCheck.limit} analyses). Upgrade to Premium for unlimited analyses or add your own AI provider key.`,
          used: usageCheck.used,
          limit: usageCheck.limit,
          resetDate: usageCheck.resetDate
        });
      }

      // Run trend analysis
      const result = await trendAnalyzer.analyzeTrend(userId, trendId);

      // Log activity
      await storage.addActivity({
        userId,
        type: "ai_analysis",
        description: `AI analysis completed for trend: ${trend.name}`,
        metadata: { 
          trendId, 
          provider: result.provider.type,
          isSubsidized: result.provider.isSubsidized
        },
      });

      res.json({
        analysis: result.analysis,
        provider: {
          type: result.provider.type,
          isSubsidized: result.provider.isSubsidized
        },
        analysisId: result.analysisId,
        usageRemaining: usageCheck.limit === -1 ? -1 : usageCheck.limit - (usageCheck.used + 1)
      });
    } catch (error) {
      console.error('AI analysis error:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to analyze trend";
      res.status(500).json({ message: errorMessage });
    }
  });

  // Analytics routes
  app.get("/api/trends/:id/analytics", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const period = (req.query.period as string) || '30d';
      
      const trend = await storage.getTrend(id);
      if (!trend || trend.userId !== (req as any).user.userId) {
        return res.status(404).json({ message: "Trend not found" });
      }

      const analytics = await storage.getAnalytics(id);
      const currentAnalytics = analytics.find(a => a.period === period);
      
      if (currentAnalytics) {
        res.json(currentAnalytics);
      } else {
        // Generate new analytics
        const hours = period === '1d' ? 24 : period === '7d' ? 168 : 720; // 30d
        const data = await storage.getTrendDataByPeriod(id, hours);
        
        const newAnalytics = await analyticsService.analyzetrend(id, data, period);
        const savedAnalytics = await storage.saveAnalytics(newAnalytics);
        
        res.json(savedAnalytics);
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Tags routes - Global tagging system
  app.get("/api/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const tags = await storage.getTags();
      res.json(tags);
    } catch (error) {
      console.error("Error fetching tags:", error);
      res.status(500).json({ message: "Failed to fetch tags" });
    }
  });

  app.post("/api/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const tagData = insertTagSchema.parse(req.body);
      const tag = await storage.createTag(tagData);
      res.status(201).json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating tag:", error);
      res.status(500).json({ message: "Failed to create tag" });
    }
  });

  app.put("/api/tags/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = insertTagSchema.partial().parse(req.body);
      const tag = await storage.updateTag(id, updateData);
      
      if (!tag) {
        return res.status(404).json({ message: "Tag not found" });
      }
      
      res.json(tag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error updating tag:", error);
      res.status(500).json({ message: "Failed to update tag" });
    }
  });

  app.delete("/api/tags/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTag(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Tag not found" });
      }
      
      res.json({ message: "Tag deleted successfully" });
    } catch (error) {
      console.error("Error deleting tag:", error);
      res.status(500).json({ message: "Failed to delete tag" });
    }
  });

  app.get("/api/tags/stats", authenticateToken, async (req: Request, res: Response) => {
    try {
      logger.info('Calculating tag statistics');
      const stats = await storage.getTagStats();
      logger.info('Tag statistics calculated', { stats });
      res.json(stats);
    } catch (error) {
      logger.error("Error fetching tag stats", { error });
      res.status(500).json({ message: "Failed to fetch tag statistics" });
    }
  });

  // Tag assignment routes
  app.post("/api/trends/:id/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const trendId = parseInt(req.params.id);
      const { tagId } = req.body;
      const userId = (req as any).user.userId;
      
      const trend = await storage.getTrend(trendId);
      if (!trend || trend.userId !== userId) {
        return res.status(404).json({ message: "Trend not found" });
      }
      
      const trendTag = await storage.addTrendTag({ trendId, tagId });
      res.status(201).json(trendTag);
    } catch (error) {
      console.error("Error adding trend tag:", error);
      res.status(500).json({ message: "Failed to add tag to trend" });
    }
  });

  app.delete("/api/trends/:trendId/tags/:tagId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const trendId = parseInt(req.params.trendId);
      const tagId = parseInt(req.params.tagId);
      const userId = (req as any).user.userId;
      
      const trend = await storage.getTrend(trendId);
      if (!trend || trend.userId !== userId) {
        return res.status(404).json({ message: "Trend not found" });
      }
      
      const removed = await storage.removeTrendTag(trendId, tagId);
      if (!removed) {
        return res.status(404).json({ message: "Tag assignment not found" });
      }
      
      res.json({ message: "Tag removed from trend" });
    } catch (error) {
      console.error("Error removing trend tag:", error);
      res.status(500).json({ message: "Failed to remove tag from trend" });
    }
  });

  app.get("/api/trends/:id/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const trendId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const trend = await storage.getTrend(trendId);
      if (!trend || trend.userId !== userId) {
        return res.status(404).json({ message: "Trend not found" });
      }
      
      const tags = await storage.getTrendTags(trendId);
      res.json(tags);
    } catch (error) {
      console.error("Error fetching trend tags:", error);
      res.status(500).json({ message: "Failed to fetch trend tags" });
    }
  });

  app.post("/api/sources/:id/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.id);
      const { tagId } = req.body;
      const userId = (req as any).user.userId;
      
      const source = await storage.getSource(sourceId);
      if (!source || source.userId !== userId) {
        return res.status(404).json({ message: "Source not found" });
      }
      
      const sourceTag = await storage.addSourceTag({ sourceId, tagId });
      res.status(201).json(sourceTag);
    } catch (error) {
      console.error("Error adding source tag:", error);
      res.status(500).json({ message: "Failed to add tag to source" });
    }
  });

  app.delete("/api/sources/:sourceId/tags/:tagId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.sourceId);
      const tagId = parseInt(req.params.tagId);
      const userId = (req as any).user.userId;
      
      const source = await storage.getSource(sourceId);
      if (!source || source.userId !== userId) {
        return res.status(404).json({ message: "Source not found" });
      }
      
      const removed = await storage.removeSourceTag(sourceId, tagId);
      if (!removed) {
        return res.status(404).json({ message: "Tag assignment not found" });
      }
      
      res.json({ message: "Tag removed from source" });
    } catch (error) {
      console.error("Error removing source tag:", error);
      res.status(500).json({ message: "Failed to remove tag from source" });
    }
  });

  app.get("/api/sources/:id/tags", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const source = await storage.getSource(sourceId);
      if (!source || source.userId !== userId) {
        return res.status(404).json({ message: "Source not found" });
      }
      
      const tags = await storage.getSourceTags(sourceId);
      res.json(tags);
    } catch (error) {
      console.error("Error fetching source tags:", error);
      res.status(500).json({ message: "Failed to fetch source tags" });
    }
  });

  // Note: Enhanced Sources API endpoints are defined later in the file (lines ~1100+)

  // Notifications routes
  app.get("/api/notifications", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/notifications/:id/read", authenticateToken, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.markNotificationRead(id);
      
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Activities routes
  app.get("/api/activities", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 50;
      const activities = await storage.getActivities(userId, limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      
      const trends = await storage.getTrends(userId);
      const sources = await storage.getSources(userId);
      
      const activeTrends = trends.filter(t => t.isActive).length;
      const hotTrends = Math.floor(activeTrends * 0.3);
      const activeSources = sources.filter(s => s.isActive).length;
      
      // Simple count without heavy data fetching
      const totalDataPoints = trends.length * 10; // Approximate

      res.json({
        activeTrends,
        hotTrends,
        activeSources,
        totalDataPoints,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Top trends
  app.get("/api/dashboard/top-trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const trends = await storage.getTrends(userId);
      
      const trendsWithData = await Promise.all(
        trends.slice(0, 10).map(async (trend) => {
          const data = await storage.getTrendData(trend.id, 24); // Last 24 data points
          const analytics = await storage.getAnalytics(trend.id);
          
          let momentum = 0;
          if (analytics.length > 0) {
            momentum = parseFloat(analytics[0].momentum || '0');
          }
          
          const totalMentions = data.reduce((sum, d) => sum + (d.mentions || 0), 0);
          
          return {
            ...trend,
            momentum,
            totalMentions,
          };
        })
      );

      // Sort by momentum (highest first)
      const topTrends = trendsWithData
        .sort((a, b) => b.momentum - a.momentum)
        .slice(0, 5);

      res.json(topTrends);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Recent AI analyses for dashboard
  app.get("/api/dashboard/ai-insights", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 5;
      
      // Get recent AI analyses for this user
      const analyses = await storage.getUserAIAnalyses(userId, limit);
      
      res.json(analyses);
    } catch (error) {
      logger.error("Error fetching AI insights:", error);
      res.status(500).json({ message: "Failed to fetch AI insights" });
    }
  });

  // Recent AI analyses with detailed info for Settings page
  app.get("/api/ai-analyses/recent", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      
      // Get recent AI analyses for this user
      const analyses = await storage.getUserAIAnalyses(userId, limit);
      
      // Enrich with trend names and AI provider information
      const enrichedAnalyses = await Promise.all(
        analyses.map(async (analysis) => {
          const trend = await storage.getTrend(analysis.trendId);
          return {
            id: analysis.id,
            trendId: analysis.trendId,
            trendName: trend?.name || 'Unknown Trend',
            aiProvider: analysis.metadata?.provider || 'groq',
            analyzedAt: analysis.createdAt,
            sentiment: analysis.sentiment,
          };
        })
      );
      
      res.json(enrichedAnalyses);
    } catch (error) {
      logger.error("Error fetching recent AI analyses:", error);
      res.status(500).json({ message: "Failed to fetch recent AI analyses" });
    }
  });

  // Get trending searches from Google Trends (for banner display)
  app.get("/api/trending-searches", authenticateToken, async (req: Request, res: Response) => {
    try {
      const region = (req.query.region as string) || 'US';
      
      const trendingSearches = await googleTrendsService.getDailyTrendingSearches(region);
      
      res.json({
        searches: trendingSearches,
        region,
        updatedAt: new Date().toISOString(),
        source: 'Google Trends'
      });
    } catch (error) {
      logger.error("Error fetching trending searches:", error);
      res.status(500).json({ message: "Failed to fetch trending searches" });
    }
  });

  // Get hot Reddit threads (smart hybrid: user subreddits or r/all)
  app.get("/api/reddit/hot-threads", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      
      // Check if user has any Reddit sources configured
      const userSources = await storage.getSourcesWithFilters(userId, { 
        type: 'Reddit',
        limit: 100
      });
      
      // Extract subreddit names from source details and deduplicate
      const subreddits: string[] = [];
      if (userSources.sources && userSources.sources.length > 0) {
        const subredditSet = new Set<string>();
        userSources.sources.forEach((source: any) => {
          if (source.details && source.details.subreddit) {
            subredditSet.add(source.details.subreddit);
          }
        });
        subreddits.push(...Array.from(subredditSet));
      }
      
      logger.info('Fetching Reddit hot threads', { 
        userId, 
        subredditsCount: subreddits.length,
        usingFallback: subreddits.length === 0
      });
      
      // Fetch hot threads (will use r/all if no subreddits)
      const hotThreads = await redditService.getHotThreads(subreddits, limit);
      
      res.json({
        threads: hotThreads,
        source: subreddits.length > 0 ? 'user_subreddits' : 'r/all',
        subredditsTracked: subreddits.length,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      logger.error("Error fetching hot Reddit threads:", error);
      res.status(500).json({ message: "Failed to fetch hot Reddit threads" });
    }
  });

  // Get momentum alerts for user's trends
  app.get("/api/trends/momentum-alerts", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      
      // Get user's active trends
      const userTrends = await storage.getTrends(userId);
      const activeTrends = userTrends.filter(t => t.isActive && t.status === 'active');
      
      if (activeTrends.length === 0) {
        return res.json({ 
          alerts: [],
          totalTrendsAnalyzed: 0,
          updatedAt: new Date().toISOString()
        });
      }
      
      // Get current analytics (last 24 hours)
      const currentAnalytics: any[] = [];
      const previousAnalytics: any[] = [];
      
      for (const trend of activeTrends) {
        const analytics = await storage.getAnalytics(trend.id);
        
        // Get the two most recent analytics entries for comparison
        if (analytics.length >= 2) {
          currentAnalytics.push(analytics[0]); // Most recent
          previousAnalytics.push(analytics[1]); // Previous
        }
      }
      
      // Analyze and generate alerts
      const { momentumAlertsService } = await import('./services/momentum-alerts');
      const alerts = momentumAlertsService.analyzeTrendAlerts(
        activeTrends,
        currentAnalytics,
        previousAnalytics
      );
      
      // Enhance alerts with messages
      const enrichedAlerts = alerts.map(alert => ({
        ...alert,
        message: momentumAlertsService.generateAlertMessage(alert)
      }));
      
      logger.info('Generated momentum alerts', { userId, alertsCount: enrichedAlerts.length });
      
      res.json({
        alerts: enrichedAlerts,
        totalTrendsAnalyzed: activeTrends.length,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      logger.error("Error generating momentum alerts:", { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      res.status(500).json({ message: "Failed to generate momentum alerts" });
    }
  });

  // Google Trends integration endpoints
  app.post("/api/google-trends/search", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { keyword, region, timeframe, category } = req.body;
      
      if (!keyword) {
        return res.status(400).json({ message: "Keyword is required" });
      }

      logger.info('Fetching Google Trends data', { keyword, region });
      
      const result = await googleTrendsService.getInterestOverTime({
        keyword,
        region: region || 'US',
        timeframe: timeframe || 'now 7-d',
        category: category || 0
      });

      res.json(result);
    } catch (error) {
      logger.error('Error fetching Google Trends data', { error });
      res.status(500).json({ message: "Failed to fetch Google Trends data" });
    }
  });

  app.post("/api/google-trends/create-source", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const { name, keyword, region, timeframe, category } = req.body;
      
      if (!name || !keyword) {
        return res.status(400).json({ message: "Name and keyword are required" });
      }

      const source = await storage.createSource({
        name,
        type: 'google-trends',
        userId,
        apiUrl: `https://trends.google.com/trends/explore?q=${encodeURIComponent(keyword)}`,
        apiKey: null,
        config: {
          keyword,
          region: region || 'US',
          timeframe: timeframe || 'now 7-d',
          category: category || 0
        }
      });

      await storage.addActivity({
        userId,
        type: "source_created",
        description: `Added Google Trends source: ${source.name}`,
        metadata: { sourceId: source.id, keyword, region },
      });

      res.json(source);
    } catch (error) {
      logger.error('Error creating Google Trends source', { error });
      res.status(500).json({ message: "Failed to create Google Trends source" });
    }
  });

  app.post("/api/google-trends/collect/:sourceId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.sourceId);
      const userId = (req as any).user.userId;
      
      const source = await storage.getSource(sourceId);
      if (!source || source.userId !== userId || source.type !== 'google-trends') {
        return res.status(404).json({ message: "Google Trends source not found" });
      }

      const config = source.config as any;
      logger.info('Collecting Google Trends data for source', { sourceId, config });

      const result = await googleTrendsService.getInterestOverTime({
        keyword: config.keyword,
        region: config.region || 'US',
        timeframe: config.timeframe || 'now 7-d',
        category: config.category || 0
      });

      // Create or find existing trend for this keyword
      const trends = await storage.getTrends(userId);
      let trend = trends.find(t => t.searchTerm === config.keyword && t.source === 'google-trends');
      
      if (!trend) {
        trend = await storage.createTrend({
          name: `Google Trends: ${config.keyword}`,
          searchTerm: config.keyword,
          category: 'google-trends',
          description: `Google Trends data for "${config.keyword}" in ${config.region}`,
          source: 'google-trends',
          sourceData: { sourceId, region: config.region },
          dateRange: { start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), end: new Date() },
          trackingFrequency: 'daily',
          status: 'active',
          userId
        });
      }

      // Convert Google Trends data to trend data points
      const trendDataPoints = await googleTrendsService.convertToTrendData(result, trend.id);
      
      // Save data points to database
      const savedDataPoints = [];
      for (const dataPoint of trendDataPoints) {
        const saved = await storage.addTrendData(dataPoint);
        savedDataPoints.push(saved);
      }

      logger.info('Google Trends data collected successfully', { 
        sourceId, 
        trendId: trend.id, 
        dataPoints: savedDataPoints.length 
      });

      res.json({
        message: "Google Trends data collected successfully",
        trend,
        dataPoints: savedDataPoints.length,
        source: result
      });
    } catch (error) {
      logger.error('Error collecting Google Trends data', { error });
      res.status(500).json({ message: "Failed to collect Google Trends data" });
    }
  });

  // Hacker News integration endpoints
  app.get("/api/hackernews/top-stories", async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 15;
      logger.info('Fetching Hacker News top stories', { limit });
      
      const stories = await hackerNewsService.getTopStories(limit);
      
      res.json(stories);
    } catch (error) {
      logger.error('Error fetching HN top stories', { error });
      res.status(500).json({ message: "Failed to fetch Hacker News stories" });
    }
  });

  // GitHub Trending integration endpoints
  app.get("/api/github/trending", async (req: Request, res: Response) => {
    try {
      const language = (req.query.language as string) || '';
      const since = (req.query.since as string) || 'daily';
      logger.info('Fetching GitHub trending repos', { language, since });
      
      const repos = await githubService.getTrendingRepos(language, since);
      
      res.json(repos);
    } catch (error) {
      logger.error('Error fetching GitHub trending repos', { error });
      res.status(500).json({ message: "Failed to fetch GitHub trending repositories" });
    }
  });

  // Cache statistics endpoint
  app.get("/api/cache/stats", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { getCacheStats } = await import('./middleware/cache');
      const stats = getCacheStats();
      res.json(stats);
    } catch (error) {
      logger.error('Error fetching cache stats', { error });
      res.status(500).json({ message: "Failed to fetch cache statistics" });
    }
  });

  // Collaboration Area - Trend Boards API
  app.get("/api/boards", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { visibility, sortBy, search, limit, offset } = req.query;
      const boards = await storage.getTrendBoards(
        undefined,
        visibility as string,
        sortBy as string,
        search as string,
        limit ? parseInt(limit as string) : 20,
        offset ? parseInt(offset as string) : 0
      );
      res.json(boards);
    } catch (error) {
      logger.error("Error fetching boards:", error);
      res.status(500).json({ message: "Failed to fetch boards" });
    }
  });

  app.post("/api/boards", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const boardData = { ...req.body, creatorId: userId };
      const board = await storage.createTrendBoard(boardData);
      res.status(201).json(board);
    } catch (error) {
      logger.error("Error creating board:", error);
      res.status(500).json({ message: "Failed to create board" });
    }
  });

  app.get("/api/boards/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canAccess = await storage.canAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const board = await storage.getTrendBoard(boardId);
      if (!board) {
        return res.status(404).json({ message: "Board not found" });
      }
      
      res.json(board);
    } catch (error) {
      logger.error("Error fetching board:", error);
      res.status(500).json({ message: "Failed to fetch board" });
    }
  });

  app.patch("/api/boards/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canEdit = await storage.canEditBoard(boardId, userId);
      if (!canEdit) {
        return res.status(403).json({ message: "Edit access denied" });
      }
      
      const board = await storage.updateTrendBoard(boardId, req.body);
      if (!board) {
        return res.status(404).json({ message: "Board not found" });
      }
      
      res.json(board);
    } catch (error) {
      logger.error("Error updating board:", error);
      res.status(500).json({ message: "Failed to update board" });
    }
  });

  app.delete("/api/boards/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const board = await storage.getTrendBoard(boardId);
      if (!board || board.creatorId !== userId) {
        return res.status(403).json({ message: "Delete access denied" });
      }
      
      const deleted = await storage.deleteTrendBoard(boardId);
      if (!deleted) {
        return res.status(404).json({ message: "Board not found" });
      }
      
      res.json({ message: "Board deleted successfully" });
    } catch (error) {
      logger.error("Error deleting board:", error);
      res.status(500).json({ message: "Failed to delete board" });
    }
  });

  // Board Trends
  app.get("/api/boards/:id/trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canAccess = await storage.canAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const trends = await storage.getBoardTrends(boardId);
      res.json(trends);
    } catch (error) {
      logger.error("Error fetching board trends:", error);
      res.status(500).json({ message: "Failed to fetch board trends" });
    }
  });

  app.post("/api/boards/:id/trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canEdit = await storage.canEditBoard(boardId, userId);
      if (!canEdit) {
        return res.status(403).json({ message: "Edit access denied" });
      }
      
      const boardTrend = await storage.addTrendToBoard({
        boardId,
        trendId: req.body.trendId,
        notes: req.body.notes
      });
      
      res.status(201).json(boardTrend);
    } catch (error) {
      logger.error("Error adding trend to board:", error);
      res.status(500).json({ message: "Failed to add trend to board" });
    }
  });

  app.delete("/api/boards/:boardId/trends/:trendId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.boardId);
      const trendId = parseInt(req.params.trendId);
      const userId = (req as any).user.userId;
      
      const canEdit = await storage.canEditBoard(boardId, userId);
      if (!canEdit) {
        return res.status(403).json({ message: "Edit access denied" });
      }
      
      const removed = await storage.removeTrendFromBoard(boardId, trendId);
      if (!removed) {
        return res.status(404).json({ message: "Trend not found in board" });
      }
      
      res.json({ message: "Trend removed from board" });
    } catch (error) {
      logger.error("Error removing trend from board:", error);
      res.status(500).json({ message: "Failed to remove trend from board" });
    }
  });

  // Board Invitations
  app.post("/api/boards/:id/invite", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canEdit = await storage.canEditBoard(boardId, userId);
      if (!canEdit) {
        return res.status(403).json({ message: "Invite access denied" });
      }
      
      const invitation = await storage.createBoardInvitation({
        boardId,
        userId: req.body.userId,
        role: req.body.role || 'viewer',
        invitedBy: userId
      });
      
      res.status(201).json(invitation);
    } catch (error) {
      logger.error("Error creating invitation:", error);
      res.status(500).json({ message: "Failed to create invitation" });
    }
  });

  app.patch("/api/invitations/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const invitationId = parseInt(req.params.id);
      const { status } = req.body;
      
      const invitation = await storage.updateInvitationStatus(invitationId, status);
      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }
      
      res.json(invitation);
    } catch (error) {
      logger.error("Error updating invitation:", error);
      res.status(500).json({ message: "Failed to update invitation" });
    }
  });

  app.get("/api/boards/:id/collaborators", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canAccess = await storage.canAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const collaborators = await storage.getBoardCollaborators(boardId);
      res.json(collaborators);
    } catch (error) {
      logger.error("Error fetching collaborators:", error);
      res.status(500).json({ message: "Failed to fetch collaborators" });
    }
  });

  // Board Likes
  app.post("/api/boards/:id/like", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const liked = await storage.toggleBoardLike({ boardId, userId });
      const likesCount = await storage.getBoardLikes(boardId);
      
      res.json({ liked, likesCount });
    } catch (error) {
      logger.error("Error toggling board like:", error);
      res.status(500).json({ message: "Failed to toggle board like" });
    }
  });

  // Board Comments
  app.get("/api/boards/:id/comments", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canAccess = await storage.canAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const comments = await storage.getBoardComments(boardId);
      res.json(comments);
    } catch (error) {
      logger.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/boards/:id/comments", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      const canAccess = await storage.canAccessBoard(boardId, userId);
      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const comment = await storage.addBoardComment({
        boardId,
        userId,
        content: req.body.content
      });
      
      res.status(201).json(comment);
    } catch (error) {
      logger.error("Error adding comment:", error);
      res.status(500).json({ message: "Failed to add comment" });
    }
  });

  // User Invitations
  app.get("/api/my-invitations", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const invitations = await storage.getBoardInvitations(userId);
      res.json(invitations);
    } catch (error) {
      logger.error("Error fetching user invitations:", error);
      res.status(500).json({ message: "Failed to fetch invitations" });
    }
  });

  // Enhanced Sources API endpoints
  app.get("/api/sources", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const { 
        search, 
        type, 
        tag, 
        sortBy, 
        sortOrder, 
        page = "1", 
        limit = "20" 
      } = req.query;

      const filters = {
        search: search as string,
        type: type as string,
        tagId: tag && tag !== "all" ? parseInt(tag as string) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      };

      const result = await storage.getSourcesWithFilters(userId, filters);
      
      // Seed default sources for new users
      if (result.total === 0) {
        await storage.seedDefaultSources(userId);
        const newResult = await storage.getSourcesWithFilters(userId, filters);
        res.json(newResult);
      } else {
        res.json(result);
      }
    } catch (error) {
      logger.error('Error fetching sources:', error);
      res.status(500).json({ message: "Failed to fetch sources" });
    }
  });

  app.post("/api/sources", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      
      logger.info('Creating source with data:', { body: req.body, userId });
      
      // Validate required fields
      if (!req.body.name || !req.body.type) {
        logger.error('Missing required fields:', { name: req.body.name, type: req.body.type });
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: [{ code: "invalid_type", path: ["name", "type"], message: "Name and type are required" }] 
        });
      }

      const sourceData = {
        name: req.body.name,
        type: req.body.type,
        description: req.body.description || '',
        notes: req.body.notes || '',
        userId,
        dateRangeStart: req.body.dateRangeStart && req.body.dateRangeStart.trim() ? new Date(req.body.dateRangeStart) : undefined,
        dateRangeEnd: req.body.dateRangeEnd && req.body.dateRangeEnd.trim() ? new Date(req.body.dateRangeEnd) : undefined,
        details: req.body.details || {},
        tagIds: req.body.tagIds || []
      };

      logger.info('Processed source data:', sourceData);

      const source = await storage.createSourceWithTags(sourceData);
      
      await storage.addActivity({
        userId,
        type: "source_created",
        description: `Created new source: ${source.name}`,
        metadata: { sourceId: source.id, type: source.type },
      });
      
      res.status(201).json(source);
    } catch (error) {
      logger.error('Error creating source:', { error: error.message, stack: error.stack });
      
      // Handle validation errors
      if (error instanceof Error && error.message.includes('validation')) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: [{ code: "validation_error", message: error.message }] 
        });
      }
      
      res.status(500).json({ message: "Failed to create source" });
    }
  });

  app.get("/api/sources/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.id);
      const source = await storage.getSourceWithTags(sourceId);
      
      if (!source) {
        return res.status(404).json({ message: "Source not found" });
      }

      res.json(source);
    } catch (error) {
      logger.error('Error fetching source:', error);
      res.status(500).json({ message: "Failed to fetch source" });
    }
  });

  app.patch("/api/sources/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.id);
      const updateData = {
        ...req.body,
        dateRangeStart: req.body.dateRangeStart ? new Date(req.body.dateRangeStart) : undefined,
        dateRangeEnd: req.body.dateRangeEnd ? new Date(req.body.dateRangeEnd) : undefined
      };

      const source = await storage.updateSourceWithTags(sourceId, updateData);
      res.json(source);
    } catch (error) {
      logger.error('Error updating source:', error);
      res.status(500).json({ message: "Failed to update source" });
    }
  });

  app.delete("/api/sources/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const sourceId = parseInt(req.params.id);
      const success = await storage.deleteSource(sourceId);
      
      if (!success) {
        return res.status(404).json({ message: "Source not found" });
      }

      res.json({ message: "Source deleted successfully" });
    } catch (error) {
      logger.error('Error deleting source:', error);
      res.status(500).json({ message: "Failed to delete source" });
    }
  });

  app.post("/api/sources/bulk-delete", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "Invalid source IDs" });
      }

      const success = await storage.bulkDeleteSources(ids);
      
      if (!success) {
        return res.status(500).json({ message: "Failed to delete sources" });
      }

      res.json({ message: `${ids.length} sources deleted successfully` });
    } catch (error) {
      logger.error('Error bulk deleting sources:', error);
      res.status(500).json({ message: "Failed to delete sources" });
    }
  });

  // Analytics endpoints for Sources
  app.get("/api/sources/analytics/top-reddit", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const { limit = "5" } = req.query;
      
      const sources = await storage.getTopRedditSources(userId, parseInt(limit as string));
      res.json(sources);
    } catch (error) {
      logger.error('Error fetching top Reddit sources:', error);
      res.status(500).json({ message: "Failed to fetch top Reddit sources" });
    }
  });

  app.get("/api/sources/analytics/top-keywords", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const { limit = "5" } = req.query;
      
      const sources = await storage.getTopKeywordSources(userId, parseInt(limit as string));
      res.json(sources);
    } catch (error) {
      logger.error('Error fetching top keyword sources:', error);
      res.status(500).json({ message: "Failed to fetch top keyword sources" });
    }
  });

  // Dashboard Analytics API endpoints for graphs using real data
  app.get("/api/dashboard/tag-usage", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const tagUsage = await storage.getTagUsageStats(userId);
      res.json(tagUsage);
    } catch (error) {
      logger.error("Error fetching tag usage stats:", error);
      res.status(500).json({ message: "Failed to fetch tag usage statistics" });
    }
  });

  app.get("/api/dashboard/keyword-analysis", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const keywordData = await storage.getKeywordAnalysis(userId);
      res.json(keywordData);
    } catch (error) {
      logger.error("Error fetching keyword analysis:", error);
      res.status(500).json({ message: "Failed to fetch keyword analysis" });
    }
  });

  app.get("/api/dashboard/source-distribution", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const sourceDistribution = await storage.getSourceDistribution(userId);
      res.json(sourceDistribution);
    } catch (error) {
      logger.error("Error fetching source distribution:", error);
      res.status(500).json({ message: "Failed to fetch source distribution" });
    }
  });

  // Notes API routes
  app.get("/api/notes", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const { 
        search, 
        tagId, 
        sortBy = 'createdAt', 
        sortOrder = 'desc', 
        page = "1", 
        limit = "20" 
      } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
      const notes = await storage.getNotes(
        userId, 
        parseInt(limit as string), 
        offset, 
        sortBy as string, 
        sortOrder as string,
        tagId ? parseInt(tagId as string) : undefined,
        search as string
      );
      
      res.json(notes);
    } catch (error) {
      logger.error('Error fetching notes:', error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post("/api/notes", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const noteData = {
        ...req.body,
        userId,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null
      };

      const note = await storage.createNote(noteData);
      res.status(201).json(note);
    } catch (error) {
      logger.error('Error creating note:', error);
      res.status(500).json({ message: "Failed to create note" });
    }
  });

  app.get("/api/notes/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const noteId = parseInt(req.params.id);
      const note = await storage.getNote(noteId);
      
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      
      res.json(note);
    } catch (error) {
      logger.error('Error fetching note:', error);
      res.status(500).json({ message: "Failed to fetch note" });
    }
  });

  app.patch("/api/notes/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const noteId = parseInt(req.params.id);
      const updates = {
        ...req.body,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null
      };

      const note = await storage.updateNote(noteId, updates);
      
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      
      res.json(note);
    } catch (error) {
      logger.error('Error updating note:', error);
      res.status(500).json({ message: "Failed to update note" });
    }
  });

  app.delete("/api/notes/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const noteId = parseInt(req.params.id);
      const success = await storage.deleteNote(noteId);
      
      if (!success) {
        return res.status(404).json({ message: "Note not found" });
      }
      
      res.json({ message: "Note deleted successfully" });
    } catch (error) {
      logger.error('Error deleting note:', error);
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  app.get("/api/notes/stats", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const stats = await storage.getNotesStats(userId);
      res.json(stats);
    } catch (error) {
      logger.error('Error fetching notes stats:', error);
      res.status(500).json({ message: "Failed to fetch notes stats" });
    }
  });

  // User API Keys Management routes
  app.get("/api/user-api-keys", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const apiKeys = await storage.getUserAPIKeys(userId);
      
      // Decrypt and mask API keys for display
      const maskedKeys = apiKeys.map(key => ({
        ...key,
        apiKey: maskAPIKey(decryptAPIKey(key.encryptedKey)),
        encryptedKey: undefined // Don't send encrypted key to client
      }));
      
      res.json(maskedKeys);
    } catch (error) {
      logger.error('Error fetching user API keys:', error);
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  app.post("/api/user-api-keys", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Tier enforcement: FREE users can only have 1 API key
      if (user.plan === 'FREE') {
        const existingKeys = await storage.getUserAPIKeys(userId);
        if (existingKeys.length >= 1) {
          return res.status(403).json({ 
            message: "Free users can only connect 1 API. Upgrade to Premium for unlimited API integrations.",
            requiresUpgrade: true
          });
        }
      }
      
      // Validate and encrypt the API key
      const { apiType, displayName, apiKey, metadata } = req.body;
      
      if (!apiType || !displayName || !apiKey) {
        return res.status(400).json({ message: "Missing required fields: apiType, displayName, apiKey" });
      }
      
      // Encrypt the API key before storing
      const encryptedKey = encryptAPIKey(apiKey);
      
      const newKey = await storage.createUserAPIKey({
        userId,
        apiType,
        displayName,
        encryptedKey,
        enabled: true,
        metadata: metadata || {}
      });
      
      // Return masked version
      res.status(201).json({
        ...newKey,
        apiKey: maskAPIKey(apiKey),
        encryptedKey: undefined
      });
    } catch (error) {
      logger.error('Error creating API key:', error);
      res.status(500).json({ message: "Failed to create API key" });
    }
  });

  app.patch("/api/user-api-keys/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const keyId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      // Verify ownership
      const existingKey = await storage.getUserAPIKey(keyId);
      if (!existingKey || existingKey.userId !== userId) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      // Update fields (displayName, enabled, metadata)
      const { displayName, enabled, metadata, apiKey } = req.body;
      const updates: any = {};
      
      if (displayName !== undefined) updates.displayName = displayName;
      if (enabled !== undefined) updates.enabled = enabled;
      if (metadata !== undefined) updates.metadata = metadata;
      if (apiKey !== undefined) updates.encryptedKey = encryptAPIKey(apiKey);
      
      const updatedKey = await storage.updateUserAPIKey(keyId, updates);
      
      if (!updatedKey) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      res.json({
        ...updatedKey,
        apiKey: maskAPIKey(decryptAPIKey(updatedKey.encryptedKey)),
        encryptedKey: undefined
      });
    } catch (error) {
      logger.error('Error updating API key:', error);
      res.status(500).json({ message: "Failed to update API key" });
    }
  });

  app.delete("/api/user-api-keys/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const keyId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      
      // Verify ownership
      const existingKey = await storage.getUserAPIKey(keyId);
      if (!existingKey || existingKey.userId !== userId) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      const success = await storage.deleteUserAPIKey(keyId);
      
      if (!success) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      res.json({ message: "API key deleted successfully" });
    } catch (error) {
      logger.error('Error deleting API key:', error);
      res.status(500).json({ message: "Failed to delete API key" });
    }
  });

  app.post("/api/user-api-keys/:id/toggle", authenticateToken, async (req: Request, res: Response) => {
    try {
      const keyId = parseInt(req.params.id);
      const userId = (req as any).user.userId;
      const { enabled } = req.body;
      
      // Verify ownership
      const existingKey = await storage.getUserAPIKey(keyId);
      if (!existingKey || existingKey.userId !== userId) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      const success = await storage.toggleUserAPIKey(keyId, enabled);
      
      if (!success) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      res.json({ message: `API key ${enabled ? 'enabled' : 'disabled'} successfully`, enabled });
    } catch (error) {
      logger.error('Error toggling API key:', error);
      res.status(500).json({ message: "Failed to toggle API key" });
    }
  });

  // Multi-API Trend Search endpoint
  app.get("/api/trends/search/:keyword", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const keyword = req.params.keyword;
      const apiTypes = req.query.apiTypes ? (req.query.apiTypes as string).split(',') : undefined;
      const timeframe = req.query.timeframe as string | undefined;
      const skipCache = req.query.skipCache === 'true';

      logger.info(`Multi-API search request for keyword: ${keyword}`, { userId, apiTypes, timeframe, skipCache });

      // Track monthly usage for all users, enforce limits for FREE tier
      const user = await storage.getUser(userId);
      const now = new Date();
      const currentPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      // Get monthly usage from user metadata
      const userMetadata = (user?.metadata as any) || {};
      const monthlyUsage = userMetadata.monthlyUsage || { period: currentPeriod, count: 0 };
      
      // Reset if new month
      if (monthlyUsage.period !== currentPeriod) {
        monthlyUsage.period = currentPeriod;
        monthlyUsage.count = 0;
        logger.info(`Reset monthly usage for user ${userId} for period ${currentPeriod}`);
      }
      
      // Enforce limits for FREE tier only
      const FREE_TIER_MONTHLY_LIMIT = 50;
      if (user?.plan === 'FREE' && monthlyUsage.count >= FREE_TIER_MONTHLY_LIMIT) {
        return res.status(403).json({ 
          message: `Free tier search limit reached (${FREE_TIER_MONTHLY_LIMIT} searches/month). Upgrade to Premium for unlimited searches.`,
          limit: FREE_TIER_MONTHLY_LIMIT,
          used: monthlyUsage.count,
          period: currentPeriod,
        });
      }
      
      // Increment monthly usage for all users
      monthlyUsage.count++;
      
      // Update user metadata
      await storage.updateUser(userId, {
        metadata: { ...userMetadata, monthlyUsage },
      });

      // Import orchestrator dynamically to avoid circular dependencies
      const { createOrchestrator } = await import('./services/api-orchestrator');
      const orchestrator = createOrchestrator(storage, userId);

      // Search across all enabled APIs
      const results = await orchestrator.searchKeyword(keyword, {
        apiTypes,
        timeframe,
        skipCache,
      });

      logger.info(`Multi-API search completed for keyword: ${keyword}`, { 
        userId, 
        sourceCount: results.aggregate.sourceCount,
        totalVolume: results.aggregate.totalVolume,
      });

      res.json(results);
    } catch (error: any) {
      logger.error('Multi-API search error:', error);
      res.status(500).json({ 
        message: error.message || "Failed to search trends across APIs",
        error: error.toString(),
      });
    }
  });

  // Test API connection endpoint
  app.post("/api/user-api-keys/:id/test", authenticateToken, async (req: Request, res: Response) => {
    try {
      const keyId = parseInt(req.params.id);
      const userId = (req as any).user.userId;

      logger.info(`Testing API connection for key: ${keyId}`, { userId });

      const { createOrchestrator } = await import('./services/api-orchestrator');
      const orchestrator = createOrchestrator(storage, userId);

      const result = await orchestrator.testAPIConnection(keyId);

      res.json(result);
    } catch (error: any) {
      logger.error('API connection test error:', error);
      res.status(500).json({ 
        success: false,
        message: error.message || "Failed to test API connection",
      });
    }
  });

  // Get monthly usage stats
  app.get("/api/usage/monthly", authenticateToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const user = await storage.getUser(userId);
      
      const now = new Date();
      const currentPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      // Read from user.monthlyUsage column (not metadata)
      const monthlyUsage = (user?.monthlyUsage as any) || { period: currentPeriod, searches: 0, aiAnalyses: 0 };
      
      // Reset if new month and persist the reset
      if (monthlyUsage.period !== currentPeriod) {
        monthlyUsage.period = currentPeriod;
        monthlyUsage.searches = 0;
        monthlyUsage.aiAnalyses = 0;
        
        // Persist the reset
        await storage.updateUser(userId, {
          monthlyUsage,
        });
        
        logger.info(`Persisted monthly usage reset for user ${userId} for period ${currentPeriod}`);
      }
      
      const FREE_TIER_MONTHLY_LIMIT = 50;
      const FREE_TIER_AI_LIMIT = 10;
      
      res.json({
        period: currentPeriod,
        used: monthlyUsage.searches || 0,
        limit: user?.plan === 'FREE' ? FREE_TIER_MONTHLY_LIMIT : null,
        remaining: user?.plan === 'FREE' ? Math.max(0, FREE_TIER_MONTHLY_LIMIT - (monthlyUsage.searches || 0)) : null,
        plan: user?.plan || 'FREE',
        aiAnalyses: {
          used: monthlyUsage.aiAnalyses || 0,
          limit: user?.plan === 'FREE' ? FREE_TIER_AI_LIMIT : null,
          remaining: user?.plan === 'FREE' ? Math.max(0, FREE_TIER_AI_LIMIT - (monthlyUsage.aiAnalyses || 0)) : null,
        },
      });
    } catch (error: any) {
      logger.error('Failed to get monthly usage:', error);
      res.status(500).json({ message: "Failed to get usage stats" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket Server for Real-time Collaboration
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws',
    verifyClient: (info) => {
      // Basic WebSocket connection verification
      return true;
    }
  });

  // Store active connections by board ID and user ID
  const boardConnections = new Map<number, Map<number, WebSocket>>();
  const userConnections = new Map<number, { ws: WebSocket; user: any; boardId?: number }>();

  // WebSocket message types
  interface WSMessage {
    type: 'join_board' | 'leave_board' | 'board_update' | 'comment_added' | 'trend_added' | 'trend_removed' | 'presence_update' | 'like_toggled';
    boardId?: number;
    data?: any;
    userId?: number;
    timestamp?: string;
  }

  // Broadcast message to all users in a specific board
  const broadcastToBoard = (boardId: number, message: WSMessage, excludeUserId?: number) => {
    const boardUsers = boardConnections.get(boardId);
    if (boardUsers) {
      boardUsers.forEach((ws, userId) => {
        if (userId !== excludeUserId && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(message));
        }
      });
    }
  };

  // Handle WebSocket connections
  wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection established');

    // Parse token from query parameters for authentication
    const url = new URL(req.url!, 'http://localhost');
    const token = url.searchParams.get('token');
    
    let authenticatedUser = null;
    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        authenticatedUser = payload;
        userConnections.set(payload.userId, { ws, user: payload });
        console.log(`User ${payload.userId} connected via WebSocket`);
      }
    }

    ws.on('message', async (data) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        
        if (!authenticatedUser) {
          ws.send(JSON.stringify({ type: 'error', message: 'Authentication required' }));
          return;
        }

        switch (message.type) {
          case 'join_board':
            if (message.boardId) {
              // Verify user can access this board
              const canAccess = await storage.canAccessBoard(message.boardId, authenticatedUser.userId);
              if (canAccess) {
                // Add user to board connections
                if (!boardConnections.has(message.boardId)) {
                  boardConnections.set(message.boardId, new Map());
                }
                boardConnections.get(message.boardId)!.set(authenticatedUser.userId, ws);
                
                // Update user connection info
                const userConn = userConnections.get(authenticatedUser.userId);
                if (userConn) {
                  userConn.boardId = message.boardId;
                }

                // Broadcast presence update to other board members
                broadcastToBoard(message.boardId, {
                  type: 'presence_update',
                  data: {
                    userId: authenticatedUser.userId,
                    username: authenticatedUser.username,
                    action: 'joined'
                  },
                  timestamp: new Date().toISOString()
                }, authenticatedUser.userId);

                ws.send(JSON.stringify({ 
                  type: 'join_board_success', 
                  boardId: message.boardId,
                  timestamp: new Date().toISOString()
                }));
              } else {
                ws.send(JSON.stringify({ type: 'error', message: 'Access denied to board' }));
              }
            }
            break;

          case 'leave_board':
            if (message.boardId && userConnections.has(authenticatedUser.userId)) {
              // Remove user from board connections
              const boardUsers = boardConnections.get(message.boardId);
              if (boardUsers) {
                boardUsers.delete(authenticatedUser.userId);
                if (boardUsers.size === 0) {
                  boardConnections.delete(message.boardId);
                }
              }

              // Update user connection info
              const userConn = userConnections.get(authenticatedUser.userId);
              if (userConn) {
                userConn.boardId = undefined;
              }

              // Broadcast presence update to other board members
              broadcastToBoard(message.boardId, {
                type: 'presence_update',
                data: {
                  userId: authenticatedUser.userId,
                  username: authenticatedUser.username,
                  action: 'left'
                },
                timestamp: new Date().toISOString()
              }, authenticatedUser.userId);
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      if (authenticatedUser) {
        const userConn = userConnections.get(authenticatedUser.userId);
        if (userConn && userConn.boardId) {
          // Broadcast user leaving the board
          broadcastToBoard(userConn.boardId, {
            type: 'presence_update',
            data: {
              userId: authenticatedUser.userId,
              username: authenticatedUser.username,
              action: 'disconnected'
            },
            timestamp: new Date().toISOString()
          }, authenticatedUser.userId);

          // Remove from board connections
          const boardUsers = boardConnections.get(userConn.boardId);
          if (boardUsers) {
            boardUsers.delete(authenticatedUser.userId);
            if (boardUsers.size === 0) {
              boardConnections.delete(userConn.boardId);
            }
          }
        }
        
        userConnections.delete(authenticatedUser.userId);
        console.log(`User ${authenticatedUser.userId} disconnected from WebSocket`);
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // Enhanced collaboration API endpoints with real-time broadcasting
  
  // Real-time board comment creation
  app.post("/api/boards/:boardId/comments", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.boardId);
      const userId = (req as any).user.userId;
      
      const comment = await storage.createBoardComment({
        boardId,
        userId,
        content: req.body.content
      });

      // Broadcast new comment to all board members
      broadcastToBoard(boardId, {
        type: 'comment_added',
        data: {
          comment,
          user: { 
            id: userId, 
            username: (req as any).user.username 
          }
        },
        timestamp: new Date().toISOString()
      });

      res.status(201).json(comment);
    } catch (error) {
      logger.error("Error creating board comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Real-time trend addition to board
  app.post("/api/boards/:boardId/trends", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.boardId);
      const userId = (req as any).user.userId;
      
      const boardTrend = await storage.addTrendToBoard({
        boardId,
        trendId: req.body.trendId,
        notes: req.body.notes
      });

      // Get trend details for broadcasting
      const trend = await storage.getTrend(req.body.trendId);

      // Broadcast trend addition to all board members
      broadcastToBoard(boardId, {
        type: 'trend_added',
        data: {
          boardTrend,
          trend,
          addedBy: {
            id: userId,
            username: (req as any).user.username
          }
        },
        timestamp: new Date().toISOString()
      });

      res.status(201).json(boardTrend);
    } catch (error) {
      logger.error("Error adding trend to board:", error);
      res.status(500).json({ message: "Failed to add trend to board" });
    }
  });

  // Real-time trend removal from board
  app.delete("/api/boards/:boardId/trends/:trendId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.boardId);
      const trendId = parseInt(req.params.trendId);
      const userId = (req as any).user.userId;
      
      const removed = await storage.removeTrendFromBoard(boardId, trendId);
      
      if (removed) {
        // Broadcast trend removal to all board members
        broadcastToBoard(boardId, {
          type: 'trend_removed',
          data: {
            trendId,
            removedBy: {
              id: userId,
              username: (req as any).user.username
            }
          },
          timestamp: new Date().toISOString()
        });

        res.json({ message: "Trend removed from board" });
      } else {
        res.status(404).json({ message: "Trend not found on board" });
      }
    } catch (error) {
      logger.error("Error removing trend from board:", error);
      res.status(500).json({ message: "Failed to remove trend from board" });
    }
  });

  // Real-time board like toggling (duplicate endpoint - can be removed or merged with line 1340)
  app.post("/api/boards/:boardId/like", authenticateToken, async (req: Request, res: Response) => {
    try {
      const boardId = parseInt(req.params.boardId);
      const userId = (req as any).user.userId;
      
      const liked = await storage.toggleBoardLike({ boardId, userId });
      const likesCount = await storage.getBoardLikes(boardId);

      // Broadcast like toggle to all board members
      broadcastToBoard(boardId, {
        type: 'like_toggled',
        data: {
          liked,
          userId,
          username: (req as any).user.username
        },
        timestamp: new Date().toISOString()
      });

      res.json({ liked, likesCount });
    } catch (error) {
      logger.error("Error toggling board like:", error);
      res.status(500).json({ message: "Failed to toggle board like" });
    }
  });

  // AI Analysis Test Endpoint
  app.post("/api/ai/test", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { groqService, GroqAPIError, GroqParseError, GroqValidationError } = await import("./services/groq-service");
      
      // Sample trend data for testing
      const sampleTrendData = {
        name: req.body.name || "Artificial Intelligence in Healthcare",
        searchTerm: req.body.searchTerm || "AI healthcare",
        category: req.body.category || "Technology",
        description: req.body.description || "Testing AI-powered trend analysis",
        recentData: req.body.recentData || [
          {
            title: "AI revolutionizes medical diagnostics",
            content: "New AI system can detect diseases with 95% accuracy",
            value: "1250",
            mentions: 450,
            sentiment: "positive",
            source: "reddit",
            publishedAt: new Date()
          },
          {
            title: "Concerns about AI in healthcare privacy",
            content: "Experts raise questions about patient data security",
            value: "780",
            mentions: 320,
            sentiment: "negative",
            source: "reddit",
            publishedAt: new Date()
          }
        ]
      };

      // Analyze the trend
      const analysis = await groqService.analyzeTrend(sampleTrendData);

      res.json({
        success: true,
        analysis,
        input: sampleTrendData
      });
    } catch (error) {
      logger.error("Error testing Groq service:", error);
      
      // Differentiate error types and provide appropriate status codes
      if (error instanceof Error) {
        const { GroqAPIError, GroqParseError, GroqValidationError } = await import("./services/groq-service");
        
        if (error.constructor.name === 'GroqAPIError') {
          const groqError = error as InstanceType<typeof GroqAPIError>;
          return res.status(groqError.statusCode || 502).json({
            success: false,
            errorType: 'API_ERROR',
            message: 'Groq API request failed',
            details: error.message,
            statusCode: groqError.statusCode
          });
        }
        
        if (error.constructor.name === 'GroqParseError') {
          const parseError = error as InstanceType<typeof GroqParseError>;
          return res.status(500).json({
            success: false,
            errorType: 'PARSE_ERROR',
            message: 'Failed to parse AI response',
            details: error.message,
            rawResponse: parseError.rawResponse?.substring(0, 500) // Truncate for security
          });
        }
        
        if (error.constructor.name === 'GroqValidationError') {
          const validationError = error as InstanceType<typeof GroqValidationError>;
          return res.status(422).json({
            success: false,
            errorType: 'VALIDATION_ERROR',
            message: 'AI response validation failed',
            details: error.message,
            validationErrors: validationError.validationErrors.errors
          });
        }
      }
      
      // Generic error fallback
      res.status(500).json({ 
        success: false,
        errorType: 'UNKNOWN_ERROR',
        message: "Failed to test AI analysis",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Batch AI Analysis Trigger Endpoint (for ops/admin use only)
  // Requires X-Admin-Secret header matching ADMIN_SECRET environment variable
  app.post("/api/ai/batch/trigger", async (req: Request, res: Response) => {
    try {
      // SECURITY: Require admin secret to be configured
      const expectedSecret = process.env.ADMIN_SECRET;
      if (!expectedSecret) {
        logger.error('ADMIN_SECRET environment variable not configured');
        return res.status(503).json({ 
          message: "Admin operations unavailable. Server configuration required."
        });
      }

      // SECURITY: Require admin secret for batch trigger (no regular user access)
      const adminSecret = req.headers['x-admin-secret'];
      
      if (!adminSecret || adminSecret !== expectedSecret) {
        logger.warn(`Unauthorized batch trigger attempt from ${req.ip}`);
        return res.status(403).json({ 
          message: "Access denied. Admin authorization required."
        });
      }

      logger.info(`Manual batch analysis triggered by authorized admin`);
      
      // Get batch analyzer status
      const status = batchAnalyzer.getStatus();
      if (status.isRunning) {
        return res.status(429).json({ 
          message: "Batch analysis is already running",
          status
        });
      }

      // Run batch analysis
      const result = await batchAnalyzer.runBatchAnalysis();
      
      res.json({
        success: true,
        result,
        message: `Batch analysis complete. Processed: ${result.processed}, Failed: ${result.failed}, Skipped: ${result.skipped}`
      });
    } catch (error) {
      logger.error("Error running batch analysis:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to run batch analysis",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get batch analyzer status
  app.get("/api/ai/batch/status", authenticateToken, async (req: Request, res: Response) => {
    try {
      const status = batchAnalyzer.getStatus();
      res.json(status);
    } catch (error) {
      logger.error("Error getting batch analyzer status:", error);
      res.status(500).json({ message: "Failed to get batch analyzer status" });
    }
  });

  console.log('WebSocket server initialized for real-time collaboration');
  
  return httpServer;
}
