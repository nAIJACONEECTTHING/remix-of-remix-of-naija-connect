import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useEffect } from "react";

export interface BlockedUser {
  id: string;
  blocked_id: string;
  created_at: string;
  profile?: {
    display_name: string;
    photo_url: string | null;
  };
}

export const useBlockedUsers = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["blockedUsers", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: blocks, error } = await supabase
        .from("blocks")
        .select("id, blocked_id, created_at")
        .eq("blocker_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch profiles for blocked users
      const blockedIds = (blocks || []).map(b => b.blocked_id);
      if (blockedIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", blockedIds);

      const { data: photos } = await supabase
        .from("user_photos")
        .select("user_id, photo_url")
        .in("user_id", blockedIds)
        .eq("is_primary", true);

      return (blocks || []).map(block => {
        const profile = profiles?.find(p => p.user_id === block.blocked_id);
        const photo = photos?.find(p => p.user_id === block.blocked_id);
        
        return {
          ...block,
          profile: {
            display_name: profile?.display_name || "Unknown User",
            photo_url: photo?.photo_url || null,
          },
        };
      }) as BlockedUser[];
    },
    enabled: !!user,
  });

  // Real-time subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`blocks-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "blocks",
          filter: `blocker_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["blockedUsers", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return query;
};

export const useBlockUser = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (blockedUserId: string) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("blocks")
        .insert({
          blocker_id: user.id,
          blocked_id: blockedUserId,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blockedUsers"] });
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};

export const useUnblockUser = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (blockedUserId: string) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("blocks")
        .delete()
        .eq("blocker_id", user.id)
        .eq("blocked_id", blockedUserId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blockedUsers"] });
    },
  });
};
