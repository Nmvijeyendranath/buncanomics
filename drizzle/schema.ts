import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/** Core user table backing the optional Manus auth flow. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const bunkRooms = mysqlTable("bunk_rooms", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 8 }).notNull().unique(),
  label: varchar("label", { length: 96 }).notNull(),
  nextLecture: varchar("nextLecture", { length: 96 }).notNull(),
  lectureStartsAt: timestamp("lectureStartsAt"),
  createdBy: varchar("createdBy", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const roomVotes = mysqlTable("room_votes", {
  id: int("id").autoincrement().primaryKey(),
  roomCode: varchar("roomCode", { length: 8 }).notNull(),
  voterKey: varchar("voterKey", { length: 96 }).notNull(),
  choice: mysqlEnum("choice", ["bunk", "attend", "wait"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const lectureReports = mysqlTable("lecture_reports", {
  id: int("id").autoincrement().primaryKey(),
  roomCode: varchar("roomCode", { length: 8 }).notNull(),
  reporterKey: varchar("reporterKey", { length: 96 }).notNull(),
  status: mysqlEnum("status", ["cancelled", "on", "unverified"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const roastPosts = mysqlTable("roast_posts", {
  id: int("id").autoincrement().primaryKey(),
  authorName: varchar("authorName", { length: 32 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 32 }).notNull(),
  votes: int("votes").default(0).notNull(),
  seeded: int("seeded").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const roastPostVotes = mysqlTable("roast_post_votes", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  voterKey: varchar("voterKey", { length: 96 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const studentProfiles = mysqlTable("student_profiles", {
  id: int("id").autoincrement().primaryKey(),
  browserKey: varchar("browserKey", { length: 96 }).notNull().unique(),
  program: varchar("program", { length: 96 }).notNull(),
  semester: int("semester").notNull(),
  academicYear: varchar("academicYear", { length: 24 }).notNull(),
  section: varchar("section", { length: 32 }).notNull(),
  totalCredits: int("totalCredits").notNull(),
  targetMode: varchar("targetMode", { length: 16 }).notNull(),
  customTarget: int("customTarget").notNull(),
  subjectsJson: text("subjectsJson").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type BunkRoom = typeof bunkRooms.$inferSelect;
export type RoastPost = typeof roastPosts.$inferSelect;
export type StudentProfile = typeof studentProfiles.$inferSelect;
