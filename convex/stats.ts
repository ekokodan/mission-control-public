import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getToday = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split("T")[0];

    return await ctx.db
      .query("dailyStats")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();
  },
});

export const getRange = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("dailyStats")
      .withIndex("by_date", (q) =>
        q.gte("date", args.startDate).lte("date", args.endDate)
      )
      .collect();
  },
});

export const getLast7Days = query({
  args: {},
  handler: async (ctx) => {
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split("T")[0]);
    }

    const stats = await ctx.db
      .query("dailyStats")
      .withIndex("by_date", (q) => q.gte("date", dates[0]).lte("date", dates[6]))
      .collect();

    return dates.map((date) => {
      const stat = stats.find((s) => s.date === date);
      return (
        stat || {
          date,
          totalCost: 0,
          totalTokens: 0,
          agentSessions: 0,
          tasksCompleted: 0,
          tutoringMinutes: 0,
          cronRunsSuccess: 0,
          cronRunsFailed: 0,
        }
      );
    });
  },
});

export const updateToday = mutation({
  args: {
    costDelta: v.optional(v.number()),
    tokensDelta: v.optional(v.number()),
    agentSessionsDelta: v.optional(v.number()),
    tasksCompletedDelta: v.optional(v.number()),
    tutoringMinutesDelta: v.optional(v.number()),
    cronSuccessDelta: v.optional(v.number()),
    cronFailedDelta: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0];

    let stats = await ctx.db
      .query("dailyStats")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();

    if (!stats) {
      await ctx.db.insert("dailyStats", {
        date: today,
        totalCost: args.costDelta || 0,
        totalTokens: args.tokensDelta || 0,
        agentSessions: args.agentSessionsDelta || 0,
        tasksCompleted: args.tasksCompletedDelta || 0,
        tutoringMinutes: args.tutoringMinutesDelta || 0,
        cronRunsSuccess: args.cronSuccessDelta || 0,
        cronRunsFailed: args.cronFailedDelta || 0,
      });
    } else {
      await ctx.db.patch(stats._id, {
        totalCost: stats.totalCost + (args.costDelta || 0),
        totalTokens: stats.totalTokens + (args.tokensDelta || 0),
        agentSessions: stats.agentSessions + (args.agentSessionsDelta || 0),
        tasksCompleted: stats.tasksCompleted + (args.tasksCompletedDelta || 0),
        tutoringMinutes:
          stats.tutoringMinutes + (args.tutoringMinutesDelta || 0),
        cronRunsSuccess:
          stats.cronRunsSuccess + (args.cronSuccessDelta || 0),
        cronRunsFailed: stats.cronRunsFailed + (args.cronFailedDelta || 0),
      });
    }
  },
});

export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    // Agents
    const agents = await ctx.db.query("agents").collect();
    const activeAgents = agents.filter(
      (a) => a.status === "active" || a.status === "running"
    ).length;

    // Tasks
    const tasks = await ctx.db.query("tasks").collect();
    const activeTasks = tasks.filter((t) => t.status !== "done").length;

    // Today's cost
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();
    const todayAgents = agents.filter((a) => a.startedAt >= todayMs);
    const todayCost = todayAgents.reduce((sum, a) => sum + a.cost, 0);

    // Today's sessions
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowMs = tomorrow.getTime();

    const sessions = await ctx.db
      .query("tutoringSessions")
      .withIndex("by_scheduled", (q) =>
        q.gte("scheduledAt", todayMs).lt("scheduledAt", tomorrowMs)
      )
      .collect();

    return {
      activeAgents,
      activeTasks,
      todayCost,
      todaySessions: sessions.length,
      sessionsNeedingPrep: sessions.filter(
        (s) => s.status === "prep_needed" || s.status === "scheduled"
      ).length,
    };
  },
});
