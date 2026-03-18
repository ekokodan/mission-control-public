import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== HELPER FUNCTIONS ====================

function getCurrentQuarter(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  return `${year}-Q${quarter}`;
}

function getCurrentMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getCurrentWeek(): string {
  const now = new Date();
  const jan4 = new Date(now.getFullYear(), 0, 4);
  const dayOfWeek = jan4.getDay() || 7;
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));
  
  const diff = now.getTime() - mondayOfWeek1.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const week = Math.floor(diff / oneWeek) + 1;
  
  return `${now.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

// ==================== QUARTERLY GOALS ====================

export const getQuarterlyGoals = query({
  args: {
    quarter: v.optional(v.string()),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let goals;
    
    if (args.quarter) {
      goals = await ctx.db
        .query("quarterlyGoals")
        .withIndex("by_quarter", (q) => q.eq("quarter", args.quarter!))
        .collect();
    } else {
      goals = await ctx.db.query("quarterlyGoals").collect();
    }
    
    if (args.activeOnly) {
      goals = goals.filter(g => g.status === "active");
    }
    
    // Include milestones for each goal
    const goalsWithMilestones = await Promise.all(
      goals.map(async (goal) => {
        const milestones = await ctx.db
          .query("monthlyMilestones")
          .withIndex("by_goal", (q) => q.eq("goalId", goal._id))
          .collect();
        return { ...goal, milestones };
      })
    );
    
    return goalsWithMilestones;
  },
});

export const getGoalById = query({
  args: { id: v.id("quarterlyGoals") },
  handler: async (ctx, args) => {
    const goal = await ctx.db.get(args.id);
    if (!goal) return null;
    
    const milestones = await ctx.db
      .query("monthlyMilestones")
      .withIndex("by_goal", (q) => q.eq("goalId", args.id))
      .collect();
    
    return { ...goal, milestones };
  },
});

export const getGoalProgress = query({
  args: { goalId: v.id("quarterlyGoals") },
  handler: async (ctx, args) => {
    const milestones = await ctx.db
      .query("monthlyMilestones")
      .withIndex("by_goal", (q) => q.eq("goalId", args.goalId))
      .collect();
    
    if (milestones.length === 0) return 0;
    
    const completed = milestones.filter(m => m.status === "done").length;
    return Math.round((completed / milestones.length) * 100);
  },
});

export const createGoal = mutation({
  args: {
    title: v.string(),
    quarter: v.optional(v.string()),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("quarterlyGoals", {
      title: args.title,
      quarter: args.quarter || getCurrentQuarter(),
      status: "active",
      description: args.description,
      color: args.color,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateGoal = mutation({
  args: {
    id: v.id("quarterlyGoals"),
    title: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("dropped"),
      v.literal("paused")
    )),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const { id, ...updates } = args;
    
    const updateData: any = { ...updates, updatedAt: now };
    
    if (updates.status === "completed") {
      updateData.completedAt = now;
    }
    
    await ctx.db.patch(id, updateData);
    return { success: true };
  },
});

export const deleteGoal = mutation({
  args: { id: v.id("quarterlyGoals") },
  handler: async (ctx, args) => {
    // Delete associated milestones
    const milestones = await ctx.db
      .query("monthlyMilestones")
      .withIndex("by_goal", (q) => q.eq("goalId", args.id))
      .collect();
    
    for (const milestone of milestones) {
      await ctx.db.delete(milestone._id);
    }
    
    // Delete the goal
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// ==================== MONTHLY MILESTONES ====================

export const getMonthlyMilestones = query({
  args: {
    goalId: v.optional(v.id("quarterlyGoals")),
    month: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.goalId) {
      return await ctx.db
        .query("monthlyMilestones")
        .withIndex("by_goal", (q) => q.eq("goalId", args.goalId!))
        .collect();
    }
    
    if (args.month) {
      return await ctx.db
        .query("monthlyMilestones")
        .withIndex("by_month", (q) => q.eq("month", args.month!))
        .collect();
    }
    
    return await ctx.db.query("monthlyMilestones").collect();
  },
});

export const createMilestone = mutation({
  args: {
    goalId: v.id("quarterlyGoals"),
    title: v.string(),
    month: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("monthlyMilestones", {
      goalId: args.goalId,
      title: args.title,
      month: args.month || getCurrentMonth(),
      status: "todo",
      createdAt: Date.now(),
    });
  },
});

export const updateMilestone = mutation({
  args: {
    id: v.id("monthlyMilestones"),
    title: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("todo"),
      v.literal("in-progress"),
      v.literal("done"),
      v.literal("dropped")
    )),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const updateData: any = { ...updates };
    
    if (updates.status === "done") {
      updateData.completedAt = Date.now();
    }
    
    await ctx.db.patch(id, updateData);
    return { success: true };
  },
});

export const deleteMilestone = mutation({
  args: { id: v.id("monthlyMilestones") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// ==================== WEEKLY STRETCHES ====================

export const getWeeklyStretches = query({
  args: { week: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const week = args.week || getCurrentWeek();
    return await ctx.db
      .query("weeklyStretches")
      .withIndex("by_week", (q) => q.eq("week", week))
      .collect();
  },
});

export const createStretch = mutation({
  args: {
    title: v.string(),
    week: v.optional(v.string()),
    goalId: v.optional(v.id("quarterlyGoals")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("weeklyStretches", {
      title: args.title,
      week: args.week || getCurrentWeek(),
      goalId: args.goalId,
      status: "committed",
      linkedThoughts: [],
      createdAt: Date.now(),
    });
  },
});

export const updateStretch = mutation({
  args: {
    id: v.id("weeklyStretches"),
    title: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("committed"),
      v.literal("completed"),
      v.literal("missed"),
      v.literal("dropped")
    )),
    goalId: v.optional(v.id("quarterlyGoals")),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const updateData: any = { ...updates };
    
    if (updates.status === "completed") {
      updateData.completedAt = Date.now();
    }
    
    await ctx.db.patch(id, updateData);
    return { success: true };
  },
});

export const linkThoughtToStretch = mutation({
  args: {
    stretchId: v.id("weeklyStretches"),
    thoughtId: v.string(),
  },
  handler: async (ctx, args) => {
    const stretch = await ctx.db.get(args.stretchId);
    if (!stretch) return { success: false };
    
    if (!stretch.linkedThoughts.includes(args.thoughtId)) {
      await ctx.db.patch(args.stretchId, {
        linkedThoughts: [...stretch.linkedThoughts, args.thoughtId],
      });
    }
    
    return { success: true };
  },
});

export const unlinkThoughtFromStretch = mutation({
  args: {
    stretchId: v.id("weeklyStretches"),
    thoughtId: v.string(),
  },
  handler: async (ctx, args) => {
    const stretch = await ctx.db.get(args.stretchId);
    if (!stretch) return { success: false };
    
    await ctx.db.patch(args.stretchId, {
      linkedThoughts: stretch.linkedThoughts.filter(id => id !== args.thoughtId),
    });
    
    return { success: true };
  },
});

export const deleteStretch = mutation({
  args: { id: v.id("weeklyStretches") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

// ==================== PROGRESS & STATS ====================

export const getProgress = query({
  args: {},
  handler: async (ctx) => {
    const currentQuarter = getCurrentQuarter();
    const currentMonth = getCurrentMonth();
    const currentWeek = getCurrentWeek();
    
    // Quarterly stats
    const goals = await ctx.db
      .query("quarterlyGoals")
      .withIndex("by_quarter", (q) => q.eq("quarter", currentQuarter))
      .collect();
    const activeGoals = goals.filter(g => g.status === "active");
    
    // Monthly stats
    const monthMilestones = await ctx.db
      .query("monthlyMilestones")
      .withIndex("by_month", (q) => q.eq("month", currentMonth))
      .collect();
    const completedMilestones = monthMilestones.filter(m => m.status === "done").length;
    
    // Weekly stats
    const weekStretches = await ctx.db
      .query("weeklyStretches")
      .withIndex("by_week", (q) => q.eq("week", currentWeek))
      .collect();
    const completedStretches = weekStretches.filter(s => s.status === "completed").length;
    
    return {
      quarterly: {
        count: activeGoals.length,
        quarter: currentQuarter,
      },
      monthly: {
        total: monthMilestones.length,
        completed: completedMilestones,
        completion: monthMilestones.length > 0
          ? Math.round((completedMilestones / monthMilestones.length) * 100)
          : 0,
      },
      weekly: {
        total: weekStretches.length,
        completed: completedStretches,
        completion: weekStretches.length > 0
          ? Math.round((completedStretches / weekStretches.length) * 100)
          : 0,
      },
    };
  },
});

// Export helper functions for use in components
export const helpers = {
  getCurrentQuarter,
  getCurrentMonth,
  getCurrentWeek,
};
