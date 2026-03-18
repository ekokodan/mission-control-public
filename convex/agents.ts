import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("agents")
      .order("desc")
      .take(50);
  },
});

export const listActive = query({
  args: {},
  handler: async (ctx) => {
    const agents = await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    const running = await ctx.db
      .query("agents")
      .withIndex("by_status", (q) => q.eq("status", "running"))
      .collect();

    return [...agents, ...running].sort((a, b) => b.lastActivity - a.lastActivity);
  },
});

export const get = query({
  args: { id: v.id("agents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getBySessionKey = query({
  args: { sessionKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agents")
      .withIndex("by_session_key", (q) => q.eq("sessionKey", args.sessionKey))
      .first();
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const agents = await ctx.db.query("agents").collect();

    const active = agents.filter(
      (a) => a.status === "active" || a.status === "running"
    ).length;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const todayAgents = agents.filter((a) => a.startedAt >= todayMs);
    const totalCostToday = todayAgents.reduce((sum, a) => sum + a.cost, 0);
    const totalTokensToday = todayAgents.reduce((sum, a) => sum + a.tokenCount, 0);

    return {
      active,
      total: agents.length,
      costToday: totalCostToday,
      tokensToday: totalTokensToday,
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    sessionKey: v.string(),
    label: v.optional(v.string()),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const agentId = await ctx.db.insert("agents", {
      sessionKey: args.sessionKey,
      label: args.label,
      status: "active",
      model: args.model,
      cost: 0,
      tokenCount: 0,
      messageCount: 0,
      startedAt: now,
      lastActivity: now,
    });

    // Log activity
    await ctx.db.insert("activities", {
      type: "agent_started",
      title: `Agent started: ${args.label || args.sessionKey}`,
      description: `Model: ${args.model}`,
      agentId,
      createdAt: now,
    });

    return agentId;
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("agents"),
    status: v.union(
      v.literal("active"),
      v.literal("running"),
      v.literal("idle"),
      v.literal("done"),
      v.literal("error")
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const agent = await ctx.db.get(args.id);

    if (!agent) throw new Error("Agent not found");

    const updates: Record<string, unknown> = {
      status: args.status,
      lastActivity: now,
    };

    if (args.status === "done" || args.status === "error") {
      updates.endedAt = now;
      updates.duration = now - agent.startedAt;
    }

    await ctx.db.patch(args.id, updates);

    if (args.status === "done") {
      await ctx.db.insert("activities", {
        type: "agent_completed",
        title: `Agent completed: ${agent.label || agent.sessionKey}`,
        description: `Duration: ${Math.round((now - agent.startedAt) / 1000)}s, Cost: $${agent.cost.toFixed(4)}`,
        agentId: args.id,
        createdAt: now,
      });
    }
  },
});

export const recordMessage = mutation({
  args: {
    id: v.id("agents"),
    tokens: v.number(),
    cost: v.number(),
  },
  handler: async (ctx, args) => {
    const agent = await ctx.db.get(args.id);
    if (!agent) throw new Error("Agent not found");

    await ctx.db.patch(args.id, {
      tokenCount: agent.tokenCount + args.tokens,
      cost: agent.cost + args.cost,
      messageCount: agent.messageCount + 1,
      lastActivity: Date.now(),
    });
  },
});

export const setError = mutation({
  args: {
    id: v.id("agents"),
    error: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const agent = await ctx.db.get(args.id);
    if (!agent) throw new Error("Agent not found");

    await ctx.db.patch(args.id, {
      status: "error",
      error: args.error,
      endedAt: now,
      duration: now - agent.startedAt,
      lastActivity: now,
    });

    await ctx.db.insert("activities", {
      type: "agent_error",
      title: `Agent error: ${agent.label || agent.sessionKey}`,
      description: args.error,
      agentId: args.id,
      createdAt: now,
    });
  },
});

export const updateModel = mutation({
  args: { id: v.id("agents"), model: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { model: args.model, lastActivity: Date.now() });
  },
});

export const updateConfig = mutation({
  args: {
    id: v.id("agents"),
    description: v.optional(v.string()),
    config: v.optional(v.object({
      schedule: v.optional(v.string()),
      prompt: v.optional(v.string()),
      channelId: v.optional(v.string()),
      sessionTarget: v.optional(v.string()),
    })),
    linkedDocs: v.optional(v.array(v.object({
      name: v.string(),
      path: v.string(),
      type: v.union(
        v.literal("config"),
        v.literal("codex"),
        v.literal("skill"),
        v.literal("memory"),
        v.literal("prompt"),
        v.literal("other")
      ),
    }))),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const clean = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await ctx.db.patch(id, { ...clean, lastActivity: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("agents") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
