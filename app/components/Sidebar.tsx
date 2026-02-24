"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import ConversationItem from "./ConversationItem";

export default function Sidebar({ setConversationId, conversationId }: any) {
  const { user } = useUser();
  const [search, setSearch] = useState("");

  // all users (for search + name lookup)
  const users = useQuery(api.users.getUsers, {
    clerkId: user?.id || "",
  });

  const me = useQuery(api.users.getMe, {
    clerkId: user?.id || "",
  });

  const conversations = useQuery(
    api.conversations.getMyConversations,
    me ? { userId: me._id } : "skip",
  );

  const createConversation = useMutation(
    api.conversations.createOrGetConversation,
  );

  if (!users || !me || !conversations) return <p className="p-3">Loading...</p>;

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-3 h-full bg-indigo-50 border-r border-blue-100">
      {/* Search */}
      <input
        placeholder="Search users..."
        className="w-full border p-2 rounded mb-3"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Search results (new users) */}
      {search &&
        filteredUsers.map((u) => (
          <div
            key={u._id}
            onClick={async () => {
              const convoId = await createConversation({
                user1: me._id,
                user2: u._id,
              });

              setConversationId(convoId);
              setSearch("");
            }}
            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
          >
            <img src={u.image} className="w-8 h-8 rounded-full" />
            <span>{u.name}</span>
          </div>
        ))}

      {/* Existing conversations */}
      {!search &&
        conversations.map((c) => {
          const otherUserId = c.members.find((id) => id !== me._id);
          const otherUser = users.find((u) => u._id === otherUserId);

          if (!otherUser) return null;

          return (
            <ConversationItem
              key={c._id}
              c={c}
              me={me}
              otherUser={otherUser}
              conversationId={conversationId}
              setConversationId={setConversationId}
            />
          );
        })}

      {!search && conversations.length === 0 && (
        <p className="text-gray-400">No conversations yet</p>
      )}
    </div>
  );
}
