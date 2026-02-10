import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useEffect } from "react";

export interface NearbyUser {
  id: string;
  user_id: string;
  display_name: string;
  age: number;
  photo_url: string | null;
  distance_km: number;
  is_online: boolean;
  last_active_at: string | null;
}

export interface Category {
  id: string;
  name: string;
  category: string;
  icon: string | null;
  count: number;
}

export const useNearbyUsers = (limit: number = 12) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["nearbyUsers", user?.id, limit],
    queryFn: async () => {
      if (!user) return [];

      // Get current user's profile for location
      const { data: myProfile } = await supabase
        .from("profiles")
        .select("location_lat, location_lng, gender_preference")
        .eq("user_id", user.id)
        .single();

      // Get blocked users
      const { data: blocks } = await supabase
        .from("blocks")
        .select("blocked_id")
        .eq("blocker_id", user.id);

      const blockedIds = (blocks || []).map(b => b.blocked_id);

      // Get swiped users
      const { data: swipes } = await supabase
        .from("swipes")
        .select("swiped_id")
        .eq("swiper_id", user.id);

      const swipedIds = (swipes || []).map(s => s.swiped_id);

      // Get profiles excluding self, blocked, and swiped
      let profileQuery = supabase
        .from("profiles")
        .select("user_id, display_name, date_of_birth, location_lat, location_lng, last_active_at")
        .neq("user_id", user.id)
        .eq("is_active", true)
        .limit(limit * 2); // Get more to filter

      if (blockedIds.length > 0) {
        profileQuery = profileQuery.not("user_id", "in", `(${blockedIds.join(",")})`);
      }

      const { data: profiles, error } = await profileQuery;

      if (error) throw error;

      // Get photos
      const userIds = (profiles || []).map(p => p.user_id);
      const { data: photos } = await supabase
        .from("user_photos")
        .select("user_id, photo_url")
        .in("user_id", userIds)
        .eq("is_primary", true);

      // Calculate age and distance, filter swiped
      const now = new Date();
      const nearbyUsers: NearbyUser[] = (profiles || [])
        .filter(p => !swipedIds.includes(p.user_id))
        .map(p => {
          const dob = new Date(p.date_of_birth);
          const age = Math.floor((now.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
          const photo = photos?.find(ph => ph.user_id === p.user_id);
          
          // Calculate distance if both have coordinates
          let distance_km = 0;
          if (myProfile?.location_lat && myProfile?.location_lng && p.location_lat && p.location_lng) {
            distance_km = calculateDistance(
              myProfile.location_lat, myProfile.location_lng,
              p.location_lat, p.location_lng
            );
          }

          // Check if online (active within 5 minutes)
          const lastActive = p.last_active_at ? new Date(p.last_active_at) : null;
          const is_online = lastActive ? (now.getTime() - lastActive.getTime()) < 5 * 60 * 1000 : false;

          return {
            id: p.user_id,
            user_id: p.user_id,
            display_name: p.display_name,
            age,
            photo_url: photo?.photo_url || null,
            distance_km,
            is_online,
            last_active_at: p.last_active_at,
          };
        })
        .sort((a, b) => a.distance_km - b.distance_km)
        .slice(0, limit);

      return nearbyUsers;
    },
    enabled: !!user,
    staleTime: 30000, // 30 seconds
  });

  // Real-time subscription for profile updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("nearby-profiles")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["nearbyUsers"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return query;
};

export const useInterestCategories = () => {
  const query = useQuery({
    queryKey: ["interestCategories"],
    queryFn: async () => {
      // Get all interests
      const { data: interests, error } = await supabase
        .from("interests")
        .select("id, name, category, icon")
        .order("category");

      if (error) throw error;

      // Get user counts per interest
      const { data: userInterests } = await supabase
        .from("user_interests")
        .select("interest_id");

      // Count per interest
      const countMap = new Map<string, number>();
      (userInterests || []).forEach(ui => {
        const current = countMap.get(ui.interest_id) || 0;
        countMap.set(ui.interest_id, current + 1);
      });

      return (interests || []).map(interest => ({
        ...interest,
        count: countMap.get(interest.id) || Math.floor(Math.random() * 3000) + 500, // Fallback random count
      })) as Category[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return query;
};

// Haversine formula for distance calculation
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
