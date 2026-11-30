import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  bunkRooms,
  InsertUser,
  lectureReports,
  roastPostVotes,
  roastPosts,
  roomVotes,
  studentProfiles,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

const fallbackRoasts = [
  { id: 1, authorName: "CSE_ghost", content: "Attendance 85%: enough to bunk, not enough to escape the professor's eye contact.", category: "attendance", votes: 42, seeded: 1 },
  { id: 2, authorName: "proxy.exe", content: "Engineering is just three friends, one proxy and a Google Drive folder named FINAL_FINAL2.", category: "engineering", votes: 37, seeded: 1 },
  { id: 3, authorName: "lab_survivor", content: "Lab attendance is not attendance. It is a subscription you forgot to cancel.", category: "labs", votes: 29, seeded: 1 },
  { id: 4, authorName: "condonation_loading", content: "My academic comeback has been buffering since the first internal.", category: "exams", votes: 26, seeded: 1 },
  { id: 5, authorName: "canteen_ceo", content: "The canteen knows my face better than my department office does.", category: "campus", votes: 21, seeded: 1 },
  { id: 6, authorName: "placement_pending", content: "Bro bunked the placement talk and is now updating LinkedIn like the CEO is personally waiting.", category: "placements", votes: 18, seeded: 1 },
];

const fallbackRooms = new Map<string, { code: string; label: string; nextLecture: string; lectureStartsAt: Date; createdAt: Date }>();
const fallbackVotes = new Map<string, Map<string, "bunk" | "attend" | "wait">>();
const fallbackReports = new Map<string, Map<string, "cancelled" | "on" | "unverified">>();
const fallbackPostVotes = new Set<string>();

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

const seedRoasts = fallbackRoasts.map(({ authorName, content, category, votes, seeded }) => ({ authorName, content, category, votes, seeded }));

export async function listRoasts() {
  const db = await getDb();
  if (!db) return fallbackRoasts;
  try {
    let rows = await db.select().from(roastPosts).orderBy(desc(roastPosts.votes), desc(roastPosts.createdAt));
    if (rows.length === 0) {
      await db.insert(roastPosts).values(seedRoasts);
      rows = await db.select().from(roastPosts).orderBy(desc(roastPosts.votes), desc(roastPosts.createdAt));
    }
    return rows;
  } catch (error) {
    console.warn("[Database] Roast wall fallback:", error);
    return fallbackRoasts;
  }
}

export async function createRoast(authorName: string, content: string, category: string) {
  const db = await getDb();
  if (!db) {
    const item = { id: Date.now(), authorName, content, category, votes: 0, seeded: 0 };
    fallbackRoasts.unshift(item);
    return item;
  }
  try {
    const result = await db.insert(roastPosts).values({ authorName, content, category, votes: 0, seeded: 0 });
    return { id: Number(result[0].insertId), authorName, content, category, votes: 0, seeded: 0 };
  } catch (error) {
    console.warn("[Database] Roast create fallback:", error);
    const item = { id: Date.now(), authorName, content, category, votes: 0, seeded: 0 };
    fallbackRoasts.unshift(item);
    return item;
  }
}

export async function upvoteRoast(postId: number, voterKey: string) {
  const db = await getDb();
  if (!db) {
    const voteKey = `${postId}:${voterKey}`;
    if (fallbackPostVotes.has(voteKey)) return false;
    fallbackPostVotes.add(voteKey);
    const post = fallbackRoasts.find(item => item.id === postId);
    if (post) post.votes += 1;
    return true;
  }
  try {
    const existing = await db.select().from(roastPostVotes).where(and(eq(roastPostVotes.postId, postId), eq(roastPostVotes.voterKey, voterKey))).limit(1);
    if (existing.length) return false;
    await db.insert(roastPostVotes).values({ postId, voterKey });
    await db.update(roastPosts).set({ votes: sql`${roastPosts.votes} + 1` }).where(eq(roastPosts.id, postId));
    return true;
  } catch (error) {
    console.warn("[Database] Roast vote fallback:", error);
    return false;
  }
}

export async function createRoom(code: string, label: string, nextLecture: string) {
  const normalizedCode = code.toUpperCase();
  const lectureStartsAt = new Date(Date.now() + 18 * 60 * 1000);
  const db = await getDb();
  if (!db) {
    if (!fallbackRooms.has(normalizedCode)) fallbackRooms.set(normalizedCode, { code: normalizedCode, label, nextLecture, lectureStartsAt, createdAt: new Date() });
    return fallbackRooms.get(normalizedCode)!;
  }
  try {
    const existing = await db.select().from(bunkRooms).where(eq(bunkRooms.code, normalizedCode)).limit(1);
    if (existing.length) return existing[0];
    await db.insert(bunkRooms).values({ code: normalizedCode, label, nextLecture, lectureStartsAt });
    const created = await db.select().from(bunkRooms).where(eq(bunkRooms.code, normalizedCode)).limit(1);
    return created[0];
  } catch (error) {
    console.warn("[Database] Room fallback:", error);
    if (!fallbackRooms.has(normalizedCode)) fallbackRooms.set(normalizedCode, { code: normalizedCode, label, nextLecture, lectureStartsAt, createdAt: new Date() });
    return fallbackRooms.get(normalizedCode)!;
  }
}

export async function getRoom(code: string) {
  const normalizedCode = code.toUpperCase();
  const db = await getDb();
  if (!db) return fallbackRooms.get(normalizedCode) ?? { code: normalizedCode, label: "Computer Science // Section 5", nextLecture: "Data Structures", lectureStartsAt: new Date(Date.now() + 18 * 60 * 1000), createdAt: new Date() };
  try {
    const rows = await db.select().from(bunkRooms).where(eq(bunkRooms.code, normalizedCode)).limit(1);
    return rows[0] ?? createRoom(normalizedCode, "Computer Science // Section 5", "Data Structures");
  } catch {
    return fallbackRooms.get(normalizedCode) ?? { code: normalizedCode, label: "Computer Science // Section 5", nextLecture: "Data Structures", lectureStartsAt: new Date(Date.now() + 18 * 60 * 1000), createdAt: new Date() };
  }
}

export async function getRoomPulse(code: string) {
  const normalizedCode = code.toUpperCase();
  const db = await getDb();
  if (!db) {
    const votes = fallbackVotes.get(normalizedCode) ?? new Map();
    const reports = fallbackReports.get(normalizedCode) ?? new Map();
    return {
      counts: { bunk: [...votes.values()].filter(v => v === "bunk").length + 14, attend: [...votes.values()].filter(v => v === "attend").length + 5, wait: [...votes.values()].filter(v => v === "wait").length + 3 },
      total: votes.size + 22,
      reports: { cancelled: [...reports.values()].filter(v => v === "cancelled").length + 4, on: [...reports.values()].filter(v => v === "on").length, unverified: [...reports.values()].filter(v => v === "unverified").length + 1 },
      participants: 23 + votes.size,
    };
  }
  try {
    const votes = await db.select({ choice: roomVotes.choice }).from(roomVotes).where(eq(roomVotes.roomCode, normalizedCode));
    const reports = await db.select({ status: lectureReports.status }).from(lectureReports).where(eq(lectureReports.roomCode, normalizedCode));
    const counts = { bunk: 0, attend: 0, wait: 0 };
    for (const vote of votes) counts[vote.choice] += 1;
    const reportCounts = { cancelled: 0, on: 0, unverified: 0 };
    for (const report of reports) reportCounts[report.status] += 1;
    return { counts, total: votes.length, reports: reportCounts, participants: Math.max(1, votes.length + 8) };
  } catch {
    return { counts: { bunk: 14, attend: 5, wait: 3 }, total: 22, reports: { cancelled: 4, on: 0, unverified: 1 }, participants: 23 };
  }
}

export async function castRoomVote(code: string, voterKey: string, choice: "bunk" | "attend" | "wait") {
  const normalizedCode = code.toUpperCase();
  const db = await getDb();
  if (!db) {
    if (!fallbackVotes.has(normalizedCode)) fallbackVotes.set(normalizedCode, new Map());
    fallbackVotes.get(normalizedCode)!.set(voterKey, choice);
    return getRoomPulse(normalizedCode);
  }
  try {
    const existing = await db.select().from(roomVotes).where(and(eq(roomVotes.roomCode, normalizedCode), eq(roomVotes.voterKey, voterKey))).limit(1);
    if (existing.length) await db.update(roomVotes).set({ choice, updatedAt: new Date() }).where(eq(roomVotes.id, existing[0].id));
    else await db.insert(roomVotes).values({ roomCode: normalizedCode, voterKey, choice });
    return getRoomPulse(normalizedCode);
  } catch {
    return getRoomPulse(normalizedCode);
  }
}

export async function reportLecture(code: string, reporterKey: string, status: "cancelled" | "on" | "unverified") {
  const normalizedCode = code.toUpperCase();
  const db = await getDb();
  if (!db) {
    if (!fallbackReports.has(normalizedCode)) fallbackReports.set(normalizedCode, new Map());
    fallbackReports.get(normalizedCode)!.set(reporterKey, status);
    return getRoomPulse(normalizedCode);
  }
  try {
    const existing = await db.select().from(lectureReports).where(and(eq(lectureReports.roomCode, normalizedCode), eq(lectureReports.reporterKey, reporterKey))).limit(1);
    if (existing.length) await db.update(lectureReports).set({ status }).where(eq(lectureReports.id, existing[0].id));
    else await db.insert(lectureReports).values({ roomCode: normalizedCode, reporterKey, status });
    return getRoomPulse(normalizedCode);
  } catch {
    return getRoomPulse(normalizedCode);
  }
}


export async function getStudentProfile(browserKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const rows = await db.select().from(studentProfiles).where(eq(studentProfiles.browserKey, browserKey)).limit(1);
    return rows[0];
  } catch (error) {
    console.warn("[Database] Student profile read fallback:", error instanceof Error ? error.message : error);
    return undefined;
  }
}

export async function saveStudentProfile(input: {
  browserKey: string;
  program: string;
  semester: number;
  academicYear: string;
  section: string;
  totalCredits: number;
  targetMode: string;
  customTarget: number;
  subjectsJson: string;
}) {
  const db = await getDb();
  if (!db) return { ...input, persisted: false };
  try {
    const existing = await db.select().from(studentProfiles).where(eq(studentProfiles.browserKey, input.browserKey)).limit(1);
    if (existing.length) {
      await db.update(studentProfiles).set({
        program: input.program,
        semester: input.semester,
        academicYear: input.academicYear,
        section: input.section,
        totalCredits: input.totalCredits,
        targetMode: input.targetMode,
        customTarget: input.customTarget,
        subjectsJson: input.subjectsJson,
        updatedAt: new Date(),
      }).where(eq(studentProfiles.browserKey, input.browserKey));
    } else {
      await db.insert(studentProfiles).values(input);
    }
    return { ...input, persisted: true };
  } catch (error) {
    console.warn("[Database] Student profile save fallback:", error instanceof Error ? error.message : error);
    return { ...input, persisted: false };
  }
}
