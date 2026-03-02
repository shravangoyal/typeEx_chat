"use client";

import { useState, useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { formatMessageTime } from "../lib/formatTime";

export default function ChatWindow({ conversationId, onBack }: any) {
  const { user } = useUser();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const messagesRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [initialScrollDone, setInitialScrollDone] = useState(false);

  const markAsRead = useMutation(api.conversations.markAsRead);
  const setTyping = useMutation(api.conversations.setTyping);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  const me = useQuery(api.users.getMe, { clerkId: user?.id || "" });
  const conversation = useQuery(api.conversations.getConversationById, {
    id: conversationId,
  });

  const users = useQuery(api.users.getUsers, { clerkId: user?.id || "" });
  const messages = useQuery(api.messages.getMessages, { conversationId });

  const sendMessage = useMutation(api.messages.sendMessage);

  const handleScroll = () => {
    const el = messagesRef.current;
    if (!el) return;

    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    setShowScrollBtn(!isNearBottom);
  };

  useEffect(() => setInitialScrollDone(false), [conversationId]);

  useEffect(() => {
    if (!messages || initialScrollDone) return;

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
      setInitialScrollDone(true);
    }, 50);
  }, [messages, initialScrollDone]);

  useEffect(() => {
    if (!initialScrollDone) return;

    const el = messagesRef.current;
    if (!el) return;

    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;

    if (isNearBottom) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    else setShowScrollBtn(true);
  }, [messages, initialScrollDone]);

  useEffect(() => {
    if (!conversationId || !me?._id) return;
    markAsRead({ conversationId, userId: me._id });
  }, [conversationId, me?._id]);

  useEffect(() => {
    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, []);

  if (!messages || !me || !conversation || !users)
    return <p>Chat is loading..</p>;

  const otherUserId = conversation.members.find((id) => id !== me._id);
  const otherUser = users.find((u) => u._id === otherUserId);

  const typingUser = conversation.typing?.find(
    (t) => t.userId !== me._id && t.isTyping,
  );

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white rounded">
      {/* Header */}
      <div className="p-3 border-b flex items-center gap-2 bg-white">
        {/* Back button mobile */}
        {onBack && (
          <button className="md:hidden text-lg mr-1" onClick={onBack}>
            ←
          </button>
        )}
        {otherUser && (
          <>
            <img
              src={otherUser.image}
              className={`w-8 h-8 rounded-full ${otherUser.online ? "ring-2 ring-blue-600 shadow-md" : ""}`}
            />
            <span className="font-medium">{otherUser.name}</span>
          </>
        )}
      </div>

      {/* Messages Wrapper */}
      <div className="relative flex-1 min-h-0">
        {/* Scrollable Messages */}
        <div
          ref={messagesRef}
          onScroll={handleScroll}
          className="h-full p-4 overflow-y-auto bg-gray-50"
        >
          {messages.map((m) => (
            <div
              key={m._id}
              className={`mb-3 flex flex-col ${m.senderId === me._id ? "items-end" : "items-start"}`}
            >
              <span
                className={`px-3 py-1 rounded max-w-xs ${
                  m.senderId === me._id
                    ? "bg-linear-to-r from-blue-500 to-purple-500 text-white"
                    : "bg-white border border-blue-100"
                }`}
              >
                {m.text}
              </span>

              <span className="text-xs text-gray-400 mt-1">
                {formatMessageTime(m.createdAt)}
              </span>
            </div>
          ))}

          {typingUser && (
            <div className="px-2 pb-2 text-sm text-gray-500 italic flex items-center gap-2">
              typing
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-blue-100 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-blue-200 rounded-full animate-bounce delay-100" />
                <span className="w-2 h-2 bg-blue-300 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Fixed Scroll Button */}
        {showScrollBtn && (
          <button
            onClick={() => {
              bottomRef.current?.scrollIntoView({ behavior: "smooth" });
              setShowScrollBtn(false);
            }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-linear-to-r from-blue-500 to-purple-500 text-white shadow-lg flex items-center justify-center"
          >
            ↓
          </button>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (!me?._id) return;

            setTyping({ conversationId, userId: me._id, isTyping: true });

            if (typingTimeout.current) clearTimeout(typingTimeout.current);
            typingTimeout.current = setTimeout(
              () =>
                setTyping({ conversationId, userId: me._id, isTyping: false }),
              2000,
            );
          }}
          placeholder="Type message..."
        />

        <button
          disabled={sending}
          className={`px-4 rounded text-white ${
            sending
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600"
          }`}
          onClick={async () => {
            if (!text.trim() || sending) return;
            try {
              setSending(true);

              await sendMessage({ conversationId, senderId: me._id, text });
              setTyping({ conversationId, userId: me._id, isTyping: false });

              setText("");
              setTimeout(() => {
                bottomRef.current?.scrollIntoView({ behavior: "smooth" });
              }, 50);
            } finally {
              setSending(false);
            }
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
