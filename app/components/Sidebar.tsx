"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import ConversationItem from "./ConversationItem";

export default function Sidebar({ conversationId }: any) {
  const { user } = useUser();
  const [search, setSearch] = useState("");
  const router = useRouter();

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

  if (!users || !me || !conversations)
    return <p className="p-3">Loading Conversations...</p>;

  // 🔎 filter users only
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-3 h-full bg-indigo-50 border-r border-blue-100 overflow-y-auto">
      {/* 🔎 Search */}
      <input
        placeholder="Search users..."
        className="w-full border p-2 rounded mb-3"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* 💬 Conversations */}
      <p className="text-xs text-black uppercase mb-2 px-3 py-1 rounded-full border border-blue-500 bg-blue-50">
        Conversations
      </p>

      {conversations.map((c) => {
        const otherUserId = c.members.find((id) => id !== me._id);
        const otherUser = users.find((u) => u._id === otherUserId);

        if (!otherUser) return null;

        return (
          <ConversationItem
            key={c._id}
            c={c}
            me={me}
            otherUser={otherUser}
            // conversationId={conversationId}
            // setConversationId={setConversationId}
            onClick={() => router.push(`/chat/${c._id}`)}
          />
        );
      })}

      {conversations.length === 0 && (
        <p className="text-gray-700 text-sm mb-3 px-3 py-1 rounded-full border border-blue-200 bg-blue-50">
          No conversations yet
        </p>
      )}

      {/* Divider */}
      <div className="my-4 border-t-2 border-black" />

      {/* 👥 Users List */}
      <p className="text-xs text-black uppercase mb-2 px-3 py-1 rounded-full border border-blue-500 bg-blue-50">
        All Users
      </p>

      {filteredUsers.length === 0 && (
        <p className="text-gray-400 text-sm">No users found</p>
      )}

      {filteredUsers.map((u) => (
        <div
          key={u._id}
          onClick={async () => {
            const convoId = await createConversation({
              user1: me._id,
              user2: u._id,
            });

            // setConversationId(convoId);
            router.push(`/chat/${convoId}`);
          }}
          className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
        >
          <img
            src={u.image}
            className={`w-8 h-8 rounded-full ${
              u.online ? "ring-2 ring-blue-600 shadow-md" : ""
            }`}
          />
          <span>{u.name}</span>
        </div>
      ))}
    </div>
  );
}
