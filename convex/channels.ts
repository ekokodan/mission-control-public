import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// ==================== QUERIES ====================

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("channels")
      .withIndex("by_last_message")
      .order("desc")
      .take(50);
  },
});

export const getByChannelId = query({
  args: { channelId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("channels")
      .withIndex("by_channel_id", (q) => q.eq("channelId", args.channelId))
      .first();
  },
});

export const getWithRecentMessages = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const channels = await ctx.db
      .query("channels")
      .withIndex("by_last_message")
      .order("desc")
      .take(args.limit || 10);

    const result = await Promise.all(
      channels.map(async (channel) => {
        const messages = await ctx.db
          .query("channelMessages")
          .withIndex("by_channel", (q) => q.eq("channelId", channel._id))
          .order("desc")
          .take(5);
        return { ...channel, recentMessages: messages.reverse() };
      })
    );

    return result;
  },
});

export const getRecentMessages = query({
  args: { channelId: v.id("channels"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("channelMessages")
      .withIndex("by_channel", (q) => q.eq("channelId", args.channelId))
      .order("desc")
      .take(args.limit || 20);
  },
});

export const getAllRecentMessages = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_created")
      .order("desc")
      .take(args.limit || 50);

    // Enrich with channel info
    const enriched = await Promise.all(
      messages.map(async (msg) => {
        const channel = await ctx.db.get(msg.channelId);
        return {
          ...msg,
          channelName: channel?.name || "Unknown",
          guildName: channel?.guildName,
        };
      })
    );

    return enriched;
  },
});

export const getAgentMessages = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("channelMessages")
      .withIndex("by_created")
      .order("desc")
      .filter((q) => q.eq(q.field("isAgent"), true))
      .take(args.limit || 30);

    const enriched = await Promise.all(
      messages.map(async (msg) => {
        const channel = await ctx.db.get(msg.channelId);
        return {
          ...msg,
          channelName: channel?.name || "Unknown",
          guildName: channel?.guildName,
        };
      })
    );

    return enriched;
  },
});

// ==================== MUTATIONS ====================

export const upsertChannel = mutation({
  args: {
    channelId: v.string(),
    name: v.string(),
    type: v.union(
      v.literal("text"),
      v.literal("voice"),
      v.literal("dm"),
      v.literal("group"),
      v.literal("thread")
    ),
    guildId: v.optional(v.string()),
    guildName: v.optional(v.string()),
    parentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("channels")
      .withIndex("by_channel_id", (q) => q.eq("channelId", args.channelId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        type: args.type,
        guildId: args.guildId,
        guildName: args.guildName,
        parentId: args.parentId,
        updatedAt: Date.now(),
      });
      return existing._id;
    } else {
      return await ctx.db.insert("channels", {
        channelId: args.channelId,
        name: args.name,
        type: args.type,
        guildId: args.guildId,
        guildName: args.guildName,
        parentId: args.parentId,
        messageCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

export const recordMessage = mutation({
  args: {
    discordChannelId: v.string(),
    channelName: v.string(),
    channelType: v.optional(v.string()),
    guildId: v.optional(v.string()),
    guildName: v.optional(v.string()),
    messageId: v.string(),
    authorId: v.string(),
    authorName: v.string(),
    isBot: v.boolean(),
    isAgent: v.boolean(),
    agentSessionKey: v.optional(v.string()),
    content: v.string(),
    hasAttachments: v.boolean(),
    replyToId: v.optional(v.string()),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    // Upsert channel first
    let channel = await ctx.db
      .query("channels")
      .withIndex("by_channel_id", (q) => q.eq("channelId", args.discordChannelId))
      .first();

    const channelType = (args.channelType as "text" | "voice" | "dm" | "group" | "thread") || "text";

    if (!channel) {
      const channelId = await ctx.db.insert("channels", {
        channelId: args.discordChannelId,
        name: args.channelName,
        type: channelType,
        guildId: args.guildId,
        guildName: args.guildName,
        messageCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      channel = await ctx.db.get(channelId);
    }

    if (!channel) throw new Error("Failed to create channel");

    // Check for duplicate message
    const existingMessage = await ctx.db
      .query("channelMessages")
      .withIndex("by_message_id", (q) => q.eq("messageId", args.messageId))
      .first();

    if (existingMessage) {
      return existingMessage._id;
    }

    // Look up agent if this is an agent message
    let agentId = undefined;
    if (args.isAgent && args.agentSessionKey) {
      const agent = await ctx.db
        .query("agents")
        .withIndex("by_session_key", (q) => q.eq("sessionKey", args.agentSessionKey!))
        .first();
      agentId = agent?._id;
    }

    // Insert message
    const messageRecord = await ctx.db.insert("channelMessages", {
      channelId: channel._id,
      discordChannelId: args.discordChannelId,
      messageId: args.messageId,
      authorId: args.authorId,
      authorName: args.authorName,
      isBot: args.isBot,
      isAgent: args.isAgent,
      agentId,
      content: args.content.slice(0, 500), // Truncate long messages
      hasAttachments: args.hasAttachments,
      replyToId: args.replyToId,
      createdAt: args.createdAt,
    });

    // Update channel stats
    await ctx.db.patch(channel._id, {
      lastMessageAt: args.createdAt,
      messageCount: channel.messageCount + 1,
      updatedAt: Date.now(),
    });

    return messageRecord;
  },
});

export const deleteOldMessages = mutation({
  args: { olderThanDays: v.number() },
  handler: async (ctx, args) => {
    const cutoff = Date.now() - args.olderThanDays * 24 * 60 * 60 * 1000;
    const oldMessages = await ctx.db
      .query("channelMessages")
      .withIndex("by_created")
      .filter((q) => q.lt(q.field("createdAt"), cutoff))
      .take(100);

    for (const msg of oldMessages) {
      await ctx.db.delete(msg._id);
    }

    return oldMessages.length;
  },
});
