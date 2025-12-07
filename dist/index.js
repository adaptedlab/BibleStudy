var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  announcements: () => announcements,
  comments: () => comments,
  devotions: () => devotions,
  discussions: () => discussions,
  insertAnnouncementSchema: () => insertAnnouncementSchema,
  insertCommentSchema: () => insertCommentSchema,
  insertDevotionSchema: () => insertDevotionSchema,
  insertDiscussionSchema: () => insertDiscussionSchema,
  insertLessonSchema: () => insertLessonSchema,
  insertPraiseReportSchema: () => insertPraiseReportSchema,
  insertPrayerRequestSchema: () => insertPrayerRequestSchema,
  insertPushSubscriptionSchema: () => insertPushSubscriptionSchema,
  insertUserInteractionSchema: () => insertUserInteractionSchema,
  lessons: () => lessons,
  praiseReports: () => praiseReports,
  prayerRequests: () => prayerRequests,
  pushSubscriptions: () => pushSubscriptions,
  sessions: () => sessions,
  userInteractions: () => userInteractions,
  users: () => users
});
import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").notNull().default(false),
  status: text("status").notNull().default("active"),
  // active or banned
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  attachmentCount: integer("attachment_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true
});
var devotions = pgTable("devotions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  verse: text("verse").notNull(),
  verseReference: text("verse_reference").notNull(),
  content: text("content").notNull(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertDevotionSchema = createInsertSchema(devotions).omit({
  id: true,
  createdAt: true,
  likeCount: true
});
var prayerRequests = pgTable("prayer_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category"),
  status: text("status").notNull().default("active"),
  // active or answered
  testimony: text("testimony"),
  authorId: varchar("author_id").notNull().references(() => users.id),
  prayerCount: integer("prayer_count").default(0),
  commentCount: integer("comment_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  answeredAt: timestamp("answered_at")
});
var insertPrayerRequestSchema = createInsertSchema(prayerRequests).omit({
  id: true,
  createdAt: true,
  prayerCount: true,
  commentCount: true,
  answeredAt: true
});
var discussions = pgTable("discussions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  likeCount: integer("like_count").default(0),
  replyCount: integer("reply_count").default(0),
  lastReplyAt: timestamp("last_reply_at"),
  lastReplyAuthorId: varchar("last_reply_author_id"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertDiscussionSchema = createInsertSchema(discussions).omit({
  id: true,
  createdAt: true,
  likeCount: true,
  replyCount: true,
  lastReplyAt: true,
  lastReplyAuthorId: true
});
var lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  fileCount: integer("file_count").default(1),
  fileUrls: text("file_urls").array(),
  tags: text("tags").array(),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true
});
var praiseReports = pgTable("praise_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertPraiseReportSchema = createInsertSchema(praiseReports).omit({
  id: true,
  createdAt: true,
  likeCount: true
});
var comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  // Polymorphic relationship
  entityType: text("entity_type").notNull(),
  // prayer, discussion, etc.
  entityId: varchar("entity_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true
});
var userInteractions = pgTable("user_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  entityType: text("entity_type").notNull(),
  // devotion, prayer, discussion
  entityId: varchar("entity_id").notNull(),
  interactionType: text("interaction_type").notNull(),
  // like, pray, save
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertUserInteractionSchema = createInsertSchema(userInteractions).omit({
  id: true,
  createdAt: true
});
var pushSubscriptions = pgTable("push_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({
  id: true,
  createdAt: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, and } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations - mandatory for Replit Auth
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  // Announcement operations
  async getAnnouncements() {
    const results = await db.select({
      id: announcements.id,
      title: announcements.title,
      content: announcements.content,
      authorId: announcements.authorId,
      attachmentCount: announcements.attachmentCount,
      createdAt: announcements.createdAt,
      authorFirstName: users.firstName,
      authorLastName: users.lastName,
      authorEmail: users.email,
      authorProfileImageUrl: users.profileImageUrl
    }).from(announcements).leftJoin(users, eq(announcements.authorId, users.id)).orderBy(desc(announcements.createdAt));
    return results.map((row) => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl
      }
    }));
  }
  async getAnnouncement(id) {
    const [announcement] = await db.select().from(announcements).where(eq(announcements.id, id));
    return announcement;
  }
  async createAnnouncement(announcement) {
    const [created] = await db.insert(announcements).values(announcement).returning();
    return created;
  }
  // Devotion operations
  async getDevotions() {
    const results = await db.select({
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
      authorProfileImageUrl: users.profileImageUrl
    }).from(devotions).leftJoin(users, eq(devotions.authorId, users.id)).orderBy(desc(devotions.createdAt));
    return results.map((row) => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl
      }
    }));
  }
  async getDevotion(id) {
    const [devotion] = await db.select().from(devotions).where(eq(devotions.id, id));
    return devotion;
  }
  async createDevotion(devotion) {
    const [created] = await db.insert(devotions).values(devotion).returning();
    return created;
  }
  // Prayer Request operations
  async getPrayerRequests() {
    const results = await db.select({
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
      authorProfileImageUrl: users.profileImageUrl
    }).from(prayerRequests).leftJoin(users, eq(prayerRequests.authorId, users.id)).orderBy(desc(prayerRequests.createdAt));
    return results.map((row) => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl
      }
    }));
  }
  async getPrayerRequest(id) {
    const [prayer] = await db.select().from(prayerRequests).where(eq(prayerRequests.id, id));
    return prayer;
  }
  async createPrayerRequest(prayer) {
    const [created] = await db.insert(prayerRequests).values(prayer).returning();
    return created;
  }
  async updatePrayerRequest(id, data) {
    const [updated] = await db.update(prayerRequests).set(data).where(eq(prayerRequests.id, id)).returning();
    return updated;
  }
  // Discussion operations
  async getDiscussions() {
    const results = await db.select({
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
      authorProfileImageUrl: users.profileImageUrl
    }).from(discussions).leftJoin(users, eq(discussions.authorId, users.id)).orderBy(desc(discussions.createdAt));
    return results.map((row) => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl
      }
    }));
  }
  async getDiscussion(id) {
    const [discussion] = await db.select().from(discussions).where(eq(discussions.id, id));
    return discussion;
  }
  async createDiscussion(discussion) {
    const [created] = await db.insert(discussions).values(discussion).returning();
    return created;
  }
  // Lesson operations
  async getLessons() {
    return await db.select().from(lessons).orderBy(desc(lessons.createdAt));
  }
  async getLesson(id) {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }
  async createLesson(lesson) {
    const [created] = await db.insert(lessons).values(lesson).returning();
    return created;
  }
  async updateLesson(id, data) {
    const [updated] = await db.update(lessons).set(data).where(eq(lessons.id, id)).returning();
    return updated;
  }
  // Comment operations
  async getComments(entityType, entityId) {
    return await db.select().from(comments).where(and(eq(comments.entityType, entityType), eq(comments.entityId, entityId))).orderBy(desc(comments.createdAt));
  }
  async createComment(comment) {
    const [created] = await db.insert(comments).values(comment).returning();
    return created;
  }
  // User Interaction operations
  async getUserInteraction(userId, entityType, entityId, interactionType) {
    const [interaction] = await db.select().from(userInteractions).where(
      and(
        eq(userInteractions.userId, userId),
        eq(userInteractions.entityType, entityType),
        eq(userInteractions.entityId, entityId),
        eq(userInteractions.interactionType, interactionType)
      )
    );
    return interaction;
  }
  async createUserInteraction(interaction) {
    const [created] = await db.insert(userInteractions).values(interaction).returning();
    return created;
  }
  async deleteUserInteraction(id) {
    await db.delete(userInteractions).where(eq(userInteractions.id, id));
  }
  async deleteLesson(id) {
    await db.delete(lessons).where(eq(lessons.id, id));
  }
  // Praise Report operations
  async getPraiseReports() {
    const results = await db.select({
      id: praiseReports.id,
      title: praiseReports.title,
      content: praiseReports.content,
      authorId: praiseReports.authorId,
      likeCount: praiseReports.likeCount,
      createdAt: praiseReports.createdAt,
      authorFirstName: users.firstName,
      authorLastName: users.lastName,
      authorEmail: users.email,
      authorProfileImageUrl: users.profileImageUrl
    }).from(praiseReports).leftJoin(users, eq(praiseReports.authorId, users.id)).orderBy(desc(praiseReports.createdAt));
    return results.map((row) => ({
      ...row,
      author: {
        firstName: row.authorFirstName,
        lastName: row.authorLastName,
        email: row.authorEmail,
        profileImageUrl: row.authorProfileImageUrl
      }
    }));
  }
  async createPraiseReport(report) {
    const [created] = await db.insert(praiseReports).values(report).returning();
    return created;
  }
  async deleteComment(id) {
    await db.delete(comments).where(eq(comments.id, id));
  }
  async getAllUsers() {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }
  async banUser(id) {
    await db.update(users).set({ status: "banned" }).where(eq(users.id, id));
  }
  async unbanUser(id) {
    await db.update(users).set({ status: "active" }).where(eq(users.id, id));
  }
  // Push Subscription operations
  async getPushSubscriptions(userId) {
    return await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }
  async createPushSubscription(subscription) {
    const existing = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, subscription.endpoint));
    if (existing.length > 0) {
      return existing[0];
    }
    const [created] = await db.insert(pushSubscriptions).values(subscription).returning();
    return created;
  }
  async deletePushSubscription(id) {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, id));
  }
  async deletePushSubscriptionByEndpoint(endpoint) {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }
  async getAllUsersWithPushSubscriptions() {
    const results = await db.selectDistinct({ userId: pushSubscriptions.userId }).from(pushSubscriptions);
    return results.map((r) => r.userId);
  }
};
var storage = new DatabaseStorage();

// server/replitAuth.ts
import * as client from "openid-client";
import { Strategy } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}
var getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID
    );
  },
  { maxAge: 3600 * 1e3 }
);
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl
    }
  });
}
function updateUserSession(user, tokens) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}
async function upsertUser(claims) {
  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim()).filter(Boolean);
  const isAdmin = adminEmails.includes(claims["email"]);
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    isAdmin
  });
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  const config = await getOidcConfig();
  const verify = async (tokens, verified) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };
  for (const domain of process.env.REPLIT_DOMAINS.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`
      },
      verify
    );
    passport.use(strategy);
  }
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  app2.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"]
    })(req, res, next);
  });
  app2.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login"
    })(req, res, next);
  });
  app2.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`
        }).href
      );
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  const user = req.user;
  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1e3);
  if (now <= user.expires_at) {
    try {
      const dbUser = await storage.getUser(user.claims.sub);
      if (dbUser && dbUser.status === "banned") {
        return res.status(403).json({ message: "Account has been banned" });
      }
      return next();
    } catch (error) {
      console.error("Error checking user status:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    const dbUser = await storage.getUser(user.claims.sub);
    if (dbUser && dbUser.status === "banned") {
      return res.status(403).json({ message: "Account has been banned" });
    }
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
var requireAdmin = async (req, res, next) => {
  const user = req.user;
  if (!user || !user.claims || !user.claims.sub) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser || !dbUser.isAdmin) {
      return res.status(403).json({ message: "Forbidden - Admin access required" });
    }
    if (dbUser.status === "banned") {
      return res.status(403).json({ message: "Account has been banned" });
    }
    return next();
  } catch (error) {
    console.error("Error checking admin status:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// server/objectStorage.ts
import { Storage } from "@google-cloud/storage";
import { randomUUID } from "crypto";

// server/objectAcl.ts
var ACL_POLICY_METADATA_KEY = "custom:aclPolicy";
function isPermissionAllowed(requested, granted) {
  if (requested === "read" /* READ */) {
    return ["read" /* READ */, "write" /* WRITE */].includes(granted);
  }
  return granted === "write" /* WRITE */;
}
function createObjectAccessGroup(group) {
  switch (group.type) {
    default:
      throw new Error(`Unknown access group type: ${group.type}`);
  }
}
async function setObjectAclPolicy(objectFile, aclPolicy) {
  const [exists] = await objectFile.exists();
  if (!exists) {
    throw new Error(`Object not found: ${objectFile.name}`);
  }
  await objectFile.setMetadata({
    metadata: {
      [ACL_POLICY_METADATA_KEY]: JSON.stringify(aclPolicy)
    }
  });
}
async function getObjectAclPolicy(objectFile) {
  const [metadata] = await objectFile.getMetadata();
  const aclPolicy = metadata?.metadata?.[ACL_POLICY_METADATA_KEY];
  if (!aclPolicy) {
    return null;
  }
  return JSON.parse(aclPolicy);
}
async function canAccessObject({
  userId,
  objectFile,
  requestedPermission
}) {
  const aclPolicy = await getObjectAclPolicy(objectFile);
  if (!aclPolicy) {
    return false;
  }
  if (aclPolicy.visibility === "public" && requestedPermission === "read" /* READ */) {
    return true;
  }
  if (!userId) {
    return false;
  }
  if (aclPolicy.owner === userId) {
    return true;
  }
  for (const rule of aclPolicy.aclRules || []) {
    const accessGroup = createObjectAccessGroup(rule.group);
    if (await accessGroup.hasMember(userId) && isPermissionAllowed(requestedPermission, rule.permission)) {
      return true;
    }
  }
  return false;
}

// server/objectStorage.ts
var REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
var objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token"
      }
    },
    universe_domain: "googleapis.com"
  },
  projectId: ""
});
var ObjectNotFoundError = class _ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, _ObjectNotFoundError.prototype);
  }
};
var ObjectStorageService = class {
  constructor() {
  }
  getPublicObjectSearchPaths() {
    const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
    const paths = Array.from(
      new Set(
        pathsStr.split(",").map((path3) => path3.trim()).filter((path3) => path3.length > 0)
      )
    );
    if (paths.length === 0) {
      throw new Error(
        "PUBLIC_OBJECT_SEARCH_PATHS not set. Create a bucket in 'Object Storage' tool and set PUBLIC_OBJECT_SEARCH_PATHS env var (comma-separated paths)."
      );
    }
    return paths;
  }
  getPrivateObjectDir() {
    const dir = process.env.PRIVATE_OBJECT_DIR || "";
    if (!dir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' tool and set PRIVATE_OBJECT_DIR env var."
      );
    }
    return dir;
  }
  async searchPublicObject(filePath) {
    for (const searchPath of this.getPublicObjectSearchPaths()) {
      const fullPath = `${searchPath}/${filePath}`;
      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);
      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }
    return null;
  }
  async downloadObject(file, res, cacheTtlSec = 3600) {
    try {
      const [metadata] = await file.getMetadata();
      const aclPolicy = await getObjectAclPolicy(file);
      const isPublic = aclPolicy?.visibility === "public";
      res.set({
        "Content-Type": metadata.contentType || "application/octet-stream",
        "Content-Length": metadata.size,
        "Cache-Control": `${isPublic ? "public" : "private"}, max-age=${cacheTtlSec}`
      });
      const stream = file.createReadStream();
      stream.on("error", (err) => {
        console.error("Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Error streaming file" });
        }
      });
      stream.pipe(res);
    } catch (error) {
      console.error("Error downloading file:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Error downloading file" });
      }
    }
  }
  async getObjectEntityUploadURL() {
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/uploads/${objectId}`;
    const { bucketName, objectName } = parseObjectPath(fullPath);
    return signObjectURL({
      bucketName,
      objectName,
      method: "PUT",
      ttlSec: 900
    });
  }
  async getObjectEntityFile(objectPath) {
    if (!objectPath.startsWith("/objects/")) {
      throw new ObjectNotFoundError();
    }
    const parts = objectPath.slice(1).split("/");
    if (parts.length < 2) {
      throw new ObjectNotFoundError();
    }
    const entityId = parts.slice(1).join("/");
    let entityDir = this.getPrivateObjectDir();
    if (!entityDir.endsWith("/")) {
      entityDir = `${entityDir}/`;
    }
    const objectEntityPath = `${entityDir}${entityId}`;
    const { bucketName, objectName } = parseObjectPath(objectEntityPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const objectFile = bucket.file(objectName);
    const [exists] = await objectFile.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }
    return objectFile;
  }
  normalizeObjectEntityPath(rawPath) {
    if (!rawPath.startsWith("https://storage.googleapis.com/")) {
      return rawPath;
    }
    const url = new URL(rawPath);
    const rawObjectPath = url.pathname;
    let objectEntityDir = this.getPrivateObjectDir();
    if (!objectEntityDir.endsWith("/")) {
      objectEntityDir = `${objectEntityDir}/`;
    }
    if (!rawObjectPath.startsWith(objectEntityDir)) {
      return rawObjectPath;
    }
    const entityId = rawObjectPath.slice(objectEntityDir.length);
    return `/objects/${entityId}`;
  }
  async trySetObjectEntityAclPolicy(rawPath, aclPolicy) {
    const normalizedPath = this.normalizeObjectEntityPath(rawPath);
    if (!normalizedPath.startsWith("/")) {
      return normalizedPath;
    }
    const objectFile = await this.getObjectEntityFile(normalizedPath);
    await setObjectAclPolicy(objectFile, aclPolicy);
    return normalizedPath;
  }
  async canAccessObjectEntity({
    userId,
    objectFile,
    requestedPermission
  }) {
    return canAccessObject({
      userId,
      objectFile,
      requestedPermission: requestedPermission ?? "read" /* READ */
    });
  }
};
function parseObjectPath(path3) {
  if (!path3.startsWith("/")) {
    path3 = `/${path3}`;
  }
  const pathParts = path3.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }
  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");
  return { bucketName, objectName };
}
async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec
}) {
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1e3).toISOString()
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(request)
    }
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, make sure you're running on Replit`
    );
  }
  const { signed_url: signedURL } = await response.json();
  return signedURL;
}

// server/pushNotifications.ts
import webpush from "web-push";
var vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
var vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
if (!vapidPublicKey || !vapidPrivateKey) {
  console.warn("\u26A0\uFE0F VAPID keys not configured. Push notifications will not work.");
  console.warn("Generate keys with: npx web-push generate-vapid-keys");
  console.warn("Then add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to Secrets");
}
if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    "mailto:goodnewsbsc@example.com",
    vapidPublicKey,
    vapidPrivateKey
  );
}
var PushNotificationService = class {
  async sendToUser(userId, payload) {
    try {
      const subscriptions = await storage.getPushSubscriptions(userId);
      const notificationData = JSON.stringify({
        title: payload.title,
        body: payload.body,
        icon: payload.icon || "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        data: payload.data || {}
      });
      const sendPromises = subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth
              }
            },
            notificationData
          );
        } catch (error) {
          if (error.statusCode === 410) {
            await storage.deletePushSubscription(sub.id);
          }
          console.error(`Failed to send notification to subscription ${sub.id}:`, error);
        }
      });
      await Promise.allSettled(sendPromises);
    } catch (error) {
      console.error(`Failed to send notification to user ${userId}:`, error);
    }
  }
  async sendToAllUsers(payload, excludeUserId) {
    try {
      const allUsers = await storage.getAllUsersWithPushSubscriptions();
      const sendPromises = allUsers.filter((userId) => userId !== excludeUserId).map((userId) => this.sendToUser(userId, payload));
      await Promise.allSettled(sendPromises);
    } catch (error) {
      console.error("Failed to send notifications to all users:", error);
    }
  }
};
var pushNotificationService = new PushNotificationService();
var VAPID_PUBLIC_KEY = vapidPublicKey || "";

// server/routes.ts
async function registerRoutes(app2) {
  await setupAuth(app2);
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.get("/api/announcements", isAuthenticated, async (_req, res) => {
    try {
      const announcements2 = await storage.getAnnouncements();
      res.json(announcements2);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Failed to fetch announcements" });
    }
  });
  app2.post("/api/announcements", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app2.get("/api/devotions", isAuthenticated, async (_req, res) => {
    try {
      const devotions2 = await storage.getDevotions();
      res.json(devotions2);
    } catch (error) {
      console.error("Error fetching devotions:", error);
      res.status(500).json({ message: "Failed to fetch devotions" });
    }
  });
  app2.post("/api/devotions", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app2.get("/api/prayers", isAuthenticated, async (_req, res) => {
    try {
      const prayers = await storage.getPrayerRequests();
      res.json(prayers);
    } catch (error) {
      console.error("Error fetching prayer requests:", error);
      res.status(500).json({ message: "Failed to fetch prayer requests" });
    }
  });
  app2.post("/api/prayers", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app2.patch("/api/prayers/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const prayer = await storage.updatePrayerRequest(id, req.body);
      res.json(prayer);
    } catch (error) {
      console.error("Error updating prayer request:", error);
      res.status(400).json({ message: "Failed to update prayer request" });
    }
  });
  app2.get("/api/discussions", isAuthenticated, async (_req, res) => {
    try {
      const discussions2 = await storage.getDiscussions();
      res.json(discussions2);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      res.status(500).json({ message: "Failed to fetch discussions" });
    }
  });
  app2.post("/api/discussions", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app2.get("/api/lessons", isAuthenticated, async (_req, res) => {
    try {
      const lessons2 = await storage.getLessons();
      res.json(lessons2);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });
  app2.post("/api/lessons", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertLessonSchema.parse({ ...req.body, uploadedBy: userId });
      const lesson = await storage.createLesson(data);
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(400).json({ message: "Failed to create lesson" });
    }
  });
  app2.get("/api/praise-reports", isAuthenticated, async (_req, res) => {
    try {
      const reports = await storage.getPraiseReports();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching praise reports:", error);
      res.status(500).json({ message: "Failed to fetch praise reports" });
    }
  });
  app2.post("/api/praise-reports", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app2.get("/api/comments/:entityType/:entityId", isAuthenticated, async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const comments2 = await storage.getComments(entityType, entityId);
      res.json(comments2);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });
  app2.post("/api/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCommentSchema.parse({ ...req.body, authorId: userId });
      const comment = await storage.createComment(data);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(400).json({ message: "Failed to create comment" });
    }
  });
  app2.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId,
        requestedPermission: "read" /* READ */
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
  app2.post("/api/objects/upload", isAuthenticated, async (_req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });
  app2.put("/api/lessons/:id/file", isAuthenticated, async (req, res) => {
    if (!req.body.fileURL) {
      return res.status(400).json({ error: "fileURL is required" });
    }
    const userId = req.user.claims.sub;
    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.fileURL,
        {
          owner: userId,
          visibility: "public"
        }
      );
      const { id } = req.params;
      const lesson = await storage.getLesson(id);
      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }
      const currentUrls = lesson.fileUrls || [];
      const updated = await storage.updateLesson(id, {
        fileUrls: [...currentUrls, objectPath],
        fileCount: currentUrls.length + 1
      });
      res.status(200).json({ lesson: updated, objectPath });
    } catch (error) {
      console.error("Error setting lesson file:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/admin/users", isAuthenticated, requireAdmin, async (_req, res) => {
    try {
      const users2 = await storage.getAllUsers();
      res.json(users2);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  app2.post("/api/admin/users/:id/ban", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.banUser(id);
      res.json({ message: "User banned successfully" });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });
  app2.post("/api/admin/users/:id/unban", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.unbanUser(id);
      res.json({ message: "User unbanned successfully" });
    } catch (error) {
      console.error("Error unbanning user:", error);
      res.status(500).json({ message: "Failed to unban user" });
    }
  });
  app2.delete("/api/admin/lessons/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteLesson(id);
      res.json({ message: "Lesson deleted successfully" });
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });
  app2.delete("/api/admin/comments/:id", isAuthenticated, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteComment(id);
      res.json({ message: "Comment deleted successfully" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });
  app2.get("/api/push/vapid-public-key", isAuthenticated, (_req, res) => {
    res.json({ publicKey: VAPID_PUBLIC_KEY });
  });
  app2.post("/api/push/subscribe", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { endpoint, keys } = req.body;
      const subscription = insertPushSubscriptionSchema.parse({
        userId,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth
      });
      await storage.createPushSubscription(subscription);
      res.json({ message: "Subscription created successfully" });
    } catch (error) {
      console.error("Error creating push subscription:", error);
      res.status(400).json({ message: "Failed to create subscription" });
    }
  });
  app2.post("/api/push/unsubscribe", isAuthenticated, async (req, res) => {
    try {
      const { endpoint } = req.body;
      await storage.deletePushSubscriptionByEndpoint(endpoint);
      res.json({ message: "Subscription removed successfully" });
    } catch (error) {
      console.error("Error removing push subscription:", error);
      res.status(400).json({ message: "Failed to remove subscription" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
