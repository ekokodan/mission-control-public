import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("tasks")
      .order("desc")
      .take(100);
  },
});

export const listByStatus = query({
  args: {
    status: v.union(
      v.literal("inbox"),
      v.literal("assigned"),
      v.literal("running"),
      v.literal("review"),
      v.literal("done")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .collect();
  },
});

export const listByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .collect();
  },
});

export const listByStudent = query({
  args: { studentId: v.id("students") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const tasks = await ctx.db.query("tasks").collect();

    return {
      inbox: tasks.filter((t) => t.status === "inbox").length,
      assigned: tasks.filter((t) => t.status === "assigned").length,
      running: tasks.filter((t) => t.status === "running").length,
      review: tasks.filter((t) => t.status === "review").length,
      done: tasks.filter((t) => t.status === "done").length,
      total: tasks.length,
    };
  },
});

export const getKanban = query({
  args: {},
  handler: async (ctx) => {
    const tasks = await ctx.db.query("tasks").order("desc").collect();

    return {
      inbox: tasks.filter((t) => t.status === "inbox"),
      assigned: tasks.filter((t) => t.status === "assigned"),
      running: tasks.filter((t) => t.status === "running"),
      review: tasks.filter((t) => t.status === "review"),
      done: tasks.filter((t) => t.status === "done").slice(0, 20),
    };
  },
});

// ==================== MUTATIONS ====================

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("inbox"),
        v.literal("assigned"),
        v.literal("running"),
        v.literal("review"),
        v.literal("done")
      )
    ),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("urgent")
      )
    ),
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    agentId: v.optional(v.id("agents")),
    dueAt: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const taskId = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      status: args.status || "inbox",
      priority: args.priority || "medium",
      projectId: args.projectId,
      studentId: args.studentId,
      agentId: args.agentId,
      dueAt: args.dueAt,
      tags: args.tags,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("activities", {
      type: "task_created",
      title: `Task created: ${args.title}`,
      taskId,
      createdAt: now,
    });

    return taskId;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("inbox"),
        v.literal("assigned"),
        v.literal("running"),
        v.literal("review"),
        v.literal("done")
      )
    ),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("urgent")
      )
    ),
    projectId: v.optional(v.id("projects")),
    studentId: v.optional(v.id("students")),
    agentId: v.optional(v.id("agents")),
    dueAt: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const task = await ctx.db.get(id);
    if (!task) throw new Error("Task not found");

    const now = Date.now();
    const filteredUpdates: Record<string, unknown> = { updatedAt: now };

    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filteredUpdates[key] = value;
      }
    }

    // Track completion
    if (updates.status === "done" && task.status !== "done") {
      filteredUpdates.completedAt = now;

      await ctx.db.insert("activities", {
        type: "task_completed",
        title: `Task completed: ${task.title}`,
        taskId: id,
        createdAt: now,
      });
    } else if (Object.keys(updates).length > 0) {
      await ctx.db.insert("activities", {
        type: "task_updated",
        title: `Task updated: ${task.title}`,
        taskId: id,
        createdAt: now,
      });
    }

    await ctx.db.patch(id, filteredUpdates);
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("tasks"),
    status: v.union(
      v.literal("inbox"),
      v.literal("assigned"),
      v.literal("running"),
      v.literal("review"),
      v.literal("done")
    ),
  },
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.id);
    if (!task) throw new Error("Task not found");

    const now = Date.now();
    const updates: Record<string, unknown> = {
      status: args.status,
      updatedAt: now,
    };

    if (args.status === "done" && task.status !== "done") {
      updates.completedAt = now;

      await ctx.db.insert("activities", {
        type: "task_completed",
        title: `Task completed: ${task.title}`,
        taskId: args.id,
        createdAt: now,
      });
    }

    await ctx.db.patch(args.id, updates);
  },
});

export const assignAgent = mutation({
  args: {
    id: v.id("tasks"),
    agentId: v.id("agents"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      agentId: args.agentId,
      status: "assigned",
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    // Delete associated comments
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_task", (q) => q.eq("taskId", args.id))
      .collect();

    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    await ctx.db.delete(args.id);
  },
});
