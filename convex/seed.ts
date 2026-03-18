import { mutation } from "./_generated/server";

export const run = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // ==================== SEED PROJECTS ====================
    const project1Id = await ctx.db.insert("projects", {
      name: "Mobile App",
      description: "Cross-platform mobile app for task management",
      status: "active",
      color: "blue",
      nextAction: "Complete onboarding flow",
      createdAt: now,
      updatedAt: now,
    });

    const project2Id = await ctx.db.insert("projects", {
      name: "Marketing Website",
      description: "Website redesign with new branding",
      status: "active",
      color: "purple",
      nextAction: "Review homepage mockups",
      createdAt: now,
      updatedAt: now,
    });

    const project3Id = await ctx.db.insert("projects", {
      name: "Analytics Dashboard",
      description: "Internal analytics for tracking KPIs",
      status: "paused",
      color: "cyan",
      blockedBy: "Waiting on API access",
      createdAt: now,
      updatedAt: now,
    });

    const project4Id = await ctx.db.insert("projects", {
      name: "Content Engine",
      description: "AI-powered content creation pipeline",
      status: "active",
      color: "pink",
      nextAction: "Set up research automation",
      createdAt: now,
      updatedAt: now,
    });

    const project5Id = await ctx.db.insert("projects", {
      name: "Client Portal",
      description: "Self-service portal for clients",
      status: "active",
      color: "orange",
      nextAction: "Design login flow",
      createdAt: now,
      updatedAt: now,
    });

    // ==================== SEED STUDENTS (example data) ====================
    const students = [
      { name: "Alex J.", subjects: ["Mathematics", "Python"], grade: "10", region: "California", color: "blue" },
      { name: "Maria G.", subjects: ["French", "English"], grade: "8", region: "Ontario", color: "purple" },
      { name: "James C.", subjects: ["AP Calculus"], grade: "12", region: "BC", color: "cyan" },
      { name: "Sophie L.", subjects: ["French Immersion"], grade: "4", region: "Ontario", color: "pink" },
      { name: "Ryan M.", subjects: ["Math"], grade: "5", region: "Saskatchewan", color: "orange" },
      { name: "Emma T.", subjects: ["Math"], grade: "7", color: "green" },
    ];

    const studentIds: Record<string, any> = {};
    for (const s of students) {
      const id = await ctx.db.insert("students", {
        ...s,
        createdAt: now,
        updatedAt: now,
      });
      studentIds[s.name] = id;
    }

    // ==================== SEED TASKS ====================
    await ctx.db.insert("tasks", {
      title: "Design login screen",
      status: "inbox",
      priority: "high",
      projectId: project5Id,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("tasks", {
      title: "Write API documentation",
      status: "assigned",
      priority: "medium",
      projectId: project1Id,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("tasks", {
      title: "Set up CI/CD pipeline",
      status: "running",
      priority: "high",
      domainTag: "command",
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("tasks", {
      title: "Research competitor pricing",
      status: "inbox",
      priority: "medium",
      projectId: project2Id,
      domainTag: "ventures",
      createdAt: now,
      updatedAt: now,
    });

    // ==================== SEED CURRICULUM TRACKS ====================
    await ctx.db.insert("curriculumTracks", {
      slug: "ai-fundamentals",
      name: "AI Fundamentals",
      description: "Understanding how AI actually works — from tokens to transformers",
      icon: "🤖",
      color: "blue",
      order: 1,
      totalLessons: 8,
      estimatedHours: 4,
      category: "technical",
      createdAt: now,
    });

    await ctx.db.insert("curriculumTracks", {
      slug: "system-architecture",
      name: "System Architecture",
      description: "Building scalable systems — from APIs to infrastructure",
      icon: "🏗️",
      color: "purple",
      order: 2,
      totalLessons: 8,
      estimatedHours: 5,
      category: "technical",
      createdAt: now,
    });

    // ==================== SEED QUARTERLY GOALS ====================
    const goalId = await ctx.db.insert("quarterlyGoals", {
      title: "Launch MVP and acquire first 10 users",
      quarter: "2026-Q1",
      status: "active",
      description: "Build, launch, and validate the core product",
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("monthlyMilestones", {
      goalId,
      title: "Complete core features",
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

    return { success: true, message: "Seed data loaded" };
  },
});
