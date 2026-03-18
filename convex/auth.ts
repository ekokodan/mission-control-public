import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Generate random token
function generateToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export const login = mutation({
  args: { password: v.string() },
  handler: async (ctx, args) => {
    const correctPassword = process.env.COMMANDER_PASSWORD || "mission2026";
    const viewerPassword = process.env.VIEWER_PASSWORD || "";

    let role: "admin" | "viewer" = "admin";

    if (args.password === correctPassword) {
      role = "admin";
    } else if (viewerPassword && args.password === viewerPassword) {
      role = "viewer";
    } else {
      throw new Error("Invalid password");
    }

    const token = generateToken();
    const now = Date.now();
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // 30 days

    await ctx.db.insert("sessions", {
      token,
      createdAt: now,
      expiresAt,
      role,
    });

    return { token, expiresAt, role };
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (session) {
      await ctx.db.delete(session._id);
    }
  },
});

export const validate = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (!args.token) return false;

    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!session) return false;
    if (session.expiresAt < Date.now()) return false;

    return true;
  },
});

// Get the role for a session token
export const getRole = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (!args.token) return null;

    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!session || session.expiresAt < Date.now()) return null;

    return (session as any).role || "admin"; // backward compat: old sessions without role = admin
  },
});

// Clean up expired sessions
export const cleanupSessions = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const sessions = await ctx.db.query("sessions").collect();

    let cleaned = 0;
    for (const session of sessions) {
      if (session.expiresAt < now) {
        await ctx.db.delete(session._id);
        cleaned++;
      }
    }

    return { cleaned };
  },
});
