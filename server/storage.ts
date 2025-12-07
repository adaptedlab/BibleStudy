// From blueprint:javascript_log_in_with_replit (user operations)
import {
  users,
  announcements,
  devotions,
  prayerRequests,
  discussions,
  lessons,
  praiseReports,
  comments,
  userInteractions,
  pushSubscriptions,
  type User,
  type UpsertUser,
  type Announcement,
  type InsertAnnouncement,
  type Devotion,
  type InsertDevotion,
  type PrayerRequest,
  type InsertPrayerRequest,
  type Discussion,
  type InsertDiscussion,
  type Lesson,
  type InsertLesson,
  type PraiseReport,
  type InsertPraiseReport,
  type Comment,
  type InsertComment,
  type UserInteraction,
  type InsertUserInteraction,
  type PushSubscription,
  type InsertPushSubscription,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Announcement operations
  getAnnouncements(): Promise<Announcement[]>;
  getAnnouncement(id: string): Promise<Announcement | undefined>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  
  // Devotion operations
  getDevotions(): Promise<Devotion[]>;
  getDevotion(id: string): Promise<Devotion | undefined>;
  createDevotion(devotion: InsertDevotion): Promise<Devotion>;
  
  // Prayer Request operations
  getPrayerRequests(): Promise<PrayerRequest[]>;
  getPrayerRequest(id: string): Promise<PrayerRequest | undefined>;
  createPrayerRequest(prayer: InsertPrayerRequest): Promise<PrayerRequest>;
  updatePrayerRequest(id: string, data: Partial<InsertPrayerRequest>): Promise<PrayerRequest | undefined>;
  
  // Discussion operations
  getDiscussions(): Promise<Discussion[]>;
  getDiscussion(id: string): Promise<Discussion | undefined>;
  createDiscussion(discussion: InsertDiscussion): Promise<Discussion>;
  
  // Lesson operations
  getLessons(): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, data: Partial<InsertLesson>): Promise<Lesson | undefined>;
  deleteLesson(id: string): Promise<void>;
  
  // Praise Report operations
  getPraiseReports(): Promise<PraiseReport[]>;
  createPraiseReport(report: InsertPraiseReport): Promise<PraiseReport>;
  
  // Comment operations
  getComments(entityType: string, entityId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  
  // User Interaction operations
  getUserInteraction(userId: string, entityType: string, entityId: string, interactionType: string): Promise<UserInteraction | undefined>;
  createUserInteraction(interaction: InsertUserInteraction): Promise<UserInteraction>;
  deleteUserInteraction(id: string): Promise<void>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  banUser(id: string): Promise<void>;
  unbanUser(id: string): Promise<void>;
  
  // Push Subscription operations
  getPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription>;
  deletePushSubscription(id: string): Promise<void>;
  deletePushSubscriptionByEndpoint(endpoint: string): Promise<void>;
  getAllUsersWithPushSubscriptions(): Promise<string[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Separate id from other user data to avoid updating primary key
    const { id, ...updateData } = userData;

    // First try to find existing user by ID if provided
    if (id) {
      const existingById = await db.select().from(users).where(eq(users.id, id));
      if (existingById.length > 0) {
        // Update existing user by ID (without changing the ID itself)
        const [user] = await db
          .update(users)
          .set({
            ...updateData,
            updatedAt: new Date(),
          })
          .where(eq(users.id, id))
          .returning();
        return user;
      }
    }

    // Check if email already exists (for different ID)
    if (userData.email) {
      const existingByEmail = await db.select().from(users).where(eq(users.email, userData.email));
      if (existingByEmail.length > 0) {
        // Update existing user by email (without changing the ID)
        const [user] = await db
          .update(users)
          .set({
            ...updateData,
            updatedAt: new Date(),
          })
          .where(eq(users.email, userData.email))
          .returning();
        return user;
      }
    }

    // No existing user found, insert new one
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Announcement operations
  async getAnnouncements(): Promise<any[]> {
    const results = await db
      .select({
        id: announcements.id,
        title: announcements.title,
        content: announcements.content,
        authorId: announcements.authorId,
        attachmentCount: announcements.attachmentCount,
        createdAt: announcements.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(announcements)
      .leftJoin(users, eq(announcements.authorId, users.id))
      .orderBy(desc(announcements.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async getAnnouncement(id: string): Promise<Announcement | undefined> {
    const [announcement] = await db.select().from(announcements).where(eq(announcements.id, id));
    return announcement;
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [created] = await db.insert(announcements).values(announcement).returning();
    return created;
  }

  async deleteAnnouncement(id: string): Promise<void> {
    await db.delete(announcements).where(eq(announcements.id, id));
  }

  // Devotion operations
  async getDevotions(): Promise<any[]> {
    const results = await db
      .select({
        id: devotions.id,
        title: devotions.title,
        verse: devotions.verse,
        verseReference: devotions.verseReference,
        content: devotions.content,
        authorId: devotions.authorId,
        likeCount: devotions.likeCount,
        createdAt: devotions.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(devotions)
      .leftJoin(users, eq(devotions.authorId, users.id))
      .orderBy(desc(devotions.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async getDevotion(id: string): Promise<Devotion | undefined> {
    const [devotion] = await db.select().from(devotions).where(eq(devotions.id, id));
    return devotion;
  }

  async createDevotion(devotion: InsertDevotion): Promise<Devotion> {
    const [created] = await db.insert(devotions).values(devotion).returning();
    return created;
  }

  async deleteDevotion(id: string): Promise<void> {
    await db.delete(devotions).where(eq(devotions.id, id));
  }

  // Prayer Request operations
  async getPrayerRequests(): Promise<any[]> {
    const results = await db
      .select({
        id: prayerRequests.id,
        title: prayerRequests.title,
        description: prayerRequests.description,
        category: prayerRequests.category,
        status: prayerRequests.status,
        testimony: prayerRequests.testimony,
        authorId: prayerRequests.authorId,
        prayerCount: prayerRequests.prayerCount,
        commentCount: prayerRequests.commentCount,
        createdAt: prayerRequests.createdAt,
        answeredAt: prayerRequests.answeredAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(prayerRequests)
      .leftJoin(users, eq(prayerRequests.authorId, users.id))
      .orderBy(desc(prayerRequests.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async getPrayerRequest(id: string): Promise<PrayerRequest | undefined> {
    const [prayer] = await db.select().from(prayerRequests).where(eq(prayerRequests.id, id));
    return prayer;
  }

  async createPrayerRequest(prayer: InsertPrayerRequest): Promise<PrayerRequest> {
    const [created] = await db.insert(prayerRequests).values(prayer).returning();
    return created;
  }

  async updatePrayerRequest(id: string, data: Partial<InsertPrayerRequest>): Promise<PrayerRequest | undefined> {
    const [updated] = await db
      .update(prayerRequests)
      .set(data)
      .where(eq(prayerRequests.id, id))
      .returning();
    return updated;
  }

  async deletePrayerRequest(id: string): Promise<void> {
    await db.delete(prayerRequests).where(eq(prayerRequests.id, id));
  }

  // Discussion operations
  async getDiscussions(): Promise<any[]> {
    const results = await db
      .select({
        id: discussions.id,
        title: discussions.title,
        content: discussions.content,
        category: discussions.category,
        authorId: discussions.authorId,
        likeCount: discussions.likeCount,
        replyCount: discussions.replyCount,
        lastReplyAt: discussions.lastReplyAt,
        lastReplyAuthorId: discussions.lastReplyAuthorId,
        createdAt: discussions.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(discussions)
      .leftJoin(users, eq(discussions.authorId, users.id))
      .orderBy(desc(discussions.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async getDiscussion(id: string): Promise<any | undefined> {
    const results = await db
      .select({
        id: discussions.id,
        title: discussions.title,
        content: discussions.content,
        category: discussions.category,
        authorId: discussions.authorId,
        likeCount: discussions.likeCount,
        replyCount: discussions.replyCount,
        lastReplyAt: discussions.lastReplyAt,
        lastReplyAuthorId: discussions.lastReplyAuthorId,
        createdAt: discussions.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(discussions)
      .leftJoin(users, eq(discussions.authorId, users.id))
      .where(eq(discussions.id, id));

    if (results.length === 0) return undefined;

    const row = results[0];
    return {
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    };
  }

  async createDiscussion(discussion: InsertDiscussion): Promise<Discussion> {
    const [created] = await db.insert(discussions).values(discussion).returning();
    return created;
  }

  async deleteDiscussion(id: string): Promise<void> {
    await db.delete(discussions).where(eq(discussions.id, id));
  }

  // Lesson operations
  async getLessons(): Promise<Lesson[]> {
    return await db.select().from(lessons).orderBy(desc(lessons.createdAt));
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [created] = await db.insert(lessons).values(lesson).returning();
    return created;
  }

  async updateLesson(id: string, data: Partial<InsertLesson>): Promise<Lesson | undefined> {
    const [updated] = await db
      .update(lessons)
      .set(data)
      .where(eq(lessons.id, id))
      .returning();
    return updated;
  }

  async deleteLesson(id: string): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  // Comment operations
  async getComments(entityType: string, entityId: string): Promise<any[]> {
    const results = await db
      .select({
        id: comments.id,
        content: comments.content,
        authorId: comments.authorId,
        entityType: comments.entityType,
        entityId: comments.entityId,
        createdAt: comments.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(and(eq(comments.entityType, entityType), eq(comments.entityId, entityId)))
      .orderBy(desc(comments.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [created] = await db.insert(comments).values(comment).returning();
    
    // Increment comment count on the prayer request
    if (comment.entityType === "prayer") {
      await db
        .update(prayerRequests)
        .set({ commentCount: sql`${prayerRequests.commentCount} + 1` })
        .where(eq(prayerRequests.id, comment.entityId));
    }
    
    // Increment reply count on the discussion
    if (comment.entityType === "discussion") {
      await db
        .update(discussions)
        .set({ 
          replyCount: sql`${discussions.replyCount} + 1`,
          lastReplyAt: created.createdAt,
          lastReplyAuthorId: created.authorId
        })
        .where(eq(discussions.id, comment.entityId));
    }
    
    return created;
  }

  // User Interaction operations
  async getUserInteraction(
    userId: string,
    entityType: string,
    entityId: string,
    interactionType: string
  ): Promise<UserInteraction | undefined> {
    const [interaction] = await db
      .select()
      .from(userInteractions)
      .where(
        and(
          eq(userInteractions.userId, userId),
          eq(userInteractions.entityType, entityType),
          eq(userInteractions.entityId, entityId),
          eq(userInteractions.interactionType, interactionType)
        )
      );
    return interaction;
  }

  async createUserInteraction(interaction: InsertUserInteraction): Promise<UserInteraction> {
    const [created] = await db.insert(userInteractions).values(interaction).returning();
    return created;
  }

  async deleteUserInteraction(id: string): Promise<void> {
    await db.delete(userInteractions).where(eq(userInteractions.id, id));
  }

  // Praise Report operations
  async getPraiseReports(): Promise<any[]> {
    const results = await db
      .select({
        id: praiseReports.id,
        title: praiseReports.title,
        content: praiseReports.content,
        authorId: praiseReports.authorId,
        likeCount: praiseReports.likeCount,
        createdAt: praiseReports.createdAt,
        authorFirstName: users.firstName,
        authorLastName: users.lastName,
        authorEmail: users.email,
        authorProfileImageUrl: users.profileImageUrl,
      })
      .from(praiseReports)
      .leftJoin(users, eq(praiseReports.authorId, users.id))
      .orderBy(desc(praiseReports.createdAt));

    return results.map(row => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl,
      },
    }));
  }

  async getPraiseReport(id: string): Promise<PraiseReport | undefined> {
    const [report] = await db.select().from(praiseReports).where(eq(praiseReports.id, id));
    return report;
  }

  async createPraiseReport(report: InsertPraiseReport): Promise<PraiseReport> {
    const [created] = await db.insert(praiseReports).values(report).returning();
    return created;
  }

  async deletePraiseReport(id: string): Promise<void> {
    await db.delete(praiseReports).where(eq(praiseReports.id, id));
  }

  async deleteComment(id: string): Promise<void> {
    // Get the comment first to know which entity to update
    const [comment] = await db.select().from(comments).where(eq(comments.id, id));
    
    if (comment) {
      // Delete the comment
      await db.delete(comments).where(eq(comments.id, id));
      
      // Decrement comment count on the prayer request (clamp at 0 for SQLite compatibility)
      if (comment.entityType === "prayer") {
        await db
          .update(prayerRequests)
          .set({ commentCount: sql`CASE WHEN ${prayerRequests.commentCount} - 1 < 0 THEN 0 ELSE ${prayerRequests.commentCount} - 1 END` })
          .where(eq(prayerRequests.id, comment.entityId));
      }
      
      // Decrement reply count on the discussion (clamp at 0 for SQLite compatibility)
      if (comment.entityType === "discussion") {
        // Find the most recent remaining comment for this discussion
        const [latestComment] = await db
          .select()
          .from(comments)
          .where(and(eq(comments.entityType, "discussion"), eq(comments.entityId, comment.entityId)))
          .orderBy(desc(comments.createdAt))
          .limit(1);
        
        // Update discussion with decremented count and latest comment info
        await db
          .update(discussions)
          .set({ 
            replyCount: sql`CASE WHEN ${discussions.replyCount} - 1 < 0 THEN 0 ELSE ${discussions.replyCount} - 1 END`,
            lastReplyAt: latestComment ? latestComment.createdAt : null,
            lastReplyAuthorId: latestComment ? latestComment.authorId : null
          })
          .where(eq(discussions.id, comment.entityId));
      }
    }
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async banUser(id: string): Promise<void> {
    await db.update(users).set({ status: "banned" }).where(eq(users.id, id));
  }

  async unbanUser(id: string): Promise<void> {
    await db.update(users).set({ status: "active" }).where(eq(users.id, id));
  }

  // Push Subscription operations
  async getPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    return await db
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, userId));
  }

  async createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription> {
    // First check if this endpoint already exists
    const existing = await db
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.endpoint, subscription.endpoint));
    
    if (existing.length > 0) {
      return existing[0];
    }

    const [created] = await db.insert(pushSubscriptions).values(subscription).returning();
    return created;
  }

  async deletePushSubscription(id: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, id));
  }

  async deletePushSubscriptionByEndpoint(endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }

  async getAllUsersWithPushSubscriptions(): Promise<string[]> {
    const results = await db
      .selectDistinct({ userId: pushSubscriptions.userId })
      .from(pushSubscriptions);
    return results.map(r => r.userId);
  }
}

export const storage = new DatabaseStorage();
