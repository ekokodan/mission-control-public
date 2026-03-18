import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== PIPELINES ====================

export const listPipelines = query({
  handler: async (ctx) => {
    return await ctx.db.query("pipelines").order("desc").collect();
  },
});

export const createPipeline = mutation({
  args: {
    pipelineId: v.string(),
    name: v.string(),
    description: v.string(),
    trigger: v.string(),
    steps: v.array(v.object({
      id: v.string(),
      action: v.string(),
      description: v.string(),
    })),
    enabled: v.boolean(),
    sourceAgent: v.optional(v.string()),
    targetAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("pipelines", {
      ...args,
      runCount: 0,
      lastRun: null,
      lastStatus: null,
      createdAt: Date.now(),
    });
  },
});

export const updatePipeline = mutation({
  args: {
    id: v.id("pipelines"),
    enabled: v.optional(v.boolean()),
    lastRun: v.optional(v.number()),
    lastStatus: v.optional(v.string()),
    runCount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const clean = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await ctx.db.patch(id, clean);
  },
});

// ==================== PIPELINE RUNS ====================

export const listRuns = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("pipelineRuns")
      .order("desc")
      .take(args.limit || 20);
  },
});

export const createRun = mutation({
  args: {
    pipelineId: v.string(),
    pipelineName: v.string(),
    trigger: v.string(),
    status: v.union(
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("awaiting-approval")
    ),
    steps: v.array(v.object({
      id: v.string(),
      status: v.string(),
      output: v.optional(v.string()),
      startedAt: v.optional(v.number()),
      completedAt: v.optional(v.number()),
    })),
    context: v.optional(v.object({
      student: v.optional(v.string()),
      transcript: v.optional(v.string()),
      initiatedBy: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("pipelineRuns", {
      ...args,
      startedAt: Date.now(),
      completedAt: null,
    });
  },
});

export const updateRun = mutation({
  args: {
    id: v.id("pipelineRuns"),
    status: v.optional(v.union(
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("awaiting-approval")
    )),
    completedAt: v.optional(v.number()),
    steps: v.optional(v.array(v.object({
      id: v.string(),
      status: v.string(),
      output: v.optional(v.string()),
      startedAt: v.optional(v.number()),
      completedAt: v.optional(v.number()),
    }))),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const clean = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await ctx.db.patch(id, clean);
  },
});

// ==================== STATS ====================

export const stats = query({
  handler: async (ctx) => {
    const pipelines = await ctx.db.query("pipelines").collect();
    const runs = await ctx.db.query("pipelineRuns").collect();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const runsToday = runs.filter(r => r.startedAt >= todayMs);
    const activeRuns = runs.filter(r => r.status === "running");
    const failedToday = runsToday.filter(r => r.status === "failed");

    return {
      totalPipelines: pipelines.length,
      enabledPipelines: pipelines.filter(p => p.enabled).length,
      totalRuns: runs.length,
      runsToday: runsToday.length,
      activeRuns: activeRuns.length,
      failedToday: failedToday.length,
      awaitingApproval: runs.filter(r => r.status === "awaiting-approval").length,
    };
  },
});
