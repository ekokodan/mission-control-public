import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("contentResearch").order("desc").collect();
  },
});

export const rawCount = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("contentResearch").collect();
    return { count: all.length, titles: all.map(r => r.title) };
  },
});

export const listByStatus = query({
  args: {
    status: v.union(
      v.literal("new"),
      v.literal("reviewed"),
      v.literal("promoted"),
      v.literal("dismissed")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("contentResearch")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .collect();
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const research = await ctx.db.query("contentResearch").collect();
    return {
      total: research.length,
      byStatus: {
        new: research.filter((r) => r.status === "new").length,
        reviewed: research.filter((r) => r.status === "reviewed").length,
        promoted: research.filter((r) => r.status === "promoted").length,
        dismissed: research.filter((r) => r.status === "dismissed").length,
      },
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    title: v.string(),
    summary: v.string(),
    category: v.string(),
    source: v.string(),
    sourceUrl: v.optional(v.string()),
    hookSuggestion: v.optional(v.string()),
    emotionalTrigger: v.optional(v.string()),
    formatSuggestion: v.optional(v.string()),
    relevanceScore: v.optional(v.number()),
    filmingNotes: v.optional(v.string()),
    ctaSuggestion: v.optional(v.string()),
    dynamicBreakdown: v.optional(v.string()),
    trendingSounds: v.optional(v.string()),
    timelinessWindow: v.optional(v.string()),
    competitorContext: v.optional(v.string()),
    audienceInsight: v.optional(v.string()),
    fullBrief: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("new"),
        v.literal("reviewed"),
        v.literal("promoted"),
        v.literal("dismissed")
      )
    ),
    cronJobName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("contentResearch", {
      title: args.title,
      summary: args.summary,
      category: args.category,
      source: args.source,
      sourceUrl: args.sourceUrl,
      hookSuggestion: args.hookSuggestion,
      emotionalTrigger: args.emotionalTrigger,
      formatSuggestion: args.formatSuggestion,
      relevanceScore: args.relevanceScore,
      filmingNotes: args.filmingNotes,
      ctaSuggestion: args.ctaSuggestion,
      dynamicBreakdown: args.dynamicBreakdown,
      trendingSounds: args.trendingSounds,
      timelinessWindow: args.timelinessWindow,
      competitorContext: args.competitorContext,
      audienceInsight: args.audienceInsight,
      fullBrief: args.fullBrief,
      status: args.status ?? "new",
      cronJobName: args.cronJobName,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const promote = mutation({
  args: {
    id: v.id("contentResearch"),
  },
  handler: async (ctx, args) => {
    const research = await ctx.db.get(args.id);
    if (!research) throw new Error("Research item not found");

    // Create a content idea from the research
    const contentId = await ctx.db.insert("contentIdeas", {
      title: research.title,
      hook: research.hookSuggestion,
      category: research.category as any,
      format: research.formatSuggestion as any,
      status: "idea",
      source: research.source,
      sourceUrl: research.sourceUrl,
      notes: research.summary,
      researchId: args.id,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Update research status
    await ctx.db.patch(args.id, {
      status: "promoted",
      promotedToId: contentId,
      updatedAt: Date.now(),
    });

    return contentId;
  },
});

export const update = mutation({
  args: {
    id: v.id("contentResearch"),
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    category: v.optional(v.string()),
    hookSuggestion: v.optional(v.string()),
    emotionalTrigger: v.optional(v.string()),
    formatSuggestion: v.optional(v.string()),
    relevanceScore: v.optional(v.number()),
    filmingNotes: v.optional(v.string()),
    ctaSuggestion: v.optional(v.string()),
    dynamicBreakdown: v.optional(v.string()),
    trendingSounds: v.optional(v.string()),
    timelinessWindow: v.optional(v.string()),
    competitorContext: v.optional(v.string()),
    audienceInsight: v.optional(v.string()),
    fullBrief: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, any> = { updatedAt: Date.now() };
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) updates[k] = v;
    }
    await ctx.db.patch(id, updates);
  },
});

export const dismiss = mutation({
  args: {
    id: v.id("contentResearch"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: "dismissed",
      updatedAt: Date.now(),
    });
  },
});

export const bulkDismiss = mutation({
  args: {
    ids: v.array(v.id("contentResearch")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    for (const id of args.ids) {
      await ctx.db.patch(id, {
        status: "dismissed",
        updatedAt: now,
      });
    }
  },
});

export const bulkCreate = mutation({
  args: {
    items: v.array(
      v.object({
        title: v.string(),
        summary: v.string(),
        category: v.string(),
        source: v.string(),
        sourceUrl: v.optional(v.string()),
        hookSuggestion: v.optional(v.string()),
        emotionalTrigger: v.optional(v.string()),
        formatSuggestion: v.optional(v.string()),
        relevanceScore: v.optional(v.number()),
        filmingNotes: v.optional(v.string()),
        ctaSuggestion: v.optional(v.string()),
        dynamicBreakdown: v.optional(v.string()),
        trendingSounds: v.optional(v.string()),
        timelinessWindow: v.optional(v.string()),
        competitorContext: v.optional(v.string()),
        audienceInsight: v.optional(v.string()),
        fullBrief: v.optional(v.string()),
        cronJobName: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const existing = await ctx.db.query("contentResearch").collect();
    const existingTitles = new Set(
      existing.map((r) => r.title.toLowerCase().trim())
    );

    let inserted = 0;
    let skipped = 0;
    for (const item of args.items) {
      const normalizedTitle = item.title.toLowerCase().trim();
      if (!normalizedTitle || existingTitles.has(normalizedTitle)) {
        skipped++;
        continue;
      }
      await ctx.db.insert("contentResearch", {
        title: item.title,
        summary: item.summary,
        category: item.category,
        source: item.source,
        sourceUrl: item.sourceUrl,
        hookSuggestion: item.hookSuggestion,
        emotionalTrigger: item.emotionalTrigger,
        formatSuggestion: item.formatSuggestion,
        relevanceScore: item.relevanceScore,
        filmingNotes: item.filmingNotes,
        ctaSuggestion: item.ctaSuggestion,
        dynamicBreakdown: item.dynamicBreakdown,
        trendingSounds: item.trendingSounds,
        timelinessWindow: item.timelinessWindow,
        competitorContext: item.competitorContext,
        audienceInsight: item.audienceInsight,
        fullBrief: item.fullBrief,
        status: "new" as const,
        cronJobName: item.cronJobName,
        createdAt: now,
        updatedAt: now,
      });
      existingTitles.add(normalizedTitle);
      inserted++;
    }
    return { inserted, skipped };
  },
});
