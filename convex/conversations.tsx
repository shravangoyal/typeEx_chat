import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createOrGetConversation = mutation({
  args: {
    user1: v.id("users"),
    user2: v.id("users"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("conversations")
      .filter((q) =>
        q.or(
          q.eq(q.field("members"), [args.user1, args.user2]),
          q.eq(q.field("members"), [args.user2, args.user1]),
        ),
      )
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      members: [args.user1, args.user2],
    });
  },
});

export const getMyConversations = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("conversations").collect();

    return all
      .filter((c) => c.members.includes(args.userId))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },
});

export const getConversationById = query({
  args: { id: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const markAsRead = mutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const convo = await ctx.db.get(args.conversationId);
    if (!convo) return;

    const lastSeen = convo.lastSeen || [];

    const updated = lastSeen.filter((l) => l.userId !== args.userId);
    updated.push({ userId: args.userId, seenAt: Date.now() });

    await ctx.db.patch(args.conversationId, {
      lastSeen: updated,
    });
  },
});

export const setTyping = mutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
    isTyping: v.boolean(),
  },
  handler: async (ctx, args) => {
    const convo = await ctx.db.get(args.conversationId);
    if (!convo) return;

    const typing = convo.typing || [];

    const filtered = typing.filter((t) => t.userId !== args.userId);
    filtered.push({ userId: args.userId, isTyping: args.isTyping });

    await ctx.db.patch(args.conversationId, {
      typing: filtered,
    });
  },
});
