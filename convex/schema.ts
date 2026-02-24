import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    image: v.string(),
    online: v.boolean(),
  }),

  conversations: defineTable({
    members: v.array(v.id("users")),
    lastMessage: v.optional(v.string()),
    updatedAt: v.optional(v.number()),
    lastSenderId: v.optional(v.id("users")),
    lastSeen: v.optional(
      v.array(
        v.object({
          userId: v.id("users"),
          seenAt: v.number(),
        }),
      ),
    ),
    typing: v.optional(
      v.array(
        v.object({
          userId: v.id("users"),
          isTyping: v.boolean(),
        }),
      ),
    ),
  }),

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    text: v.string(),
    createdAt: v.number(),
  }),
});
