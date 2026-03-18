import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ── Hash utility ──────────────────────────────────────────────
// Deterministic content hash for deduplication.
// Uses Web Crypto (available in Convex runtime) to SHA-256 the
// canonical key: capturedDate + "::" + trimmed rawText.
async function computeHash(capturedDate: string, rawText: string): Promise<string> {
  const canonical = `${capturedDate}::${rawText.trim()}`;
  const data = new TextEncoder().encode(canonical);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ==================== QUERIES ====================

/**
 * List all thoughts, optionally filtered by date range
 */
export const list = query({
  args: {
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let thoughtsQuery = ctx.db.query("thoughts").order("desc");
    
    const thoughts = await thoughtsQuery.collect();
    
    // Filter by date range if provided
    let filtered = thoughts;
    if (args.startDate) {
      filtered = filtered.filter(t => t.capturedDate >= args.startDate!);
    }
    if (args.endDate) {
      filtered = filtered.filter(t => t.capturedDate <= args.endDate!);
    }
    
    // Apply limit
    if (args.limit) {
      filtered = filtered.slice(0, args.limit);
    }
    
    return filtered;
  },
});

/**
 * Get thoughts by captured date
 */
export const getByDate = query({
  args: { capturedDate: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("thoughts")
      .withIndex("by_captured_date", (q) => q.eq("capturedDate", args.capturedDate))
      .order("desc")
      .collect();
  },
});

/**
 * Get unique dates with thought counts
 */
export const getDates = query({
  args: {},
  handler: async (ctx) => {
    const thoughts = await ctx.db.query("thoughts").collect();
    const dateCounts: Record<string, number> = {};
    
    for (const thought of thoughts) {
      dateCounts[thought.capturedDate] = (dateCounts[thought.capturedDate] || 0) + 1;
    }
    
    return dateCounts;
  },
});

/**
 * Get inbox items (thoughts needing triage)
 */
export const getInbox = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("thoughts")
      .withIndex("by_triage_state", (q) => q.eq("triageState", "inbox"))
      .order("desc")
      .collect();
  },
});

/**
 * Search thoughts by domain, tag, or text
 */
export const search = query({
  args: {
    query: v.optional(v.string()),
    domain: v.optional(v.string()),
    tag: v.optional(v.string()),
    triageState: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let thoughts = await ctx.db.query("thoughts").order("desc").collect();
    
    // Filter by triage state
    if (args.triageState) {
      thoughts = thoughts.filter(t => t.triageState === args.triageState);
    }
    
    // Filter by domain
    if (args.domain) {
      thoughts = thoughts.filter(t => t.domains.includes(args.domain!));
    }
    
    // Filter by tag
    if (args.tag) {
      thoughts = thoughts.filter(t => t.tags.includes(args.tag!));
    }
    
    // Filter by text query
    if (args.query) {
      const q = args.query.toLowerCase();
      thoughts = thoughts.filter(t => 
        (t.processedSummary || t.rawText).toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q)) ||
        t.domains.some(domain => domain.toLowerCase().includes(q))
      );
    }
    
    return thoughts;
  },
});

/**
 * Get triage statistics
 */
export const getTriageStats = query({
  args: {},
  handler: async (ctx) => {
    const thoughts = await ctx.db.query("thoughts").collect();
    
    const stats = {
      inbox: 0,
      actNow: 0,
      scheduled: 0,
      someday: 0,
      incubate: 0,
      killed: 0,
      activeTotal: 0,
    };
    
    for (const t of thoughts) {
      switch (t.triageState) {
        case "inbox": stats.inbox++; break;
        case "act-now": stats.actNow++; break;
        case "scheduled": stats.scheduled++; break;
        case "someday": stats.someday++; break;
        case "incubate": stats.incubate++; break;
        case "killed": stats.killed++; break;
      }
    }
    
    stats.activeTotal = stats.actNow + stats.scheduled;
    return stats;
  },
});

// ==================== MUTATIONS ====================

/**
 * Create a new thought
 */
export const create = mutation({
  args: {
    rawText: v.string(),
    processedSummary: v.optional(v.string()),
    domains: v.array(v.string()),
    tags: v.array(v.string()),
    status: v.optional(v.union(
      v.literal("raw"),
      v.literal("processed"),
      v.literal("starred"),
      v.literal("task"),
      v.literal("done"),
      v.literal("archived")
    )),
    sentiment: v.optional(v.union(
      v.literal("excited"),
      v.literal("exploratory"),
      v.literal("frustrated"),
      v.literal("neutral")
    )),
    source: v.optional(v.string()),
    capturedDate: v.optional(v.string()),
    energy: v.optional(v.union(
      v.literal("quick"),
      v.literal("medium"),
      v.literal("heavy")
    )),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const capturedDate = args.capturedDate || new Date().toISOString().split("T")[0];
    
    // Compute content hash for O(1) dedup via index
    const contentHash = await computeHash(capturedDate, args.rawText);
    
    // Single indexed lookup — no table scan
    const existing = await ctx.db
      .query("thoughts")
      .withIndex("by_content_hash", (q) => q.eq("contentHash", contentHash))
      .first();
    if (existing) {
      return existing._id;
    }
    
    // Calculate decay date (7 days from now)
    const decayDate = now + 7 * 24 * 60 * 60 * 1000;
    
    return await ctx.db.insert("thoughts", {
      rawText: args.rawText,
      processedSummary: args.processedSummary,
      timestamp: now,
      domains: args.domains,
      tags: args.tags,
      status: args.status || "raw",
      sentiment: args.sentiment || "neutral",
      contentHash,
      connections: [],
      source: args.source,
      capturedDate,
      triageState: "inbox",
      energy: args.energy || "medium",
      decayDate,
      createdAt: now,
    });
  },
});

/**
 * Batch create multiple thoughts
 */
export const batchCreate = mutation({
  args: {
    thoughts: v.array(v.object({
      rawText: v.string(),
      processedSummary: v.optional(v.string()),
      domains: v.array(v.string()),
      tags: v.array(v.string()),
      status: v.optional(v.string()),
      sentiment: v.optional(v.string()),
      source: v.optional(v.string()),
      capturedDate: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const decayDate = now + 7 * 24 * 60 * 60 * 1000;
    const ids = [];
    
    for (const thought of args.thoughts) {
      const capturedDate = thought.capturedDate || new Date().toISOString().split("T")[0];
      const id = await ctx.db.insert("thoughts", {
        rawText: thought.rawText,
        processedSummary: thought.processedSummary,
        timestamp: now,
        domains: thought.domains,
        tags: thought.tags,
        status: (thought.status as any) || "raw",
        sentiment: (thought.sentiment as any) || "neutral",
        connections: [],
        source: thought.source,
        capturedDate,
        triageState: "inbox",
        energy: "medium",
        decayDate,
        createdAt: now,
      });
      ids.push(id);
    }
    
    return ids;
  },
});

/**
 * Update thought triage state
 */
export const updateTriage = mutation({
  args: {
    id: v.id("thoughts"),
    triageState: v.union(
      v.literal("inbox"),
      v.literal("act-now"),
      v.literal("scheduled"),
      v.literal("someday"),
      v.literal("incubate"),
      v.literal("killed")
    ),
    scheduledDate: v.optional(v.string()),
    energy: v.optional(v.union(
      v.literal("quick"),
      v.literal("medium"),
      v.literal("heavy")
    )),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    await ctx.db.patch(args.id, {
      triageState: args.triageState,
      lastReviewed: now,
      decayDate: undefined, // Clear decay date once triaged
      ...(args.scheduledDate && { scheduledDate: args.scheduledDate }),
      ...(args.energy && { energy: args.energy }),
    });
    
    return { success: true };
  },
});

/**
 * Archive a thought
 */
export const archive = mutation({
  args: { id: v.id("thoughts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: "archived",
      triageState: "killed",
    });
    return { success: true };
  },
});

/**
 * Update thought status
 */
export const updateStatus = mutation({
  args: {
    id: v.id("thoughts"),
    status: v.union(
      v.literal("raw"),
      v.literal("processed"),
      v.literal("starred"),
      v.literal("task"),
      v.literal("done"),
      v.literal("archived")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
    return { success: true };
  },
});

/**
 * Get a thought by its contentHash (for deduplication)
 */
export const getByHash = query({
  args: { hash: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("thoughts")
      .withIndex("by_content_hash", (q) => q.eq("contentHash", args.hash))
      .first();
  },
});

/**
 * Delete a thought
 */
export const deleteThought = mutation({
  args: { id: v.id("thoughts") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

/**
 * Backfill contentHash on existing entries that don't have one.
 * Run once after deploying hash-based dedup.
 */
export const backfillHashes = mutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("thoughts").collect();
    let updated = 0;
    for (const t of all) {
      if (!t.contentHash) {
        const hash = await computeHash(t.capturedDate, t.rawText);
        await ctx.db.patch(t._id, { contentHash: hash });
        updated++;
      }
    }
    return { updated, total: all.length };
  },
});

/**
 * Deduplicate thoughts in batches. Call repeatedly until remaining === 0.
 * Each call processes up to `batchSize` deletions to stay within limits.
 */
export const deduplicate = mutation({
  args: { batchSize: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.batchSize ?? 500;
    const all = await ctx.db.query("thoughts").order("asc").collect();
    const seen = new Map<string, string>();
    let deleted = 0;
    let remaining = 0;

    for (const t of all) {
      const key = `${t.capturedDate}::${t.rawText.trim().slice(0, 200)}`;
      if (seen.has(key)) {
        if (deleted < limit) {
          await ctx.db.delete(t._id);
          deleted++;
        } else {
          remaining++;
        }
      } else {
        seen.set(key, t._id as string);
      }
    }

    return { deleted, remaining, unique: seen.size };
  },
});

/**
 * Promote a thought to task or content idea (sets promotion link fields)
 */
export const promote = mutation({
  args: {
    id: v.id("thoughts"),
    promotedToTaskId: v.optional(v.id("tasks")),
    promotedToContentId: v.optional(v.id("contentIdeas")),
  },
  handler: async (ctx, args) => {
    const updates: Record<string, unknown> = {};
    if (args.promotedToTaskId !== undefined) {
      updates.promotedToTaskId = args.promotedToTaskId;
    }
    if (args.promotedToContentId !== undefined) {
      updates.promotedToContentId = args.promotedToContentId;
    }
    await ctx.db.patch(args.id, updates);
    return { success: true };
  },
});
