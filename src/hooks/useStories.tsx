import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface Story {
  id: string;
  user_id: string;
  content_type: "image" | "video" | "text";
  content_url: string | null;
  text_content: string | null;
  background_color: string | null;
  created_at: string;
  expires_at: string;
  view_count: number;
  user?: {
    display_name: string;
    photo_url: string | null;
  };
}

export interface StoryUser {
  user_id: string;
  display_name: string;
  photo_url: string | null;
  stories: Story[];
  hasUnviewed: boolean;
}

export const useStories = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["stories", user?.id],
    queryFn: async () => {
      if (!user) return [];

      // Get matches to only show stories from matched users
      const { data: matches } = await supabase
        .from("matches")
        .select("user_a_id, user_b_id")
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
        .eq("is_active", true);

      const matchedUserIds = (matches || []).map((m) =>
        m.user_a_id === user.id ? m.user_b_id : m.user_a_id
      );

      // Include current user
      const userIds = [...matchedUserIds, user.id];

      // Get active stories
      const { data: stories, error } = await supabase
        .from("user_statuses")
        .select("*")
        .in("user_id", userIds)
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get viewed story IDs
      const { data: views } = await supabase
        .from("status_views")
        .select("status_id")
        .eq("viewer_id", user.id);

      const viewedIds = new Set((views || []).map((v) => v.status_id));

      // Get profiles and photos for story users
      const storyUserIds = [...new Set((stories || []).map((s) => s.user_id))];
      
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", storyUserIds);

      const { data: photos } = await supabase
        .from("user_photos")
        .select("user_id, photo_url")
        .in("user_id", storyUserIds)
        .eq("is_primary", true);

      // Group stories by user
      const userMap = new Map<string, StoryUser>();

      (stories || []).forEach((story) => {
        const profile = profiles?.find((p) => p.user_id === story.user_id);
        const photo = photos?.find((p) => p.user_id === story.user_id);

        if (!userMap.has(story.user_id)) {
          userMap.set(story.user_id, {
            user_id: story.user_id,
            display_name: profile?.display_name || "Unknown",
            photo_url: photo?.photo_url || null,
            stories: [],
            hasUnviewed: false,
          });
        }

        const storyUser = userMap.get(story.user_id)!;
        const storyWithUser: Story = {
          ...story,
          content_type: story.content_type as "image" | "video" | "text",
          user: {
            display_name: profile?.display_name || "Unknown",
            photo_url: photo?.photo_url || null,
          },
        };

        storyUser.stories.push(storyWithUser);

        if (!viewedIds.has(story.id)) {
          storyUser.hasUnviewed = true;
        }
      });

      // Sort: current user first, then by most recent story
      const result = Array.from(userMap.values()).sort((a, b) => {
        if (a.user_id === user.id) return -1;
        if (b.user_id === user.id) return 1;
        return new Date(b.stories[0].created_at).getTime() - new Date(a.stories[0].created_at).getTime();
      });

      return result;
    },
    enabled: !!user,
  });
};

export const useMyStories = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["myStories", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_statuses")
        .select("*")
        .eq("user_id", user.id)
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Story[];
    },
    enabled: !!user,
  });
};

export const useCreateStory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      contentType,
      contentUrl,
      textContent,
      backgroundColor,
    }: {
      contentType: "image" | "video" | "text";
      contentUrl?: string;
      textContent?: string;
      backgroundColor?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const { data, error } = await supabase
        .from("user_statuses")
        .insert({
          user_id: user.id,
          content_type: contentType,
          content_url: contentUrl || null,
          text_content: textContent || null,
          background_color: backgroundColor || null,
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      queryClient.invalidateQueries({ queryKey: ["myStories"] });
    },
  });
};

export const useViewStory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (storyId: string) => {
      if (!user) throw new Error("Not authenticated");

      // Check if already viewed
      const { data: existing } = await supabase
        .from("status_views")
        .select("id")
        .eq("status_id", storyId)
        .eq("viewer_id", user.id)
        .maybeSingle();

      if (existing) return existing;

      const { data, error } = await supabase
        .from("status_views")
        .insert({
          status_id: storyId,
          viewer_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
    },
  });
};
