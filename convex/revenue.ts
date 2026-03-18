import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("revenue").order("desc").collect();
  },
});

export const listByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("revenue")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .collect();
  },
});

export const listByStudent = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("revenue")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("revenue") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const records = await ctx.db.query("revenue").collect();
    const total = records.reduce((sum, r) => sum + r.amount, 0);
    const byType = {
      tutoring: records.filter((r) => r.type === "tutoring").reduce((sum, r) => sum + r.amount, 0),
      project: records.filter((r) => r.type === "project").reduce((sum, r) => sum + r.amount, 0),
      consulting: records.filter((r) => r.type === "consulting").reduce((sum, r) => sum + r.amount, 0),
      other: records.filter((r) => r.type === "other").reduce((sum, r) => sum + r.amount, 0),
    };
    return { total, byType, count: records.length };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    amount: v.number(),
    currency: v.optional(v.string()),
    type: v.union(v.literal("tutoring"), v.literal("project"), v.literal("consulting"), v.literal("other")),
    description: v.optional(v.string()),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("revenue", {
      projectId: args.projectId,
      studentId: args.studentId,
      amount: args.amount,
      currency: args.currency ?? "CAD",
      type: args.type,
      description: args.description,
      date: args.date,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("revenue"),
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    amount: v.optional(v.number()),
    currency: v.optional(v.string()),
    type: v.optional(v.union(v.literal("tutoring"), v.literal("project"), v.literal("consulting"), v.literal("other"))),
    description: v.optional(v.string()),
    date: v.optional(v.string()),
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

export const remove = mutation({
  args: { id: v.id("revenue") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
