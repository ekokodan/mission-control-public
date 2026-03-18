import { mutation } from "./_generated/server";

export const loadDemoData = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // ── Demo Projects ──
    const projects = [
      { name: "Mobile App Launch", description: "Cross-platform mobile app for task management", status: "active" as const, color: "blue", nextAction: "Finalize onboarding flow" },
      { name: "Marketing Website Redesign", description: "Complete website refresh with new branding", status: "active" as const, color: "purple", nextAction: "Review homepage mockups" },
      { name: "Data Analytics Dashboard", description: "Internal analytics for tracking KPIs", status: "paused" as const, color: "cyan", blockedBy: "Waiting on API access" },
    ];

    for (const p of projects) {
      await ctx.db.insert("projects", {
        ...p,
        createdAt: now,
        updatedAt: now,
      });
    }

    // ── Demo Tasks ──
    const tasks = [
      { title: "Design login screen", status: "inbox" as const, priority: "high" as const, domainTag: "ventures" as const },
      { title: "Write API documentation", status: "assigned" as const, priority: "medium" as const, domainTag: "ventures" as const },
      { title: "Set up CI/CD pipeline", status: "running" as const, priority: "high" as const, domainTag: "command" as const },
      { title: "Research competitor pricing", status: "inbox" as const, priority: "medium" as const, domainTag: "ventures" as const },
      { title: "Draft weekly newsletter", status: "review" as const, priority: "low" as const, domainTag: "creative" as const },
    ];

    for (const t of tasks) {
      await ctx.db.insert("tasks", {
        ...t,
        description: undefined,
        createdAt: now,
        updatedAt: now,
      });
    }

    // ── Demo Students ──
    const students = [
      { name: "Alex Johnson", subjects: ["Mathematics", "Python"], grade: "10", region: "California", color: "blue" },
      { name: "Maria Garcia", subjects: ["French", "English"], grade: "8", region: "Ontario", color: "purple" },
      { name: "James Chen", subjects: ["AP Calculus"], grade: "12", region: "BC", color: "cyan" },
    ];

    for (const s of students) {
      await ctx.db.insert("students", {
        ...s,
        createdAt: now,
        updatedAt: now,
      });
    }

    // ── Demo Thoughts (BrainDump) ──
    const thoughts = [
      { rawText: "What if we added gamification to the learning platform?", domains: ["education", "product"], tags: ["idea", "gamification"], sentiment: "excited" as const, triageState: "inbox" as const, energy: "medium" as const },
      { rawText: "Need to research pricing models for SaaS products", domains: ["business"], tags: ["research", "pricing"], sentiment: "exploratory" as const, triageState: "act-now" as const, energy: "heavy" as const },
      { rawText: "Morning routine: wake up → journal → exercise → deep work block", domains: ["personal"], tags: ["habits", "routine"], sentiment: "neutral" as const, triageState: "someday" as const, energy: "quick" as const },
      { rawText: "AI-powered tutoring could adapt difficulty in real-time based on student responses", domains: ["education", "ai"], tags: ["innovation", "adaptive-learning"], sentiment: "excited" as const, triageState: "incubate" as const, energy: "heavy" as const },
      { rawText: "Content idea: explainer video on how transformers work for non-technical audience", domains: ["content"], tags: ["video", "ai-education"], sentiment: "exploratory" as const, triageState: "scheduled" as const, energy: "medium" as const },
    ];

    for (const t of thoughts) {
      await ctx.db.insert("thoughts", {
        ...t,
        status: "processed",
        connections: [],
        source: "demo",
        capturedDate: new Date().toISOString().slice(0, 10),
        timestamp: now,
        createdAt: now,
      });
    }

    // ── Demo Quarterly Goal ──
    const goalId = await ctx.db.insert("quarterlyGoals", {
      title: "Launch MVP and acquire first 10 users",
      quarter: "2026-Q1",
      status: "active",
      description: "Build, launch, and validate the core product with real users",
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("monthlyMilestones", {
      goalId,
      title: "Complete core feature set",
      month: "2026-01",
      status: "done",
      completedAt: now - 30 * 24 * 60 * 60 * 1000,
      createdAt: now,
    });

    await ctx.db.insert("monthlyMilestones", {
      goalId,
      title: "Beta launch with 5 testers",
      month: "2026-02",
      status: "in-progress",
      createdAt: now,
    });

    return {
      projects: projects.length,
      tasks: tasks.length,
      students: students.length,
      thoughts: thoughts.length,
      goals: 1,
      milestones: 2,
    };
  },
});
