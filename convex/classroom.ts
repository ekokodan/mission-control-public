import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== TRACKS ====================

export const listTracks = query({
  args: { category: v.optional(v.union(v.literal("technical"), v.literal("tutoring"), v.literal("health"))) },
  handler: async (ctx, args) => {
    let tracks = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_order")
      .collect();

    // Filter by category if specified, default to technical if no category
    if (args.category) {
      tracks = tracks.filter(t => (t.category || "technical") === args.category);
    } else {
      // If no category specified, return all tracks (for backwards compatibility)
      tracks = tracks.filter(t => !t.category || t.category === "technical");
    }

    // Get progress for each track
    const tracksWithProgress = await Promise.all(
      tracks.map(async (track) => {
        const lessons = await ctx.db
          .query("lessons")
          .withIndex("by_track", (q) => q.eq("trackSlug", track.slug))
          .collect();

        const progress = await ctx.db
          .query("lessonProgress")
          .withIndex("by_track", (q) => q.eq("trackSlug", track.slug))
          .collect();

        const completed = progress.filter((p) => p.status === "completed").length;
        const inProgress = progress.filter((p) => p.status === "in_progress").length;

        return {
          ...track,
          lessonsCount: lessons.length,
          completedCount: completed,
          inProgressCount: inProgress,
          progressPercent: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
        };
      })
    );

    return tracksWithProgress;
  },
});

export const getTrack = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const track = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!track) return null;

    const lessons = await ctx.db
      .query("lessons")
      .withIndex("by_track_order", (q) => q.eq("trackSlug", args.slug))
      .collect();

    const progress = await ctx.db
      .query("lessonProgress")
      .withIndex("by_track", (q) => q.eq("trackSlug", args.slug))
      .collect();

    const progressMap = new Map(progress.map((p) => [p.lessonSlug, p]));

    const lessonsWithProgress = lessons.map((lesson) => ({
      ...lesson,
      progress: progressMap.get(lesson.slug) || { status: "not_started", timeSpentMs: 0 },
    }));

    return { ...track, lessons: lessonsWithProgress };
  },
});

// ==================== LESSONS ====================

export const getLesson = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const lesson = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!lesson) return null;

    const progress = await ctx.db
      .query("lessonProgress")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
      .first();

    // Get next lesson
    const nextLesson = await ctx.db
      .query("lessons")
      .withIndex("by_track_order", (q) => q.eq("trackSlug", lesson.trackSlug))
      .filter((q) => q.gt(q.field("order"), lesson.order))
      .first();

    // Get previous lesson
    const allLessons = await ctx.db
      .query("lessons")
      .withIndex("by_track_order", (q) => q.eq("trackSlug", lesson.trackSlug))
      .collect();
    const prevLesson = allLessons
      .filter((l) => l.order < lesson.order)
      .pop();

    return {
      ...lesson,
      progress: progress || { status: "not_started", timeSpentMs: 0 },
      nextLesson: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
      prevLesson: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
    };
  },
});

export const getNextLesson = query({
  args: {},
  handler: async (ctx) => {
    // Find first incomplete lesson across all tracks (by track order, then lesson order)
    const tracks = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_order")
      .collect();

    for (const track of tracks) {
      const lessons = await ctx.db
        .query("lessons")
        .withIndex("by_track_order", (q) => q.eq("trackSlug", track.slug))
        .collect();

      for (const lesson of lessons) {
        const progress = await ctx.db
          .query("lessonProgress")
          .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
          .first();

        if (!progress || progress.status !== "completed") {
          return { lesson, track };
        }
      }
    }

    return null; // All lessons completed
  },
});

export const getSurpriseLesson = query({
  args: {},
  handler: async (ctx) => {
    // Get all incomplete lessons and pick a random one
    const allLessons = await ctx.db.query("lessons").collect();
    const allProgress = await ctx.db.query("lessonProgress").collect();

    const completedSlugs = new Set(
      allProgress.filter((p) => p.status === "completed").map((p) => p.lessonSlug)
    );

    const incompleteLessons = allLessons.filter((l) => !completedSlugs.has(l.slug));

    if (incompleteLessons.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * incompleteLessons.length);
    const lesson = incompleteLessons[randomIndex];

    const track = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_slug", (q) => q.eq("slug", lesson.trackSlug))
      .first();

    return { lesson, track };
  },
});

// ==================== PROGRESS ====================

export const startLesson = mutation({
  args: { lessonId: v.id("lessons") },
  handler: async (ctx, args) => {
    const lesson = await ctx.db.get(args.lessonId);
    if (!lesson) throw new Error("Lesson not found");

    const existing = await ctx.db
      .query("lessonProgress")
      .withIndex("by_lesson", (q) => q.eq("lessonId", args.lessonId))
      .first();

    if (existing) {
      if (existing.status === "not_started") {
        await ctx.db.patch(existing._id, {
          status: "in_progress",
          startedAt: Date.now(),
        });
      }
      return existing._id;
    }

    return await ctx.db.insert("lessonProgress", {
      lessonId: args.lessonId,
      lessonSlug: lesson.slug,
      trackSlug: lesson.trackSlug,
      status: "in_progress",
      startedAt: Date.now(),
      timeSpentMs: 0,
    });
  },
});

export const completeLesson = mutation({
  args: { 
    lessonId: v.id("lessons"),
    timeSpentMs: v.number(),
    rating: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const lesson = await ctx.db.get(args.lessonId);
    if (!lesson) throw new Error("Lesson not found");

    const existing = await ctx.db
      .query("lessonProgress")
      .withIndex("by_lesson", (q) => q.eq("lessonId", args.lessonId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: "completed",
        completedAt: Date.now(),
        timeSpentMs: existing.timeSpentMs + args.timeSpentMs,
        rating: args.rating,
        notes: args.notes,
      });
      return existing._id;
    }

    return await ctx.db.insert("lessonProgress", {
      lessonId: args.lessonId,
      lessonSlug: lesson.slug,
      trackSlug: lesson.trackSlug,
      status: "completed",
      startedAt: Date.now(),
      completedAt: Date.now(),
      timeSpentMs: args.timeSpentMs,
      rating: args.rating,
      notes: args.notes,
    });
  },
});

export const updateTimeSpent = mutation({
  args: { lessonId: v.id("lessons"), additionalMs: v.number() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("lessonProgress")
      .withIndex("by_lesson", (q) => q.eq("lessonId", args.lessonId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        timeSpentMs: existing.timeSpentMs + args.additionalMs,
      });
    }
  },
});

// ==================== STATS ====================

export const getStats = query({
  args: { category: v.optional(v.union(v.literal("technical"), v.literal("tutoring"), v.literal("health"))) },
  handler: async (ctx, args) => {
    const allProgress = await ctx.db.query("lessonProgress").collect();
    const allLessons = await ctx.db.query("lessons").collect();
    let allTracks = await ctx.db.query("curriculumTracks").collect();

    // Filter by category if specified
    if (args.category) {
      allTracks = allTracks.filter(t => (t.category || "technical") === args.category);
      const trackSlugs = new Set(allTracks.map(t => t.slug));
      const filteredLessons = allLessons.filter(l => trackSlugs.has(l.trackSlug));
      const filteredProgress = allProgress.filter(p => trackSlugs.has(p.trackSlug));
      
      return calculateStats(filteredProgress, filteredLessons, allTracks);
    }

    // Default behavior (all tracks)
    return calculateStats(allProgress, allLessons, allTracks);
  },
});

function calculateStats(allProgress: any[], allLessons: any[], allTracks: any[]) {

  const completed = allProgress.filter((p) => p.status === "completed");
  const totalTimeMs = allProgress.reduce((sum, p) => sum + p.timeSpentMs, 0);

  // Calculate streak (consecutive days with completed lessons)
  const completedDates = completed
    .filter((p) => p.completedAt)
    .map((p) => new Date(p.completedAt!).toDateString())
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort()
    .reverse();

  let streak = 0;
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (completedDates[0] === today || completedDates[0] === yesterday) {
    streak = 1;
    for (let i = 1; i < completedDates.length; i++) {
      const expected = new Date(
        new Date(completedDates[i - 1]).getTime() - 86400000
      ).toDateString();
      if (completedDates[i] === expected) {
        streak++;
      } else {
        break;
      }
    }
  }

  return {
    totalLessons: allLessons.length,
    completedLessons: completed.length,
    totalTracks: allTracks.length,
    completedTracks: allTracks.filter((t) => {
      const trackLessons = allLessons.filter((l) => l.trackSlug === t.slug);
      const trackCompleted = completed.filter((p) => p.trackSlug === t.slug);
      return trackLessons.length > 0 && trackLessons.length === trackCompleted.length;
    }).length,
    totalTimeMs,
    totalTimeHours: Math.round(totalTimeMs / 3600000 * 10) / 10,
    streak,
    averageRating: completed.length > 0
      ? Math.round(
          (completed.filter((p) => p.rating).reduce((sum, p) => sum + (p.rating || 0), 0) /
            completed.filter((p) => p.rating).length) * 10
        ) / 10
      : 0,
  };
}

// ==================== ADMIN ====================

export const createTrack = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    description: v.string(),
    icon: v.string(),
    color: v.string(),
    order: v.number(),
    estimatedHours: v.number(),
    prerequisites: v.optional(v.array(v.string())),
    category: v.optional(v.union(v.literal("technical"), v.literal("tutoring"), v.literal("health"))),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("curriculumTracks", {
      ...args,
      totalLessons: 0,
      createdAt: Date.now(),
    });
  },
});

export const patchTrack = mutation({
  args: {
    id: v.id("curriculumTracks"),
    category: v.optional(v.union(v.literal("technical"), v.literal("tutoring"), v.literal("health"))),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const deleteTrack = mutation({
  args: { id: v.id("curriculumTracks") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const createLesson = mutation({
  args: {
    trackSlug: v.string(),
    slug: v.string(),
    title: v.string(),
    subtitle: v.optional(v.string()),
    order: v.number(),
    estimatedMinutes: v.number(),
    difficulty: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced")
    ),
    content: v.string(),
    codeExamples: v.optional(v.array(v.object({
      language: v.string(),
      code: v.string(),
      description: v.optional(v.string()),
    }))),
    keyTakeaways: v.optional(v.array(v.string())),
    practicePrompt: v.optional(v.string()),
    furtherReading: v.optional(v.array(v.object({
      title: v.string(),
      url: v.string(),
    }))),
    generatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const lessonId = await ctx.db.insert("lessons", {
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Update track lesson count
    const track = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_slug", (q) => q.eq("slug", args.trackSlug))
      .first();

    if (track) {
      const lessonCount = await ctx.db
        .query("lessons")
        .withIndex("by_track", (q) => q.eq("trackSlug", args.trackSlug))
        .collect();
      await ctx.db.patch(track._id, { totalLessons: lessonCount.length });
    }

    return lessonId;
  },
});

export const deleteLesson = mutation({
  args: { id: v.id("lessons") },
  handler: async (ctx, args) => {
    const lesson = await ctx.db.get(args.id);
    if (!lesson) return;

    // Delete associated progress
    const progress = await ctx.db
      .query("lessonProgress")
      .withIndex("by_lesson", (q) => q.eq("lessonId", args.id))
      .collect();
    for (const p of progress) {
      await ctx.db.delete(p._id);
    }

    const trackSlug = lesson.trackSlug;
    await ctx.db.delete(args.id);

    // Update track lesson count
    const track = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_slug", (q) => q.eq("slug", trackSlug))
      .first();
    if (track) {
      const remaining = await ctx.db
        .query("lessons")
        .withIndex("by_track", (q) => q.eq("trackSlug", trackSlug))
        .collect();
      await ctx.db.patch(track._id, { totalLessons: remaining.length });
    }
  },
});

// Upsert lesson — create if slug doesn't exist, update if it does
export const upsertLesson = mutation({
  args: {
    trackSlug: v.string(),
    slug: v.string(),
    title: v.string(),
    subtitle: v.optional(v.string()),
    order: v.number(),
    estimatedMinutes: v.number(),
    difficulty: v.union(
      v.literal("beginner"),
      v.literal("intermediate"),
      v.literal("advanced")
    ),
    content: v.string(),
    codeExamples: v.optional(v.array(v.object({
      language: v.string(),
      code: v.string(),
      description: v.optional(v.string()),
    }))),
    keyTakeaways: v.optional(v.array(v.string())),
    practicePrompt: v.optional(v.string()),
    blocks: v.optional(v.array(v.object({
      type: v.union(
        v.literal("text"),
        v.literal("quiz"),
        v.literal("code"),
        v.literal("reflection"),
        v.literal("poll"),
        v.literal("checkpoint"),
        v.literal("callout")
      ),
      markdown: v.optional(v.string()),
      question: v.optional(v.string()),
      options: v.optional(v.array(v.string())),
      correctIndex: v.optional(v.number()),
      explanation: v.optional(v.string()),
      language: v.optional(v.string()),
      code: v.optional(v.string()),
      description: v.optional(v.string()),
      prompt: v.optional(v.string()),
      variant: v.optional(v.union(
        v.literal("info"),
        v.literal("warning"),
        v.literal("tip"),
        v.literal("insight")
      )),
    }))),
    furtherReading: v.optional(v.array(v.object({
      title: v.string(),
      url: v.string(),
    }))),
    generatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    const lessonId = await ctx.db.insert("lessons", {
      ...args,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Update track lesson count
    const track = await ctx.db
      .query("curriculumTracks")
      .withIndex("by_slug", (q) => q.eq("slug", args.trackSlug))
      .first();
    if (track) {
      const lessonCount = await ctx.db
        .query("lessons")
        .withIndex("by_track", (q) => q.eq("trackSlug", args.trackSlug))
        .collect();
      await ctx.db.patch(track._id, { totalLessons: lessonCount.length });
    }

    return lessonId;
  },
});

// List all lessons (for tooling / cron)
export const listAllLessons = query({
  args: {},
  handler: async (ctx) => {
    const lessons = await ctx.db.query("lessons").collect();
    return lessons.map((l) => ({
      _id: l._id,
      trackSlug: l.trackSlug,
      slug: l.slug,
      title: l.title,
      order: l.order,
      difficulty: l.difficulty,
      estimatedMinutes: l.estimatedMinutes,
      generatedBy: l.generatedBy,
      createdAt: l.createdAt,
    }));
  },
});
