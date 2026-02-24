"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function UserList({ setConversationId }: any) {
  const { user } = useUser();
  const [search, setSearch] = useState("");

  // fetch all users except me
  const users = useQuery(api.users.getUsers, {
    clerkId: user?.id || "",
  });

  // fetch my convex user record
  const me = useQuery(api.users.getMe, {
    clerkId: user?.id || "",
  });

  // mutation to create conversation
  const createConversation = useMutation(
    api.conversations.createOrGetConversation,
  );

  if (!users || !me) return <p>Loading...</p>;

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-4">
      <input
        placeholder="Search users..."
        className="w-full border p-2 rounded mb-3"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 && <p className="text-gray-500">No users found</p>}

      {filtered.map((u) => (
        <div
          key={u._id}
          onClick={async () => {
            if (!me) return;
            const convoId = await createConversation({
              user1: me._id,
              user2: u._id,
            });
            setConversationId(convoId);
          }}
          className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
        >
          <img src={u.image} className="w-8 h-8 rounded-full" />
          <span>{u.name}</span>
        </div>
      ))}
    </div>
  );
}
