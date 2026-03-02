"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter, useParams } from "next/navigation";

export default function ConversationItem({ c, me, otherUser }: any) {
  const router = useRouter();
  const params = useParams();
  const activeId = params?.id;

  const unreadCount = useQuery(api.messages.getUnreadCount, {
    conversationId: c._id,
    userId: me._id,
  });

  const lastSeenEntry = c.lastSeen?.find((l: any) => l.userId === me._id);

  const isUnread =
    c.updatedAt &&
    (!lastSeenEntry || lastSeenEntry.seenAt < c.updatedAt) &&
    activeId !== c._id;

  return (
    <div
      onClick={() => router.push(`/chat/${c._id}`)}
      className={`flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100 transition ${
        activeId === c._id
          ? "bg-linear-to-r from-blue-100 to-purple-100"
          : isUnread
            ? "bg-blue-50"
            : ""
      }`}
    >
      <img
        src={otherUser.image}
        className={`w-8 h-8 rounded-full ${
          otherUser.online ? "ring-2 ring-blue-600 shadow-md" : ""
        }`}
      />

      <div className="flex-1">
        <p className={`font-medium ${isUnread ? "font-semibold" : ""}`}>
          {otherUser.name}
        </p>
        <p className="text-sm text-gray-500">
          {c.lastMessage || "Start chatting"}
        </p>
      </div>

      {typeof unreadCount === "number" && unreadCount > 0 && (
        <span className="ml-auto bg-linear-to-r from-blue-500 to-purple-500 text-white text-xs px-2 py-0.5 rounded-full">
          {unreadCount}
        </span>
      )}
    </div>
  );
}
