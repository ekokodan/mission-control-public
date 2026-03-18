import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";

// Get today's brief
export const getToday = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().slice(0, 10);
    return await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();
  },
});

// Get brief by date
export const getByDate = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
  },
});

// Get recent briefs (last 7 days)
export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("morningBriefs")
      .withIndex("by_date")
      .order("desc")
      .take(args.limit ?? 7);
  },
});

// Upsert a brief (create or update)
export const upsert = mutation({
  args: {
    date: v.string(),
    schedule: v.any(),
    cronDeliveries: v.optional(v.any()),
    actionItems: v.any(),
    brainDump: v.optional(v.any()),
    status: v.optional(v.string()),
    starred: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();

    const data = {
      date: args.date,
      generatedAt: Date.now(),
      schedule: args.schedule,
      cronDeliveries: args.cronDeliveries ?? [],
      actionItems: args.actionItems,
      brainDump: args.brainDump,
      status: (args.status as "generating" | "ready" | "read") ?? "ready",
      starred: args.starred,
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    } else {
      return await ctx.db.insert("morningBriefs", {
        ...data,
        readAt: undefined,
      });
    }
  },
});

// Mark brief as read
export const markRead = mutation({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const brief = await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
    if (brief) {
      await ctx.db.patch(brief._id, { status: "read", readAt: Date.now() });
    }
  },
});

// Toggle action item completion
export const toggleActionItem = mutation({
  args: { date: v.string(), itemId: v.string() },
  handler: async (ctx, args) => {
    const brief = await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
    if (!brief) return;
    
    const items = brief.actionItems.map((item: any) =>
      item.id === args.itemId ? { ...item, completed: !item.completed } : item
    );
    await ctx.db.patch(brief._id, { actionItems: items });
  },
});

// Toggle star on a cron delivery
export const toggleDeliveryStar = mutation({
  args: { date: v.string(), deliveryIndex: v.number() },
  handler: async (ctx, args) => {
    const brief = await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
    if (!brief) return;
    
    const deliveries = [...(brief.cronDeliveries || [])];
    if (deliveries[args.deliveryIndex]) {
      deliveries[args.deliveryIndex] = {
        ...deliveries[args.deliveryIndex],
        starred: !deliveries[args.deliveryIndex].starred,
      };
    }
    await ctx.db.patch(brief._id, { cronDeliveries: deliveries });
  },
});

// Toggle star on entire brief
export const toggleBriefStar = mutation({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const brief = await ctx.db
      .query("morningBriefs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .first();
    if (brief) {
      await ctx.db.patch(brief._id, { starred: !brief.starred });
    }
  },
});

// Get all starred deliveries across all briefs
export const getStarred = query({
  args: {},
  handler: async (ctx) => {
    const briefs = await ctx.db
      .query("morningBriefs")
      .order("desc")
      .take(90); // Last 90 days
    
    const starred = [];
    for (const brief of briefs) {
      for (const delivery of brief.cronDeliveries || []) {
        if (delivery.starred) {
          starred.push({ ...delivery, date: brief.date });
        }
      }
      if (brief.starred) {
        starred.push({ type: "brief", date: brief.date, generatedAt: brief.generatedAt });
      }
    }
    return starred;
  },
});

// Search across briefs
export const search = query({
  args: { query: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const briefs = await ctx.db
      .query("morningBriefs")
      .order("desc")
      .take(90);
    
    const q = args.query.toLowerCase();
    const results = [];
    
    for (const brief of briefs) {
      for (const delivery of brief.cronDeliveries || []) {
        if (
          delivery.fullContent.toLowerCase().includes(q) ||
          delivery.summary.toLowerCase().includes(q) ||
          delivery.cronJobName.toLowerCase().includes(q)
        ) {
          results.push({ ...delivery, date: brief.date });
        }
      }
      for (const item of brief.actionItems || []) {
        if (item.text.toLowerCase().includes(q)) {
          results.push({ type: "action", ...item, date: brief.date });
        }
      }
    }
    
    return results.slice(0, args.limit ?? 20);
  },
});
