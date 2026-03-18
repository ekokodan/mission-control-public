import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("cronJobs").order("desc").collect();
  },
});

export const listEnabled = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("cronJobs")
      .withIndex("by_enabled", (q) => q.eq("enabled", true))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("cronJobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByJobId = query({
  args: { jobId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("cronJobs")
      .withIndex("by_job_id", (q) => q.eq("jobId", args.jobId))
      .first();
  },
});

export const getRecentRuns = query({
  args: { jobId: v.id("cronJobs"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("cronRuns")
      .withIndex("by_job", (q) => q.eq("jobId", args.jobId))
      .order("desc")
      .take(args.limit || 10);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const jobs = await ctx.db.query("cronJobs").collect();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const runs = await ctx.db
      .query("cronRuns")
      .withIndex("by_started", (q) => q.gte("startedAt", todayMs))
      .collect();

    return {
      total: jobs.length,
      enabled: jobs.filter((j) => j.enabled).length,
      runsToday: runs.length,
      successToday: runs.filter((r) => r.status === "success").length,
      failedToday: runs.filter((r) => r.status === "failed").length,
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    jobId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    schedule: v.string(),
    enabled: v.optional(v.boolean()),
    model: v.optional(v.string()),
    sessionTarget: v.optional(v.string()),
    payloadMessage: v.optional(v.string()),
    deliverChannel: v.optional(v.string()),
    deliverTo: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    return await ctx.db.insert("cronJobs", {
      jobId: args.jobId,
      name: args.name,
      description: args.description,
      schedule: args.schedule,
      enabled: args.enabled ?? true,
      model: args.model,
      sessionTarget: args.sessionTarget,
      payloadMessage: args.payloadMessage,
      deliverChannel: args.deliverChannel,
      deliverTo: args.deliverTo,
      createdAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("cronJobs"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    schedule: v.optional(v.string()),
    enabled: v.optional(v.boolean()),
    model: v.optional(v.string()),
    sessionTarget: v.optional(v.string()),
    payloadMessage: v.optional(v.string()),
    deliverChannel: v.optional(v.string()),
    deliverTo: v.optional(v.string()),
    lastError: v.optional(v.string()),
    lastDurationMs: v.optional(v.number()),
    nextRunAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const filteredUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filteredUpdates[key] = value;
      }
    }

    await ctx.db.patch(id, filteredUpdates);
  },
});

export const toggle = mutation({
  args: { id: v.id("cronJobs") },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.id);
    if (!job) throw new Error("Cron job not found");

    await ctx.db.patch(args.id, { enabled: !job.enabled });
  },
});

export const recordRunStart = mutation({
  args: {
    jobId: v.id("cronJobs"),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Cron job not found");

    const now = Date.now();

    const runId = await ctx.db.insert("cronRuns", {
      jobId: args.jobId,
      jobName: job.name,
      status: "running",
      startedAt: now,
    });

    await ctx.db.patch(args.jobId, { lastRunAt: now });

    await ctx.db.insert("activities", {
      type: "cron_started",
      title: `Cron started: ${job.name}`,
      cronJobId: args.jobId,
      createdAt: now,
    });

    return runId;
  },
});

export const recordRunComplete = mutation({
  args: {
    runId: v.id("cronRuns"),
    status: v.union(
      v.literal("success"),
      v.literal("failed"),
      v.literal("skipped")
    ),
    output: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const run = await ctx.db.get(args.runId);
    if (!run) throw new Error("Cron run not found");

    const now = Date.now();
    const duration = now - run.startedAt;

    await ctx.db.patch(args.runId, {
      status: args.status,
      completedAt: now,
      duration,
      output: args.output,
      error: args.error,
    });

    await ctx.db.patch(run.jobId, { lastStatus: args.status });

    const activityType = args.status === "success" ? "cron_completed" : "cron_failed";
    await ctx.db.insert("activities", {
      type: activityType,
      title: `Cron ${args.status}: ${run.jobName}`,
      description: args.error || `Duration: ${duration}ms`,
      cronJobId: run.jobId,
      createdAt: now,
    });
  },
});

export const syncRunState = mutation({
  args: {
    id: v.id("cronJobs"),
    lastRunAt: v.optional(v.number()),
    lastStatus: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = {};
    if (args.lastRunAt !== undefined) patch.lastRunAt = args.lastRunAt;
    if (args.lastStatus !== undefined) patch.lastStatus = args.lastStatus;
    if (Object.keys(patch).length > 0) {
      await ctx.db.patch(args.id, patch);
    }
  },
});

export const remove = mutation({
  args: { id: v.id("cronJobs") },
  handler: async (ctx, args) => {
    // Delete associated runs
    const runs = await ctx.db
      .query("cronRuns")
      .withIndex("by_job", (q) => q.eq("jobId", args.id))
      .collect();

    for (const run of runs) {
      await ctx.db.delete(run._id);
    }

    await ctx.db.delete(args.id);
  },
});
