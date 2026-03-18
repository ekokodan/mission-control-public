import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== TOPIC NODES ====================

export const listTopics = query({
  args: { subject: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.subject) {
      return await ctx.db.query("topics").filter(q => q.eq(q.field("subject"), args.subject)).collect();
    }
    return await ctx.db.query("topics").collect();
  },
});

export const createTopic = mutation({
  args: {
    name: v.string(),
    subject: v.string(),
    category: v.string(), // e.g., "algebra", "trig", "grammar", "vocabulary"
    difficulty: v.union(v.literal("foundational"), v.literal("intermediate"), v.literal("advanced")),
    prerequisites: v.optional(v.array(v.string())), // topic names
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("topics", {
      ...args,
      totalEncounters: 0,
      avgMastery: 0,
      struggleRate: 0,
      createdAt: Date.now(),
    });
  },
});

// ==================== LEARNING EDGES ====================
// Connect students to topics with mastery data

export const listStudentTopics = query({
  args: { studentName: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("learningEdges")
      .filter(q => q.eq(q.field("studentName"), args.studentName))
      .collect();
  },
});

export const upsertLearningEdge = mutation({
  args: {
    studentName: v.string(),
    topicName: v.string(),
    subject: v.string(),
    mastery: v.number(), // 0-100
    confidence: v.number(), // 0-100
    encounters: v.number(),
    lastSeen: v.number(),
    trend: v.union(v.literal("improving"), v.literal("stable"), v.literal("declining")),
    struggles: v.optional(v.array(v.string())),
    breakthroughs: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("learningEdges")
      .filter(q =>
        q.and(
          q.eq(q.field("studentName"), args.studentName),
          q.eq(q.field("topicName"), args.topicName)
        )
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      return existing._id;
    }
    return await ctx.db.insert("learningEdges", { ...args, createdAt: Date.now(), updatedAt: Date.now() });
  },
});

// ==================== TEACHING METHODS ====================

export const listMethods = query({
  handler: async (ctx) => {
    return await ctx.db.query("teachingMethods").collect();
  },
});

export const createMethod = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    bestFor: v.array(v.string()), // gap types
    avgEffectiveness: v.number(), // 0-100
    timesUsed: v.number(),
    successRate: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("teachingMethods", { ...args, createdAt: Date.now() });
  },
});

// ==================== SESSION RECORDS ====================

export const recordSessionData = mutation({
  args: {
    studentName: v.string(),
    date: v.number(),
    subject: v.string(),
    topicsCovered: v.array(v.string()),
    evaluationScore: v.optional(v.number()),
    engagementScore: v.optional(v.number()),
    gapsIdentified: v.optional(v.array(v.object({
      topic: v.string(),
      type: v.string(),
      severity: v.string(),
    }))),
    methodsUsed: v.optional(v.array(v.string())),
    breakthroughs: v.optional(v.array(v.string())),
    duration: v.optional(v.number()),
    transcriptId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("sessionRecords", { ...args, createdAt: Date.now() });
  },
});

export const listSessionRecords = query({
  args: {
    studentName: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("sessionRecords").order("desc");
    if (args.studentName) {
      q = ctx.db.query("sessionRecords")
        .filter(f => f.eq(f.field("studentName"), args.studentName))
        .order("desc");
    }
    return await q.take(args.limit || 50);
  },
});

/**
 * Check if a session record already exists for the given student + date (within same calendar day).
 * Used for deduplication during evaluation sync.
 */
export const getByStudentDate = query({
  args: {
    studentName: v.string(),
    date: v.number(), // timestamp (noon UTC)
  },
  handler: async (ctx, args) => {
    // Allow a ±12h window around the provided date to match same calendar day
    const windowMs = 12 * 60 * 60 * 1000;
    const lo = args.date - windowMs;
    const hi = args.date + windowMs;

    const records = await ctx.db
      .query("sessionRecords")
      .withIndex("by_student", (q) => q.eq("studentName", args.studentName))
      .collect();

    return records.find((r) => r.date >= lo && r.date <= hi) ?? null;
  },
});

// ==================== GRAPH QUERIES ====================

export const getStudentGraph = query({
  args: { studentName: v.string() },
  handler: async (ctx, args) => {
    const edges = await ctx.db
      .query("learningEdges")
      .filter(q => q.eq(q.field("studentName"), args.studentName))
      .collect();

    const sessions = await ctx.db
      .query("sessionRecords")
      .filter(q => q.eq(q.field("studentName"), args.studentName))
      .order("desc")
      .take(20);

    // Group by mastery level
    const mastered = edges.filter(e => e.mastery >= 80);
    const developing = edges.filter(e => e.mastery >= 40 && e.mastery < 80);
    const struggling = edges.filter(e => e.mastery < 40);
    const declining = edges.filter(e => e.trend === "declining");

    return {
      studentName: args.studentName,
      totalTopics: edges.length,
      mastered: mastered.length,
      developing: developing.length,
      struggling: struggling.length,
      declining: declining.length,
      edges,
      recentSessions: sessions,
      strongestTopics: edges.sort((a, b) => b.mastery - a.mastery).slice(0, 5),
      weakestTopics: edges.sort((a, b) => a.mastery - b.mastery).slice(0, 5),
    };
  },
});

export const getTopicInsights = query({
  args: { topicName: v.string() },
  handler: async (ctx, args) => {
    const edges = await ctx.db
      .query("learningEdges")
      .filter(q => q.eq(q.field("topicName"), args.topicName))
      .collect();

    const avgMastery = edges.length > 0
      ? Math.round(edges.reduce((s, e) => s + e.mastery, 0) / edges.length)
      : 0;
    const struggleRate = edges.length > 0
      ? Math.round(edges.filter(e => e.mastery < 40).length / edges.length * 100)
      : 0;

    return {
      topicName: args.topicName,
      studentCount: edges.length,
      avgMastery,
      struggleRate,
      students: edges.map(e => ({
        name: e.studentName,
        mastery: e.mastery,
        trend: e.trend,
        lastSeen: e.lastSeen,
      })),
    };
  },
});

// Cross-student pattern detection
export const getPatterns = query({
  handler: async (ctx) => {
    const edges = await ctx.db.query("learningEdges").collect();
    const sessions = await ctx.db.query("sessionRecords").order("desc").take(100);

    // Find universally hard topics
    const topicStats: Record<string, { total: number; struggling: number; mastery: number[] }> = {};
    for (const e of edges) {
      if (!topicStats[e.topicName]) topicStats[e.topicName] = { total: 0, struggling: 0, mastery: [] };
      topicStats[e.topicName].total++;
      topicStats[e.topicName].mastery.push(e.mastery);
      if (e.mastery < 40) topicStats[e.topicName].struggling++;
    }

    const hardestTopics = Object.entries(topicStats)
      .map(([name, s]) => ({
        name,
        avgMastery: Math.round(s.mastery.reduce((a, b) => a + b, 0) / s.mastery.length),
        struggleRate: Math.round(s.struggling / s.total * 100),
        studentCount: s.total,
      }))
      .sort((a, b) => a.avgMastery - b.avgMastery)
      .slice(0, 10);

    // Find declining students
    const declining = edges.filter(e => e.trend === "declining");
    const decliningByStudent: Record<string, number> = {};
    for (const e of declining) {
      decliningByStudent[e.studentName] = (decliningByStudent[e.studentName] || 0) + 1;
    }

    const atRiskStudents = Object.entries(decliningByStudent)
      .map(([name, count]) => ({ name, decliningTopics: count }))
      .sort((a, b) => b.decliningTopics - a.decliningTopics);

    return { hardestTopics, atRiskStudents, totalEdges: edges.length, totalSessions: sessions.length };
  },
});
