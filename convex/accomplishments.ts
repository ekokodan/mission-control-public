import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== QUERIES ====================

/**
 * List accomplishments, optionally filtered by month
 */
export const list = query({
  args: {
    month: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let accomplishments = await ctx.db.query("accomplishments").order("desc").collect();
    
    // Filter by month if provided
    if (args.month) {
      accomplishments = accomplishments.filter(acc => {
        const accMonth = acc.completedAt.substring(0, 7);
        return accMonth === args.month;
      });
    }
    
    // Sort by completedAt descending
    accomplishments.sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    
    // Apply limit
    if (args.limit) {
      accomplishments = accomplishments.slice(0, args.limit);
    }
    
    return accomplishments;
  },
});

/**
 * Get accomplishment summary for a month
 */
export const getSummary = query({
  args: { month: v.string() },
  handler: async (ctx, args) => {
    const accomplishments = await ctx.db.query("accomplishments").collect();
    
    // Filter by month
    const monthAccomplishments = accomplishments.filter(acc => {
      const accMonth = acc.completedAt.substring(0, 7);
      return accMonth === args.month;
    });
    
    // Count unique goals advanced
    const uniqueGoals = new Set(
      monthAccomplishments
        .filter(acc => acc.goalId)
        .map(acc => acc.goalId)
    );
    
    // Find top domain
    const domainCounts: Record<string, number> = {};
    monthAccomplishments.forEach(acc => {
      acc.domains.forEach(d => {
        domainCounts[d] = (domainCounts[d] || 0) + 1;
      });
    });
    
    const sortedDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]);
    const topDomain = sortedDomains[0]?.[0] || "product";
    
    return {
      count: monthAccomplishments.length,
      goalsAdvanced: uniqueGoals.size,
      topDomain,
    };
  },
});

/**
 * Get monthly report
 */
export const getMonthlyReport = query({
  args: { month: v.string() },
  handler: async (ctx, args) => {
    const report = await ctx.db
      .query("monthlyReports")
      .withIndex("by_month", (q) => q.eq("month", args.month))
      .first();
    
    return report?.data || null;
  },
});

// ==================== MUTATIONS ====================

/**
 * Create a new accomplishment
 */
export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    completedAt: v.optional(v.string()),
    source: v.optional(v.union(
      v.literal("manual"),
      v.literal("extraction"),
      v.literal("triage"),
      v.literal("thought-promoted"),
      v.literal("stretch-goal"),
      v.literal("milestone")
    )),
    sourceId: v.optional(v.string()),
    domains: v.array(v.string()),
    goalId: v.optional(v.id("quarterlyGoals")),
    impact: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("accomplishments", {
      title: args.title,
      description: args.description,
      completedAt: args.completedAt || new Date().toISOString(),
      source: args.source || "manual",
      sourceId: args.sourceId,
      domains: args.domains,
      goalId: args.goalId,
      impact: args.impact,
      createdAt: Date.now(),
    });
  },
});

/**
 * Update an accomplishment
 */
export const update = mutation({
  args: {
    id: v.id("accomplishments"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    domains: v.optional(v.array(v.string())),
    impact: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return { success: true };
  },
});

/**
 * Delete an accomplishment
 */
export const deleteAccomplishment = mutation({
  args: { id: v.id("accomplishments") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

/**
 * Save monthly report
 */
export const saveMonthlyReport = mutation({
  args: {
    month: v.string(),
    data: v.any(),
  },
  handler: async (ctx, args) => {
    // Check if report already exists
    const existing = await ctx.db
      .query("monthlyReports")
      .withIndex("by_month", (q) => q.eq("month", args.month))
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, { data: args.data });
      return existing._id;
    }
    
    return await ctx.db.insert("monthlyReports", {
      month: args.month,
      data: args.data,
      createdAt: Date.now(),
    });
  },
});

/**
 * Calculate goal alignment (drift detection)
 */
export const getGoalAlignment = query({
  args: { daysBack: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const daysBack = args.daysBack || 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);
    const cutoffTimestamp = cutoffDate.getTime();
    
    // Get recent thoughts
    const thoughts = await ctx.db.query("thoughts").collect();
    const recentThoughts = thoughts.filter(t => t.timestamp >= cutoffTimestamp);
    
    // Count where ideas are going
    const ideaDomainCounts: Record<string, number> = {};
    let totalIdeas = 0;
    
    recentThoughts.forEach(t => {
      t.domains.forEach(d => {
        ideaDomainCounts[d] = (ideaDomainCounts[d] || 0) + 1;
        totalIdeas++;
      });
    });
    
    // Normalize to percentages
    const ideaDomains: Record<string, number> = {};
    Object.entries(ideaDomainCounts).forEach(([domain, count]) => {
      ideaDomains[domain] = totalIdeas > 0 ? (count / totalIdeas) * 100 : 0;
    });
    
    // Mock goal domains with equal weight (in real system, would have explicit domains)
    // TODO: Pull from actual goals once goals have domain weights
    const goalDomains: Record<string, number> = {
      product: 30,
      education: 40,
      content: 15,
      thinkfirst: 15,
    };
    
    // Calculate alignment score
    const allDomains = new Set([
      ...Object.keys(ideaDomains),
      ...Object.keys(goalDomains),
    ]);
    
    let alignmentSum = 0;
    const misalignments: { domain: string; ideaPct: number; goalPct: number }[] = [];
    
    allDomains.forEach(domain => {
      const ideaPct = ideaDomains[domain] || 0;
      const goalPct = goalDomains[domain] || 0;
      
      const maxPct = Math.max(ideaPct, goalPct);
      const minPct = Math.min(ideaPct, goalPct);
      const domainAlignment = maxPct > 0 ? (minPct / maxPct) * 100 : 100;
      
      const weight = Math.max(ideaPct, goalPct) / 100;
      alignmentSum += domainAlignment * weight;
      
      const diff = Math.abs(ideaPct - goalPct);
      if (diff > 15) {
        misalignments.push({
          domain,
          ideaPct: Math.round(ideaPct),
          goalPct: Math.round(goalPct),
        });
      }
    });
    
    return {
      goalDomains,
      ideaDomains,
      driftScore: Math.round(alignmentSum),
      misalignments: misalignments.sort((a, b) =>
        Math.abs(b.ideaPct - b.goalPct) - Math.abs(a.ideaPct - a.goalPct)
      ),
    };
  },
});
