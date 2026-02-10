import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

// Update user's last active timestamp
export const useUpdateLastSeen = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Update on mount
    const updateLastSeen = async () => {
      await supabase
        .from("profiles")
        .update({ last_active_at: new Date().toISOString() })
        .eq("user_id", user.id);
    };

    updateLastSeen();

    // Update every 5 minutes while active
    const interval = setInterval(updateLastSeen, 5 * 60 * 1000);

    // Update on visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        updateLastSeen();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user]);
};

// Format last seen time
export const formatLastSeen = (lastActiveAt: string | null): string => {
  if (!lastActiveAt) return "Offline";

  const lastActive = new Date(lastActiveAt);
  const now = new Date();
  const diffMs = now.getTime() - lastActive.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Consider online if active within last 5 minutes
  if (diffMins < 5) {
    return "Online";
  }

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  if (diffDays === 1) {
    return "Yesterday";
  }

  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return lastActive.toLocaleDateString();
};

export const isOnline = (lastActiveAt: string | null): boolean => {
  if (!lastActiveAt) return false;
  
  const lastActive = new Date(lastActiveAt);
  const now = new Date();
  const diffMins = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60));
  
  return diffMins < 5;
};
