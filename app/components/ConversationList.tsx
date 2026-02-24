"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function ConversationList({ setConversationId }: any) {
  const { user } = useUser();

  const me = useQuery(api.users.getMe, {
    clerkId: user?.id || "",
  });

  const conversations = useQuery(
    api.conversations.getMyConversations,
    me ? { userId: me._id } : "skip",
  );

  if (!me || !conversations) return <p className="p-3">Loading...</p>;
  if (conversations.length === 0)
    return <p className="p-3 text-gray-400">No conversations yet</p>;

  return (
    <div className="p-3">
      {conversations.map((c) => (
        <div
          key={c._id}
          onClick={() => setConversationId(c._id)}
          className="p-2 border-b cursor-pointer hover:bg-gray-100"
        >
          <p className="font-medium">Conversation</p>
          <p className="text-sm text-gray-500">
            {c.lastMessage || "Start chatting"}
          </p>
        </div>
      ))}
    </div>
  );
}
