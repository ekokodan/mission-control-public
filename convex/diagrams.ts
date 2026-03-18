import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// List all diagrams, optionally filtered by project
export const list = query({
  args: {
    project: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.project) {
      return await ctx.db
        .query("diagrams")
        .withIndex("by_project", (q) => q.eq("project", args.project))
        .order("desc")
        .collect();
    }
    return await ctx.db
      .query("diagrams")
      .withIndex("by_updated")
      .order("desc")
      .collect();
  },
});

// Get a single diagram by ID
export const getById = query({
  args: {
    id: v.id("diagrams"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a new diagram
export const create = mutation({
  args: {
    name: v.string(),
    project: v.optional(v.string()),
    description: v.optional(v.string()),
    direction: v.optional(v.string()),
    nodes: v.string(),
    edges: v.string(),
    groups: v.optional(v.string()),
    presentation: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("diagrams", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Update an existing diagram
export const update = mutation({
  args: {
    id: v.id("diagrams"),
    name: v.optional(v.string()),
    project: v.optional(v.string()),
    description: v.optional(v.string()),
    direction: v.optional(v.string()),
    nodes: v.optional(v.string()),
    edges: v.optional(v.string()),
    groups: v.optional(v.string()),
    presentation: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Diagram not found");
    }

    // Filter out undefined values and add updatedAt
    const filteredUpdates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filteredUpdates[key] = value;
      }
    }

    await ctx.db.patch(id, filteredUpdates);
    return id;
  },
});

// Delete a diagram
export const deleteDiagram = mutation({
  args: {
    id: v.id("diagrams"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Diagram not found");
    }
    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Duplicate a diagram
export const duplicate = mutation({
  args: {
    id: v.id("diagrams"),
    newName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const original = await ctx.db.get(args.id);
    if (!original) {
      throw new Error("Diagram not found");
    }

    const now = Date.now();
    const { _id, _creationTime, createdAt, updatedAt, ...data } = original;

    return await ctx.db.insert("diagrams", {
      ...data,
      name: args.newName || `${original.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    });
  },
});
