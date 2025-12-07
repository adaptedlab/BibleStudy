import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireAdmin } from "./auth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import {
  insertAnnouncementSchema,
  insertDevotionSchema,
  insertPrayerRequestSchema,
  insertDiscussionSchema,
  insertLessonSchema,
  insertPraiseReportSchema,
  insertCommentSchema,
  insertPushSubscriptionSchema,
  praiseReports,
  prayerRequests,
  comments,
} from "@shared/schema";
import { pushNotificationService, VAPID_PUBLIC_KEY } from "./pushNotifications";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { sanitizeUser } from "@shared/schema";

export async function registerApiRoutes(app: Express): Promise<void> {
  await setupAuth(app);

  app.get("/api/announcements", isAuthenticated, async (_req, res) => {
    try {
      const announcements = await storage.getAnnouncements();
      res.json(announcements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Failed to fetch announcements" });
    }
  });

  app.post("/api/announcements", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertAnnouncementSchema.parse({ ...req.body, authorId: userId });
      const announcement = await storage.createAnnouncement(data);
      
      const user = await storage.getUser(userId);
      const authorName = user ? `${user.firstName} ${user.lastName}`.trim() || "Someone" : "Someone";
      pushNotificationService.sendToAllUsers(
        {
          title: "New Announcement",
          body: `${authorName} posted: ${data.title}`,
          data: { url: "/announcements" }
        },
        userId
      );
      
      res.json(announcement);
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(400).json({ message: "Failed to create announcement" });
    }
  });

  app.delete("/api/announcements/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const { id } = req.params;
      const userId = req.authUser!.id;
      const user = await storage.getUser(userId);
      const announcement = await storage.getAnnouncement(id);
      
      if (!announcement) {
        return res.status(404).json({ message: "Announcement not found" });
      }
      
      if (announcement.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "You can only delete your own announcements" });
      }
      
      await storage.deleteAnnouncement(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting announcement:", error);
      res.status(500).json({ message: "Failed to delete announcement" });
    }
  });

  app.get("/api/devotions", isAuthenticated, async (_req, res) => {
    try {
      const devotions = await storage.getDevotions();
      res.json(devotions);
    } catch (error) {
      console.error("Error fetching devotions:", error);
      res.status(500).json({ message: "Failed to fetch devotions" });
    }
  });

  app.post("/api/devotions", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertDevotionSchema.parse({ ...req.body, authorId: userId });
      const devotion = await storage.createDevotion(data);
      
      const user = await storage.getUser(userId);
      const authorName = user ? `${user.firstName} ${user.lastName}`.trim() || "Someone" : "Someone";
      pushNotificationService.sendToAllUsers(
        {
          title: "New Devotion",
          body: `${authorName} shared: ${data.title}`,
          data: { url: "/devotions" }
        },
        userId
      );
      
      res.json(devotion);
    } catch (error) {
      console.error("Error creating devotion:", error);
      res.status(400).json({ message: "Failed to create devotion" });
    }
  });

  app.delete("/api/devotions/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const { id } = req.params;
      const userId = req.authUser!.id;
      const user = await storage.getUser(userId);
      const devotion = await storage.getDevotion(id);
      
      if (!devotion) {
        return res.status(404).json({ message: "Devotion not found" });
      }
      
      if (devotion.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "You can only delete your own devotions" });
      }
      
      await storage.deleteDevotion(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting devotion:", error);
      res.status(500).json({ message: "Failed to delete devotion" });
    }
  });

  app.get("/api/prayers", isAuthenticated, async (_req, res) => {
    try {
      const prayers = await storage.getPrayerRequests();
      res.json(prayers);
    } catch (error) {
      console.error("Error fetching prayer requests:", error);
      res.status(500).json({ message: "Failed to fetch prayer requests" });
    }
  });

  app.post("/api/prayers", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertPrayerRequestSchema.parse({ ...req.body, authorId: userId });
      const prayer = await storage.createPrayerRequest(data);
      
      const user = await storage.getUser(userId);
      const authorName = user ? `${user.firstName} ${user.lastName}`.trim() || "Someone" : "Someone";
      pushNotificationService.sendToAllUsers(
        {
          title: "New Prayer Request",
          body: `${authorName} needs prayer: ${data.title}`,
          data: { url: "/prayers" }
        },
        userId
      );
      
      res.json(prayer);
    } catch (error) {
      console.error("Error creating prayer request:", error);
      res.status(400).json({ message: "Failed to create prayer request" });
    }
  });

  app.patch("/api/prayers/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = { ...req.body };
      
      if (updateData.answeredAt) {
        updateData.answeredAt = new Date(updateData.answeredAt);
      }
      
      const prayer = await storage.updatePrayerRequest(id, updateData);
      res.json(prayer);
    } catch (error) {
      console.error("Error updating prayer request:", error);
      res.status(400).json({ message: "Failed to update prayer request" });
    }
  });

  app.delete("/api/prayers/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const { id } = req.params;
      const userId = req.authUser!.id;
      const user = await storage.getUser(userId);
      const prayer = await storage.getPrayerRequest(id);
      
      if (!prayer) {
        return res.status(404).json({ message: "Prayer request not found" });
      }
      
      if (prayer.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "You can only delete your own prayer requests" });
      }
      
      await storage.deletePrayerRequest(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting prayer request:", error);
      res.status(500).json({ message: "Failed to delete prayer request" });
    }
  });

  app.get("/api/discussions", isAuthenticated, async (_req, res) => {
    try {
      const discussions = await storage.getDiscussions();
      res.json(discussions);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      res.status(500).json({ message: "Failed to fetch discussions" });
    }
  });

  app.get("/api/discussions/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const discussion = await storage.getDiscussion(id);
      if (!discussion) {
        return res.status(404).json({ message: "Discussion not found" });
      }
      res.json(discussion);
    } catch (error) {
      console.error("Error fetching discussion:", error);
      res.status(500).json({ message: "Failed to fetch discussion" });
    }
  });

  app.post("/api/discussions", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertDiscussionSchema.parse({ ...req.body, authorId: userId });
      const discussion = await storage.createDiscussion(data);
      
      const user = await storage.getUser(userId);
      const authorName = user ? `${user.firstName} ${user.lastName}`.trim() || "Someone" : "Someone";
      pushNotificationService.sendToAllUsers(
        {
          title: "New Discussion",
          body: `${authorName} started: ${data.title}`,
          data: { url: "/discussions" }
        },
        userId
      );
      
      res.json(discussion);
    } catch (error) {
      console.error("Error creating discussion:", error);
      res.status(400).json({ message: "Failed to create discussion" });
    }
  });

  app.delete("/api/discussions/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const { id } = req.params;
      const userId = req.authUser!.id;
      const user = await storage.getUser(userId);
      const discussion = await storage.getDiscussion(id);
      
      if (!discussion) {
        return res.status(404).json({ message: "Discussion not found" });
      }
      
      if (discussion.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "You can only delete your own discussions" });
      }
      
      await storage.deleteDiscussion(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting discussion:", error);
      res.status(500).json({ message: "Failed to delete discussion" });
    }
  });

  app.get("/api/lessons", isAuthenticated, async (_req, res) => {
    try {
      const lessons = await storage.getLessons();
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get("/api/lessons/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const lesson = await storage.getLesson(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  app.post("/api/lessons", isAuthenticated, requireAdmin, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertLessonSchema.parse({ ...req.body, authorId: userId });
      const lesson = await storage.createLesson(data);
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(400).json({ message: "Failed to create lesson" });
    }
  });

  app.delete("/api/lessons/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteLesson(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });

  app.get("/api/praise-reports", isAuthenticated, async (_req, res) => {
    try {
      const reports = await storage.getPraiseReports();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching praise reports:", error);
      res.status(500).json({ message: "Failed to fetch praise reports" });
    }
  });

  app.post("/api/praise-reports", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertPraiseReportSchema.parse({ ...req.body, authorId: userId });
      const report = await storage.createPraiseReport(data);
      
      const user = await storage.getUser(userId);
      const authorName = user ? `${user.firstName} ${user.lastName}`.trim() || "Someone" : "Someone";
      pushNotificationService.sendToAllUsers(
        {
          title: "New Praise Report",
          body: `${authorName} shared: ${data.title}`,
          data: { url: "/praise" }
        },
        userId
      );
      
      res.json(report);
    } catch (error) {
      console.error("Error creating praise report:", error);
      res.status(400).json({ message: "Failed to create praise report" });
    }
  });

  app.delete("/api/praise-reports/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const { id } = req.params;
      const userId = req.authUser!.id;
      const user = await storage.getUser(userId);
      const report = await storage.getPraiseReport(id);
      
      if (!report) {
        return res.status(404).json({ message: "Praise report not found" });
      }
      
      if (report.authorId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "You can only delete your own praise reports" });
      }
      
      await storage.deletePraiseReport(id);
      res.sendStatus(204);
    } catch (error) {
      console.error("Error deleting praise report:", error);
      res.status(500).json({ message: "Failed to delete praise report" });
    }
  });

  app.post("/api/praise-reports/:id/like", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const { id } = req.params;
      
      const existingLike = await storage.getUserInteraction(userId, "praise", id, "like");
      
      if (existingLike) {
        await storage.deleteUserInteraction(existingLike.id);
        await db.update(praiseReports).set({ likeCount: sql`${praiseReports.likeCount} - 1` }).where(eq(praiseReports.id, id));
      } else {
        await storage.createUserInteraction({ userId, entityType: "praise", entityId: id, interactionType: "like" });
        await db.update(praiseReports).set({ likeCount: sql`${praiseReports.likeCount} + 1` }).where(eq(praiseReports.id, id));
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking praise report:", error);
      res.status(400).json({ message: "Failed to like praise report" });
    }
  });

  app.get("/api/comments/:entityType/:entityId", isAuthenticated, async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const commentsData = await storage.getComments(entityType, entityId);
      res.json(commentsData);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const data = insertCommentSchema.parse({ ...req.body, authorId: userId });
      const comment = await storage.createComment(data);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(400).json({ message: "Failed to create comment" });
    }
  });

  app.delete("/api/comments/:id", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const { id } = req.params;
      
      const [comment] = await db.select().from(comments).where(eq(comments.id, id));
      
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }
      
      const user = await storage.getUser(userId);
      const isAdmin = user?.isAdmin ?? false;
      
      if (comment.authorId !== userId && !isAdmin) {
        return res.status(403).json({ message: "You can only delete your own comments" });
      }
      
      await storage.deleteComment(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(400).json({ message: "Failed to delete comment" });
    }
  });

  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: Request, res) => {
    const userId = req.authUser?.id;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (_req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.get("/api/admin/users", isAuthenticated, requireAdmin, async (_req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users.map(sanitizeUser));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/admin/users/:id/ban", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.banUser(id);
      res.json({ message: "User banned successfully" });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });

  app.post("/api/admin/users/:id/unban", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.unbanUser(id);
      res.json({ message: "User unbanned successfully" });
    } catch (error) {
      console.error("Error unbanning user:", error);
      res.status(500).json({ message: "Failed to unban user" });
    }
  });

  app.delete("/api/admin/lessons/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteLesson(id);
      res.json({ message: "Lesson deleted successfully" });
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });

  app.delete("/api/admin/comments/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteComment(id);
      res.json({ message: "Comment deleted successfully" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });

  app.get("/api/push/vapid-public-key", (_req, res) => {
    console.log(`[VAPID] Serving public key, length: ${VAPID_PUBLIC_KEY ? VAPID_PUBLIC_KEY.length : 'UNDEFINED'}`);
    res.json({ publicKey: VAPID_PUBLIC_KEY });
  });

  app.post("/api/push/subscribe", isAuthenticated, async (req: Request, res) => {
    try {
      const userId = req.authUser!.id;
      const { endpoint, keys } = req.body;
      
      const subscription = insertPushSubscriptionSchema.parse({
        userId,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
      });

      await storage.createPushSubscription(subscription);
      res.json({ message: "Subscription created successfully" });
    } catch (error) {
      console.error("Error creating push subscription:", error);
      res.status(400).json({ message: "Failed to create subscription" });
    }
  });

  app.post("/api/push/unsubscribe", isAuthenticated, async (req, res) => {
    try {
      const { endpoint } = req.body;
      await storage.deletePushSubscriptionByEndpoint(endpoint);
      res.json({ message: "Subscription removed successfully" });
    } catch (error) {
      console.error("Error removing push subscription:", error);
      res.status(400).json({ message: "Failed to remove subscription" });
    }
  });

}

export async function registerRoutes(app: Express): Promise<Server> {
  await registerApiRoutes(app);
  const httpServer = createServer(app);
  return httpServer;
}
