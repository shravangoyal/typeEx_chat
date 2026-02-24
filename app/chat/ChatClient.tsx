"use client";

import { useState } from "react";
import Navbar from "../components/Navbar";
// import UserList from "../components/UserList";
import ChatWindow from "../components/ChatWindow";
import { useSyncUser } from "../hooks/useSyncUser";
// import ConversationList from "../components/ConversationList";
import Sidebar from "../components/Sidebar";
import { usePresence } from "../hooks/usePresence";
import { UserButton } from "@clerk/nextjs";

export default function ChatClient() {
  useSyncUser();
  usePresence();
  const [conversationId, setConversationId] = useState<string | null>(null);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-blue-500">
      <div className="px-4 py-2 border-b bg-white flex items-center">
        <div className="flex items-center justify-center px-3 py-1 rounded-full border border-blue-200 bg-blue-50 shadow-sm">
          <h1 className="text-lg font-semibold bg-linear-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            typeEx
          </h1>
        </div>
        <div className="w-full flex justify-end p-2 bg-white">
          <UserButton />
        </div>
      </div>
      {/* <Navbar /> */}
      <div className="flex-1 h-dvh flex overflow-hidden">
        <div
          className={`${
            conversationId ? "hidden md:block" : "block"
          } w-full md:w-80 border-r`}
        >
          <Sidebar
            setConversationId={setConversationId}
            conversationId={conversationId}
          />
        </div>

        <div
          className={`${conversationId ? "block" : "hidden md:block"} flex-1`}
        >
          {conversationId ? (
            <ChatWindow
              conversationId={conversationId}
              onBack={() => setConversationId(null)}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              Select a chat
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
