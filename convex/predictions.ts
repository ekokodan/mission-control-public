import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {
    studentName: v.optional(v.string()),
    type: v.optional(v.string()),
    unresolvedOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let results = await ctx.db.query("predictions").order("desc").collect();
    if (args.studentName) results = results.filter(p => p.studentName === args.studentName);
    if (args.type) results = results.filter(p => p.type === args.type);
    if (args.unresolvedOnly) results = results.filter(p => !p.resolved);
    return results;
  },
});

export const create = mutation({
  args: {
    studentName: v.string(),
    type: v.union(
      v.literal("struggle-forecast"),
      v.literal("engagement-alert"),
      v.literal("readiness-signal"),
      v.literal("churn-risk")
    ),
    subject: v.string(),
    topic: v.optional(v.string()),
    confidence: v.number(),
    prediction: v.string(),
    reasoning: v.string(),
    actionSuggestion: v.string(),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("predictions", {
      ...args,
      resolved: false,
      createdAt: Date.now(),
    });
  },
});

export const resolve = mutation({
  args: { id: v.id("predictions") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { resolved: true });
  },
});

export const stats = query({
  handler: async (ctx) => {
    const all = await ctx.db.query("predictions").collect();
    const unresolved = all.filter(p => !p.resolved);
    const byType = {
      struggles: unresolved.filter(p => p.type === "struggle-forecast").length,
      engagement: unresolved.filter(p => p.type === "engagement-alert").length,
      readiness: unresolved.filter(p => p.type === "readiness-signal").length,
      churn: unresolved.filter(p => p.type === "churn-risk").length,
    };
    const highConfidence = unresolved.filter(p => p.confidence >= 75);

    return {
      total: all.length,
      active: unresolved.length,
      byType,
      highConfidence: highConfidence.length,
      studentsWithAlerts: [...new Set(unresolved.map(p => p.studentName))].length,
    };
  },
});
