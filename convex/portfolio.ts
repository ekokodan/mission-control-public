import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ==================== POSITIONS ====================

export const list = query({
  args: {
    status: v.optional(v.union(
      v.literal("watching"),
      v.literal("planned"),
      v.literal("active"),
      v.literal("closed")
    )),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("portfolioPositions")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .collect();
    }
    return await ctx.db.query("portfolioPositions").collect();
  },
});

export const get = query({
  args: { ticker: v.string() },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("portfolioPositions")
      .withIndex("by_ticker", (q) => q.eq("ticker", args.ticker))
      .first();
    return results;
  },
});

export const create = mutation({
  args: {
    ticker: v.string(),
    name: v.string(),
    type: v.union(v.literal("stock"), v.literal("etf"), v.literal("leveraged"), v.literal("commodity")),
    exchange: v.string(),
    status: v.union(v.literal("watching"), v.literal("planned"), v.literal("active"), v.literal("closed")),
    shares: v.optional(v.number()),
    avgCost: v.optional(v.number()),
    currentPrice: v.optional(v.number()),
    currency: v.string(),
    thesis: v.string(),
    sector: v.string(),
    timeHorizon: v.optional(v.union(v.literal("day"), v.literal("swing"), v.literal("position"), v.literal("long"))),
    stopLoss: v.optional(v.number()),
    targetPrice: v.optional(v.number()),
    riskLevel: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("portfolioPositions", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("portfolioPositions"),
    shares: v.optional(v.number()),
    avgCost: v.optional(v.number()),
    currentPrice: v.optional(v.number()),
    status: v.optional(v.union(v.literal("watching"), v.literal("planned"), v.literal("active"), v.literal("closed"))),
    notes: v.optional(v.string()),
    stopLoss: v.optional(v.number()),
    targetPrice: v.optional(v.number()),
    thesis: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Position not found");
    // Filter out undefined values
    const updates: Record<string, any> = { updatedAt: Date.now() };
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) updates[k] = v;
    }
    await ctx.db.patch(id, updates);
  },
});

export const updatePrice = mutation({
  args: {
    ticker: v.string(),
    price: v.number(),
    change: v.optional(v.number()),
    changePercent: v.optional(v.number()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    // Update the position's current price
    const position = await ctx.db
      .query("portfolioPositions")
      .withIndex("by_ticker", (q) => q.eq("ticker", args.ticker))
      .first();
    if (position) {
      await ctx.db.patch(position._id, {
        currentPrice: args.price,
        updatedAt: now,
      });
    }
    // Add to price history
    await ctx.db.insert("portfolioPriceHistory", {
      ticker: args.ticker,
      price: args.price,
      change: args.change,
      changePercent: args.changePercent,
      source: args.source || "manual",
      timestamp: now,
    });
  },
});

export const close = mutation({
  args: {
    id: v.id("portfolioPositions"),
    closedPrice: v.number(),
    closedReason: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: "closed",
      closedAt: Date.now(),
      closedPrice: args.closedPrice,
      closedReason: args.closedReason,
      updatedAt: Date.now(),
    });
  },
});

// ==================== PRICE HISTORY ====================

export const getPriceHistory = query({
  args: {
    ticker: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("portfolioPriceHistory")
      .withIndex("by_ticker", (q) => q.eq("ticker", args.ticker))
      .order("desc")
      .take(args.limit ?? 50);
    return results;
  },
});

// ==================== PORTFOLIO STATS ====================

export const getPortfolioStats = query({
  args: {},
  handler: async (ctx) => {
    const positions = await ctx.db
      .query("portfolioPositions")
      .collect();

    const activePositions = positions.filter((p) => p.status === "active");

    let totalInvested = 0;
    let totalCurrentValue = 0;

    for (const pos of activePositions) {
      if (pos.shares && pos.avgCost) {
        totalInvested += pos.shares * pos.avgCost;
      }
      if (pos.shares && pos.currentPrice) {
        totalCurrentValue += pos.shares * pos.currentPrice;
      }
    }

    const totalPnl = totalCurrentValue - totalInvested;
    const totalPnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalCurrentValue,
      totalPnl,
      totalPnlPct,
      activeCount: activePositions.length,
      watchingCount: positions.filter((p) => p.status === "watching").length,
      plannedCount: positions.filter((p) => p.status === "planned").length,
      closedCount: positions.filter((p) => p.status === "closed").length,
    };
  },
});

// ==================== MACRO SIGNALS ====================

export const listSignals = query({
  args: {
    activeOnly: v.optional(v.boolean()),
    category: v.optional(v.union(
      v.literal("geopolitical"),
      v.literal("monetary"),
      v.literal("commodity"),
      v.literal("regulatory"),
      v.literal("earnings"),
      v.literal("sentiment")
    )),
  },
  handler: async (ctx, args) => {
    let results;
    if (args.activeOnly !== false) {
      results = await ctx.db
        .query("macroSignals")
        .withIndex("by_active", (q) => q.eq("active", true))
        .collect();
    } else {
      results = await ctx.db.query("macroSignals").collect();
    }
    if (args.category) {
      results = results.filter((s) => s.category === args.category);
    }
    // Sort by severity then createdAt desc
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    results.sort((a, b) => {
      const sevDiff = severityOrder[a.severity] - severityOrder[b.severity];
      if (sevDiff !== 0) return sevDiff;
      return b.createdAt - a.createdAt;
    });
    return results;
  },
});

export const createSignal = mutation({
  args: {
    title: v.string(),
    category: v.union(
      v.literal("geopolitical"),
      v.literal("monetary"),
      v.literal("commodity"),
      v.literal("regulatory"),
      v.literal("earnings"),
      v.literal("sentiment")
    ),
    impact: v.union(v.literal("bullish"), v.literal("bearish"), v.literal("neutral"), v.literal("uncertain")),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
    description: v.string(),
    affectedTickers: v.optional(v.array(v.string())),
    affectedSectors: v.optional(v.array(v.string())),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("macroSignals", {
      ...args,
      active: true,
      createdAt: Date.now(),
    });
  },
});

export const dismissSignal = mutation({
  args: { id: v.id("macroSignals") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { active: false });
  },
});

// ==================== SCENARIOS ====================

export const listScenarios = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.activeOnly !== false) {
      return await ctx.db
        .query("portfolioScenarios")
        .withIndex("by_active", (q) => q.eq("active", true))
        .collect();
    }
    return await ctx.db.query("portfolioScenarios").collect();
  },
});

export const createScenario = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    probability: v.number(),
    oilPriceRange: v.string(),
    impacts: v.array(v.object({
      ticker: v.string(),
      impact: v.union(v.literal("strong-bull"), v.literal("bull"), v.literal("neutral"), v.literal("bear"), v.literal("strong-bear")),
      note: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("portfolioScenarios", {
      ...args,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateScenario = mutation({
  args: {
    id: v.id("portfolioScenarios"),
    probability: v.optional(v.number()),
    oilPriceRange: v.optional(v.string()),
    impacts: v.optional(v.array(v.object({
      ticker: v.string(),
      impact: v.union(v.literal("strong-bull"), v.literal("bull"), v.literal("neutral"), v.literal("bear"), v.literal("strong-bear")),
      note: v.string(),
    }))),
    active: v.optional(v.boolean()),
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

// ==================== ALERTS ====================

export const listAlerts = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("portfolioAlerts").collect();
    if (args.activeOnly !== false) {
      return all.filter((a) => !a.dismissed);
    }
    return all;
  },
});

export const createAlert = mutation({
  args: {
    positionId: v.optional(v.id("portfolioPositions")),
    ticker: v.string(),
    type: v.union(v.literal("price-above"), v.literal("price-below"), v.literal("stop-loss"), v.literal("target-hit"), v.literal("custom")),
    threshold: v.optional(v.number()),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("portfolioAlerts", {
      ...args,
      triggered: false,
      dismissed: false,
      createdAt: Date.now(),
    });
  },
});

export const triggerAlert = mutation({
  args: { id: v.id("portfolioAlerts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      triggered: true,
      triggeredAt: Date.now(),
    });
  },
});

export const dismissAlert = mutation({
  args: { id: v.id("portfolioAlerts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { dismissed: true });
  },
});

// ==================== SEED ====================

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Check if already seeded
    const existing = await ctx.db.query("portfolioPositions").first();
    if (existing) return { status: "already_seeded" };

    // ---- Positions ----
    await ctx.db.insert("portfolioPositions", {
      ticker: "SU.TO",
      name: "Suncor Energy",
      type: "stock",
      exchange: "TSX",
      status: "planned",
      currency: "CAD",
      thesis: "Canadian oil producer outside Hormuz chokepoint. Benefits from supply disruption.",
      sector: "Energy",
      timeHorizon: "position",
      targetPrice: 95,
      stopLoss: 70,
      riskLevel: "medium",
      tags: ["hormuz", "canada-oil", "upstream"],
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioPositions", {
      ticker: "XEG",
      name: "iShares S&P/TSX Capped Energy ETF",
      type: "etf",
      exchange: "TSX",
      status: "planned",
      currency: "CAD",
      thesis: "Diversified Canadian energy. Broad exposure to oil sands producers.",
      sector: "Energy",
      timeHorizon: "position",
      riskLevel: "low",
      tags: ["hormuz", "canada-oil", "diversified"],
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioPositions", {
      ticker: "HOU",
      name: "BetaPro Crude Oil 2x Leveraged ETF",
      type: "leveraged",
      exchange: "TSX",
      status: "planned",
      currency: "CAD",
      thesis: "2x leveraged crude bet. High risk/reward on Hormuz closure.",
      sector: "Energy",
      timeHorizon: "swing",
      riskLevel: "high",
      tags: ["hormuz", "leveraged", "crude"],
      notes: "Stop loss: -15% from entry",
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioPositions", {
      ticker: "ENB.TO",
      name: "Enbridge",
      type: "stock",
      exchange: "TSX",
      status: "watching",
      currency: "CAD",
      thesis: "Pipeline/midstream play. Benefits from rerouting if Canada replaces ME supply.",
      sector: "Energy",
      riskLevel: "low",
      tags: ["pipeline", "midstream"],
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioPositions", {
      ticker: "TRP.TO",
      name: "TC Energy",
      type: "stock",
      exchange: "TSX",
      status: "watching",
      currency: "CAD",
      thesis: "Pipeline operator. Gains from increased Canadian oil transport demand.",
      sector: "Energy",
      riskLevel: "low",
      tags: ["pipeline", "midstream"],
      createdAt: now,
      updatedAt: now,
    });

    // ---- Macro Signals ----
    await ctx.db.insert("macroSignals", {
      title: "Strait of Hormuz Closure",
      category: "geopolitical",
      impact: "bullish",
      severity: "critical",
      description: "Iran's new supreme leader says Hormuz stays shut. ~20% of global oil supply blocked.",
      affectedTickers: ["SU.TO", "XEG", "HOU", "ENB.TO", "TRP.TO"],
      affectedSectors: ["Energy"],
      active: true,
      createdAt: now,
    });

    await ctx.db.insert("macroSignals", {
      title: "US Temporarily Lifts Russian Oil Sanctions",
      category: "geopolitical",
      impact: "bearish",
      severity: "high",
      description: "30-day license (through April 11) for Russian oil already at sea. Bessent hints at more.",
      affectedTickers: ["HOU"],
      affectedSectors: ["Energy"],
      active: true,
      createdAt: now,
    });

    await ctx.db.insert("macroSignals", {
      title: "Brent Crude Hits $100/barrel",
      category: "commodity",
      impact: "bullish",
      severity: "high",
      description: "First time above $100 since 2022. Market pricing in prolonged Hormuz disruption.",
      affectedTickers: ["SU.TO", "XEG", "HOU"],
      active: true,
      createdAt: now,
    });

    await ctx.db.insert("macroSignals", {
      title: "US-Iran Negotiations",
      category: "geopolitical",
      impact: "uncertain",
      severity: "critical",
      description: "US trying to strike deal with Iran to reopen Hormuz. If successful, oil dumps fast.",
      affectedTickers: ["HOU", "SU.TO", "XEG"],
      active: true,
      createdAt: now,
    });

    // ---- Scenarios ----
    await ctx.db.insert("portfolioScenarios", {
      name: "Hormuz stays closed + Russian oil temporary",
      description: "Base case: Hormuz remains blocked, Russian sanctions relief is temporary (30-day license expires).",
      probability: 50,
      oilPriceRange: "$100-120",
      impacts: [
        { ticker: "SU.TO", impact: "bull", note: "Canadian supply premium" },
        { ticker: "XEG", impact: "bull", note: "Broad energy gains" },
        { ticker: "HOU", impact: "strong-bull", note: "2x leverage amplifies" },
      ],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioScenarios", {
      name: "US-Iran deal reopens Hormuz",
      description: "Diplomatic resolution — Hormuz reopens, oil sells off sharply.",
      probability: 25,
      oilPriceRange: "$75-85",
      impacts: [
        { ticker: "SU.TO", impact: "bear", note: "Slight dip" },
        { ticker: "XEG", impact: "bear", note: "Moderate pullback" },
        { ticker: "HOU", impact: "strong-bear", note: "Leveraged losses" },
      ],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioScenarios", {
      name: "Hormuz closed + Russia sanctions fully lifted",
      description: "Hormuz stays blocked but Russian oil floods market — offsetting effects.",
      probability: 20,
      oilPriceRange: "$85-95",
      impacts: [
        { ticker: "SU.TO", impact: "neutral", note: "Offset effects" },
        { ticker: "XEG", impact: "neutral", note: "Mixed" },
        { ticker: "HOU", impact: "bear", note: "Lower crude ceiling" },
      ],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("portfolioScenarios", {
      name: "Full escalation (US strikes Iran)",
      description: "US military strikes Iran. Maximum supply panic. Oil spikes beyond $120.",
      probability: 5,
      oilPriceRange: "$120+",
      impacts: [
        { ticker: "SU.TO", impact: "strong-bull", note: "Supply panic" },
        { ticker: "XEG", impact: "strong-bull", note: "All energy surges" },
        { ticker: "HOU", impact: "strong-bull", note: "Maximum leverage payoff" },
      ],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    return { status: "seeded" };
  },
});
