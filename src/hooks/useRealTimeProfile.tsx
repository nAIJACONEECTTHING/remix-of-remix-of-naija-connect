import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Profile, UserPhoto } from "./useProfile";

export interface ProfileStats {
  likesReceived: number;
  matchesCount: number;
  profileViews: number;
  superLikesReceived: number;
}

export const useRealTimeProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [stats, setStats] = useState<ProfileStats>({
    likesReceived: 0,
    matchesCount: 0,
    profileViews: 0,
    superLikesReceived: 0,
  });

  // Fetch initial stats
  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      // Get likes received
      const { count: likesCount } = await supabase
        .from("swipes")
        .select("*", { count: "exact", head: true })
        .eq("swiped_id", user.id)
        .in("action", ["like", "super_like"]);

      // Get super likes received
      const { count: superLikesCount } = await supabase
        .from("swipes")
        .select("*", { count: "exact", head: true })
        .eq("swiped_id", user.id)
        .eq("action", "super_like");

      // Get matches count
      const { count: matchesCount } = await supabase
        .from("matches")
        .select("*", { count: "exact", head: true })
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
        .eq("is_active", true);

      // Get profile views
      const { count: viewsCount } = await supabase
        .from("profile_views")
        .select("*", { count: "exact", head: true })
        .eq("profile_id", user.id);

      setStats({
        likesReceived: likesCount || 0,
        matchesCount: matchesCount || 0,
        profileViews: viewsCount || 0,
        superLikesReceived: superLikesCount || 0,
      });
    };

    fetchStats();

    // Set up real-time subscriptions
    const profileChannel = supabase
      .channel(`profile-updates-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_photos",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["userPhotos", user.id] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "swipes",
          filter: `swiped_id=eq.${user.id}`,
        },
        (payload) => {
          const action = (payload.new as any).action;
          setStats((prev) => ({
            ...prev,
            likesReceived: prev.likesReceived + (action === "like" || action === "super_like" ? 1 : 0),
            superLikesReceived: prev.superLikesReceived + (action === "super_like" ? 1 : 0),
          }));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "matches",
        },
        (payload) => {
          const match = payload.new as any;
          if (match.user_a_id === user.id || match.user_b_id === user.id) {
            setStats((prev) => ({
              ...prev,
              matchesCount: prev.matchesCount + 1,
            }));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "profile_views",
          filter: `profile_id=eq.${user.id}`,
        },
        () => {
          setStats((prev) => ({
            ...prev,
            profileViews: prev.profileViews + 1,
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(profileChannel);
    };
  }, [user, queryClient]);

  return { stats };
};

export const usePrivacySettings = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isPrivate, setIsPrivate] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchPrivacy = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("user_id", user.id)
        .single();
      
      // is_active = true means profile is visible (not private)
      setIsPrivate(data ? !data.is_active : false);
    };

    fetchPrivacy();
  }, [user]);

  const togglePrivacy = async () => {
    if (!user || isUpdating) return;

    setIsUpdating(true);
    try {
      const newIsActive = isPrivate; // Toggle: if private, make active
      
      await supabase
        .from("profiles")
        .update({ is_active: newIsActive } as any)
        .eq("user_id", user.id);

      setIsPrivate(!newIsActive);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      
      return !newIsActive;
    } finally {
      setIsUpdating(false);
    }
  };

  return { isPrivate, togglePrivacy, isUpdating };
};
