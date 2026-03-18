import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("students").order("asc").collect();
  },
});

export const get = query({
  args: { id: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("students")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .first();
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const students = await ctx.db.query("students").collect();

    const subjects = students.flatMap((s) => s.subjects);
    const subjectCounts: Record<string, number> = {};
    for (const subject of subjects) {
      subjectCounts[subject] = (subjectCounts[subject] || 0) + 1;
    }

    return {
      total: students.length,
      bySubject: subjectCounts,
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    name: v.string(),
    subjects: v.array(v.string()),
    grade: v.optional(v.string()),
    region: v.optional(v.string()),
    parentName: v.optional(v.string()),
    parentEmail: v.optional(v.string()),
    notes: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    return await ctx.db.insert("students", {
      name: args.name,
      subjects: args.subjects,
      grade: args.grade,
      region: args.region,
      parentName: args.parentName,
      parentEmail: args.parentEmail,
      notes: args.notes,
      color: args.color || "blue",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("students"),
    name: v.optional(v.string()),
    subjects: v.optional(v.array(v.string())),
    grade: v.optional(v.string()),
    region: v.optional(v.string()),
    parentName: v.optional(v.string()),
    parentEmail: v.optional(v.string()),
    notes: v.optional(v.string()),
    color: v.optional(v.string()),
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
  args: { id: v.id("students") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
