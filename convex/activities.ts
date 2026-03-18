import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("activities")
      .order("desc")
      .take(args.limit || 50);
  },
});

export const listByType = query({
  args: {
    type: v.union(
      v.literal("agent_started"),
      v.literal("agent_message"),
      v.literal("agent_completed"),
      v.literal("agent_error"),
      v.literal("task_created"),
      v.literal("task_updated"),
      v.literal("task_completed"),
      v.literal("cron_started"),
      v.literal("cron_completed"),
      v.literal("cron_failed"),
      v.literal("session_prep"),
      v.literal("memory_update"),
      v.literal("system")
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("activities")
      .withIndex("by_type", (q) => q.eq("type", args.type))
      .order("desc")
      .take(args.limit || 50);
  },
});

export const listByAgent = query({
  args: { agentId: v.id("agents"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("activities")
      .withIndex("by_agent", (q) => q.eq("agentId", args.agentId))
      .order("desc")
      .take(args.limit || 50);
  },
});

export const recent = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("activities")
      .order("desc")
      .take(20);
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    type: v.union(
      v.literal("agent_started"),
      v.literal("agent_message"),
      v.literal("agent_completed"),
      v.literal("agent_error"),
      v.literal("task_created"),
      v.literal("task_updated"),
      v.literal("task_completed"),
      v.literal("cron_started"),
      v.literal("cron_completed"),
      v.literal("cron_failed"),
      v.literal("session_prep"),
      v.literal("memory_update"),
      v.literal("system")
    ),
    title: v.string(),
    description: v.optional(v.string()),
    agentId: v.optional(v.id("agents")),
    taskId: v.optional(v.id("tasks")),
    cronJobId: v.optional(v.id("cronJobs")),
    sessionId: v.optional(v.id("tutoringSessions")),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activities", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const cleanup = mutation({
  args: { olderThanDays: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const days = args.olderThanDays || 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    const oldActivities = await ctx.db
      .query("activities")
      .withIndex("by_created", (q) => q.lt("createdAt", cutoff))
      .collect();

    for (const activity of oldActivities) {
      await ctx.db.delete(activity._id);
    }

    return { deleted: oldActivities.length };
  },
});
