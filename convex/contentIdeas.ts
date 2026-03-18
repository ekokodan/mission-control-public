import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("contentIdeas").order("desc").collect();
  },
});

export const listByStatus = query({
  args: {
    status: v.union(
      v.literal("idea"),
      v.literal("scripted"),
      v.literal("filmed"),
      v.literal("edited"),
      v.literal("published")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("contentIdeas")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .collect();
  },
});

export const listByCategory = query({
  args: {
    category: v.union(
      v.literal("french"),
      v.literal("ai"),
      v.literal("neuroscience"),
      v.literal("education"),
      v.literal("other")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("contentIdeas")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("contentIdeas") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("contentIdeas").collect();
    return {
      total: ideas.length,
      byStatus: {
        idea: ideas.filter((i) => i.status === "idea").length,
        scripted: ideas.filter((i) => i.status === "scripted").length,
        filmed: ideas.filter((i) => i.status === "filmed").length,
        edited: ideas.filter((i) => i.status === "edited").length,
        published: ideas.filter((i) => i.status === "published").length,
      },
    };
  },
});

export const listByStream = query({
  args: {
    stream: v.string(),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("contentIdeas").order("desc").collect();
    return all.filter((idea) => idea.stream === args.stream);
  },
});

export const streamStats = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("contentIdeas").collect();
    const streams: Record<string, number> = {};
    
    for (const idea of ideas) {
      if (idea.stream) {
        streams[idea.stream] = (streams[idea.stream] || 0) + 1;
      }
    }
    
    return streams;
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    title: v.string(),
    hook: v.optional(v.string()),
    category: v.union(
      v.literal("french"),
      v.literal("ai"),
      v.literal("neuroscience"),
      v.literal("education"),
      v.literal("other")
    ),
    format: v.optional(v.union(v.literal("short"), v.literal("medium"), v.literal("long"))),
    platform: v.optional(v.array(v.string())),
    status: v.optional(
      v.union(
        v.literal("idea"),
        v.literal("scripted"),
        v.literal("filmed"),
        v.literal("edited"),
        v.literal("published")
      )
    ),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    thoughtId: v.optional(v.id("thoughts")),
    projectId: v.optional(v.id("projects")),
    // v2 fields
    stream: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    dueDate: v.optional(v.number()),
    platforms: v.optional(v.array(v.string())),
    script: v.optional(v.string()),
    researchId: v.optional(v.id("contentResearch")),
    videoPath: v.optional(v.string()),
    thumbnailPath: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("contentIdeas", {
      title: args.title,
      hook: args.hook,
      category: args.category,
      format: args.format,
      platform: args.platform,
      status: args.status ?? "idea",
      source: args.source,
      sourceUrl: args.sourceUrl,
      notes: args.notes,
      publishedUrl: args.publishedUrl,
      thoughtId: args.thoughtId,
      projectId: args.projectId,
      stream: args.stream,
      priority: args.priority,
      dueDate: args.dueDate,
      platforms: args.platforms,
      script: args.script,
      researchId: args.researchId,
      videoPath: args.videoPath,
      thumbnailPath: args.thumbnailPath,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("contentIdeas"),
    title: v.optional(v.string()),
    hook: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("french"),
        v.literal("ai"),
        v.literal("neuroscience"),
        v.literal("education"),
        v.literal("other")
      )
    ),
    format: v.optional(v.union(v.literal("short"), v.literal("medium"), v.literal("long"))),
    platform: v.optional(v.array(v.string())),
    status: v.optional(
      v.union(
        v.literal("idea"),
        v.literal("scripted"),
        v.literal("filmed"),
        v.literal("edited"),
        v.literal("published")
      )
    ),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    notes: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    thoughtId: v.optional(v.id("thoughts")),
    projectId: v.optional(v.id("projects")),
    // v2 fields
    stream: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    dueDate: v.optional(v.number()),
    platforms: v.optional(v.array(v.string())),
    script: v.optional(v.string()),
    researchId: v.optional(v.id("contentResearch")),
    videoPath: v.optional(v.string()),
    thumbnailPath: v.optional(v.string()),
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
  args: { id: v.id("contentIdeas") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
