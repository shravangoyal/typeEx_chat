"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export const usePresence = () => {
  const { user } = useUser();
  const setOnline = useMutation(api.users.setOnline);

  useEffect(() => {
    if (!user) return;

    setOnline({ clerkId: user.id, online: true });

    const handleOffline = () => {
      setOnline({ clerkId: user.id, online: false });
    };

    window.addEventListener("beforeunload", handleOffline);

    return () => {
      handleOffline();
      window.removeEventListener("beforeunload", handleOffline);
    };
  }, [user, setOnline]);
};
