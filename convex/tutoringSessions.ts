import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("tutoringSessions")
      .order("desc")
      .take(50);
  },
});

export const listToday = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowMs = tomorrow.getTime();

    const sessions = await ctx.db
      .query("tutoringSessions")
      .withIndex("by_scheduled", (q) =>
        q.gte("scheduledAt", todayMs).lt("scheduledAt", tomorrowMs)
      )
      .collect();

    return sessions.sort((a, b) => a.scheduledAt - b.scheduledAt);
  },
});

export const listUpcoming = query({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const now = Date.now();
    const daysAhead = args.days || 7;
    const endDate = now + daysAhead * 24 * 60 * 60 * 1000;

    const sessions = await ctx.db
      .query("tutoringSessions")
      .withIndex("by_scheduled", (q) =>
        q.gte("scheduledAt", now).lte("scheduledAt", endDate)
      )
      .collect();

    return sessions.sort((a, b) => a.scheduledAt - b.scheduledAt);
  },
});

export const listByStudent = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tutoringSessions")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .order("desc")
      .take(20);
  },
});

export const listNeedingPrep = query({
  args: {},
  handler: async (ctx) => {
    const sessions = await ctx.db
      .query("tutoringSessions")
      .withIndex("by_status", (q) => q.eq("status", "prep_needed"))
      .collect();

    return sessions.sort((a, b) => a.scheduledAt - b.scheduledAt);
  },
});

export const get = query({
  args: { id: v.id("tutoringSessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowMs = tomorrow.getTime();

    const todaySessions = await ctx.db
      .query("tutoringSessions")
      .withIndex("by_scheduled", (q) =>
        q.gte("scheduledAt", todayMs).lt("scheduledAt", tomorrowMs)
      )
      .collect();

    const needingPrep = todaySessions.filter(
      (s) => s.status === "prep_needed" || s.status === "scheduled"
    ).length;
    const ready = todaySessions.filter((s) => s.status === "prep_ready").length;
    const completed = todaySessions.filter(
      (s) => s.status === "completed"
    ).length;

    return {
      todayTotal: todaySessions.length,
      needingPrep,
      ready,
      completed,
      totalMinutes: todaySessions.reduce((sum, s) => sum + s.duration, 0),
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    studentId: v.id("students"),
    studentName: v.string(),
    subject: v.string(),
    scheduledAt: v.number(),
    duration: v.number(),
    calendarEventId: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    return await ctx.db.insert("tutoringSessions", {
      studentId: args.studentId,
      studentName: args.studentName,
      subject: args.subject,
      scheduledAt: args.scheduledAt,
      duration: args.duration,
      status: "scheduled",
      prepStatus: {
        transcriptFound: false,
        promptGenerated: false,
        artifactsReady: false,
      },
      calendarEventId: args.calendarEventId,
      notes: args.notes,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("tutoringSessions"),
    status: v.union(
      v.literal("scheduled"),
      v.literal("prep_needed"),
      v.literal("prep_ready"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const updatePrepStatus = mutation({
  args: {
    id: v.id("tutoringSessions"),
    transcriptFound: v.optional(v.boolean()),
    promptGenerated: v.optional(v.boolean()),
    artifactsReady: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session) throw new Error("Session not found");

    const prepStatus = { ...session.prepStatus };
    if (args.transcriptFound !== undefined)
      prepStatus.transcriptFound = args.transcriptFound;
    if (args.promptGenerated !== undefined)
      prepStatus.promptGenerated = args.promptGenerated;
    if (args.artifactsReady !== undefined)
      prepStatus.artifactsReady = args.artifactsReady;

    // Auto-update status based on prep
    let status = session.status;
    if (
      prepStatus.transcriptFound &&
      prepStatus.promptGenerated &&
      prepStatus.artifactsReady
    ) {
      status = "prep_ready";
    } else if (
      prepStatus.transcriptFound ||
      prepStatus.promptGenerated ||
      prepStatus.artifactsReady
    ) {
      status = "prep_needed";
    }

    await ctx.db.patch(args.id, {
      prepStatus,
      status,
      updatedAt: Date.now(),
    });

    if (status === "prep_ready") {
      await ctx.db.insert("activities", {
        type: "session_prep",
        title: `Session ready: ${session.studentName}`,
        description: `${session.subject} at ${new Date(session.scheduledAt).toLocaleTimeString()}`,
        sessionId: args.id,
        createdAt: Date.now(),
      });
    }
  },
});

export const setTranscript = mutation({
  args: {
    id: v.id("tutoringSessions"),
    transcriptId: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session) throw new Error("Session not found");

    const prepStatus = { ...session.prepStatus, transcriptFound: true };

    await ctx.db.patch(args.id, {
      transcriptId: args.transcriptId,
      prepStatus,
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("tutoringSessions"),
    subject: v.optional(v.string()),
    scheduledAt: v.optional(v.number()),
    duration: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const filteredUpdates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filteredUpdates[key] = value;
      }
    }

    await ctx.db.patch(id, filteredUpdates);
  },
});

export const remove = mutation({
  args: { id: v.id("tutoringSessions") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
