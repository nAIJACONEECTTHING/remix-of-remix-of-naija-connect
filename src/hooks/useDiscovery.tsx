import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { Profile } from "./useProfile";
import { calculateMatchScore } from "./useSmartMatch";

export interface DiscoveryProfile extends Profile {
  photos: {
    id: string;
    photo_url: string;
    is_primary: boolean;
  }[];
  interests: {
    id: string;
    name: string;
    icon: string | null;
  }[];
  distance_km?: number;
  matchScore?: number;
}

const STORAGE_KEY = "smart_match_patterns";
const getPatterns = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { likedInterests: {}, likedAgeRange: { min: 18, max: 50, count: 0 }, totalLikes: 0, totalPasses: 0, lastUpdated: Date.now() };
};

export const useDiscoveryProfiles = (showAlreadySwiped: boolean = false) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["discoveryProfiles", user?.id, showAlreadySwiped],
    queryFn: async () => {
      if (!user) return [];

      const { data: myProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!myProfile) return [];

      const { data: swipedIds } = await supabase
        .from("swipes")
        .select("swiped_id")
        .eq("swiper_id", user.id);

      const alreadySwiped = (swipedIds || []).map((s: any) => s.swiped_id);

      const { data: blockedIds } = await supabase
        .from("blocks")
        .select("blocked_id")
        .eq("blocker_id", user.id);

      const blocked = (blockedIds || []).map((b: any) => b.blocked_id);

      let query = supabase
        .from("profiles")
        .select("*")
        .eq("is_active", true)
        .neq("user_id", user.id);

      const genderPref = (myProfile as any).gender_preference;
      if (genderPref && genderPref.length > 0) {
        query = query.in("gender", genderPref);
      }

      const { data: profiles, error } = await query.limit(100);
      if (error) throw error;

      // Calculate distance between two lat/lng points (Haversine)
      const calcDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      };

      const myAge = myProfile.date_of_birth ? Math.floor((Date.now() - new Date(myProfile.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : null;

      const filteredProfiles = (profiles || []).filter((p: any) => {
        if (blocked.includes(p.user_id)) return false;
        if (!showAlreadySwiped && alreadySwiped.includes(p.user_id)) return false;

        // Age preference filtering
        if (p.date_of_birth) {
          const theirAge = Math.floor((Date.now() - new Date(p.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
          const minAge = myProfile.min_age_preference || 18;
          const maxAge = myProfile.max_age_preference || 50;
          if (theirAge < minAge || theirAge > maxAge) return false;
        }

        // Distance filtering
        if (myProfile.location_lat && myProfile.location_lng && p.location_lat && p.location_lng) {
          const dist = calcDistance(myProfile.location_lat, myProfile.location_lng, p.location_lat, p.location_lng);
          const maxDist = myProfile.max_distance_km || 50;
          if (dist > maxDist) return false;
        }

        return true;
      });

      // Get my interests for scoring
      const { data: myInterests } = await supabase
        .from("user_interests")
        .select("interest_id")
        .eq("user_id", user.id);

      let myInterestDetails: { id: string }[] = [];
      if (myInterests && myInterests.length > 0) {
        const { data: details } = await supabase
          .from("interests")
          .select("id")
          .in("id", myInterests.map((i: any) => i.interest_id));
        myInterestDetails = (details || []).map((d: any) => ({ id: d.id }));
      }

      const profilesWithPhotos = await Promise.all(
        filteredProfiles.map(async (profile: any) => {
          const { data: photos } = await supabase
            .from("user_photos")
            .select("id, photo_url, is_primary, display_order")
            .eq("user_id", profile.user_id)
            .order("display_order", { ascending: true });

          const { data: userInterests } = await supabase
            .from("user_interests")
            .select("interest_id")
            .eq("user_id", profile.user_id);

          let interests: any[] = [];
          if (userInterests && userInterests.length > 0) {
            const { data: interestDetails } = await supabase
              .from("interests")
              .select("id, name, icon")
              .in("id", userInterests.map((ui: any) => ui.interest_id));
            interests = interestDetails || [];
          }

          return {
            ...profile,
            photos: (photos || []).map((p: any) => ({
              id: p.id,
              photo_url: p.photo_url,
              is_primary: p.is_primary,
            })),
            interests,
          } as DiscoveryProfile;
        })
      );

      // Apply smart match scoring
      const patterns = getPatterns();
      const userProfile = {
        interests: myInterestDetails,
        date_of_birth: myProfile.date_of_birth,
        location_lat: myProfile.location_lat,
        location_lng: myProfile.location_lng,
      };

      const scored = profilesWithPhotos.map(p => ({
        ...p,
        matchScore: calculateMatchScore(p, userProfile, patterns),
      }));

      // Sort: boosted first, then by match score
      return scored.sort((a, b) => {
        const aBoost = a.profile_boost_active_until && new Date(a.profile_boost_active_until) > new Date();
        const bBoost = b.profile_boost_active_until && new Date(b.profile_boost_active_until) > new Date();
        if (aBoost && !bBoost) return -1;
        if (!aBoost && bBoost) return 1;
        return (b.matchScore || 0) - (a.matchScore || 0);
      });
    },
    enabled: !!user,
  });
};

export const useSwipe = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ targetUserId, action }: { targetUserId: string; action: "like" | "pass" | "super_like" }) => {
      if (!user) throw new Error("Not authenticated");

      const { data: profile } = await supabase
        .from("profiles")
        .select("daily_swipes_remaining, daily_super_likes_remaining")
        .eq("user_id", user.id)
        .single();

      if (!profile) throw new Error("Profile not found");
      const profileData = profile as any;

      if (action === "super_like" && profileData.daily_super_likes_remaining <= 0) {
        throw new Error("No super likes remaining today");
      }
      if (action !== "pass" && profileData.daily_swipes_remaining <= 0) {
        throw new Error("No swipes remaining today");
      }

      const { error: swipeError } = await supabase
        .from("swipes")
        .insert({ swiper_id: user.id, swiped_id: targetUserId, action } as any);
      if (swipeError) throw swipeError;

      if (action === "super_like") {
        await supabase.from("profiles").update({
          daily_super_likes_remaining: profileData.daily_super_likes_remaining - 1,
          daily_swipes_remaining: profileData.daily_swipes_remaining - 1,
        } as any).eq("user_id", user.id);
      } else if (action === "like") {
        await supabase.from("profiles").update({
          daily_swipes_remaining: profileData.daily_swipes_remaining - 1,
        } as any).eq("user_id", user.id);
      }

      const { data: match } = await supabase
        .from("matches")
        .select("*")
        .or(`and(user_a_id.eq.${user.id},user_b_id.eq.${targetUserId}),and(user_a_id.eq.${targetUserId},user_b_id.eq.${user.id})`)
        .maybeSingle();

      return { isMatch: !!match, match };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discoveryProfiles"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["matches"] });
    },
  });
};

export const useMatches = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["matches", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: matches, error } = await supabase
        .from("matches")
        .select("*")
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
        .eq("is_active", true)
        .order("matched_at", { ascending: false });

      if (error) throw error;

      const matchesWithProfiles = await Promise.all(
        (matches || []).map(async (match: any) => {
          const otherUserId = match.user_a_id === user.id ? match.user_b_id : match.user_a_id;
          const { data: otherProfile } = await supabase.from("profiles").select("user_id, display_name").eq("user_id", otherUserId).single();
          const { data: photos } = await supabase.from("user_photos").select("id, photo_url, is_primary").eq("user_id", otherUserId).order("display_order", { ascending: true }).limit(1);
          return { ...match, otherUser: { ...otherProfile, photo_url: photos?.[0]?.photo_url || null } };
        })
      );
      return matchesWithProfiles;
    },
    enabled: !!user,
  });
};

export const useLikes = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["likes", user?.id],
    queryFn: async () => {
      if (!user) return { likes: [], canSee: false };

      const { data: profile } = await supabase.from("profiles").select("subscription_tier").eq("user_id", user.id).single();
      const profileData = profile as any;

      if (profileData?.subscription_tier === "free") {
        const { count } = await supabase.from("swipes").select("*", { count: "exact", head: true }).eq("swiped_id", user.id).in("action", ["like", "super_like"]);
        return { likes: [], canSee: false, count: count || 0 };
      }

      const { data: swipes, error } = await supabase.from("swipes").select("*").eq("swiped_id", user.id).in("action", ["like", "super_like"]).order("created_at", { ascending: false });
      if (error) throw error;

      const likesWithProfiles = await Promise.all(
        (swipes || []).map(async (swipe: any) => {
          const { data: swiperProfile } = await supabase.from("profiles").select("user_id, display_name").eq("user_id", swipe.swiper_id).single();
          const { data: photos } = await supabase.from("user_photos").select("id, photo_url, is_primary").eq("user_id", swipe.swiper_id).order("display_order", { ascending: true }).limit(1);
          return { ...swipe, swiper: { ...swiperProfile, photo_url: photos?.[0]?.photo_url || null } };
        })
      );

      const { data: matchedIds } = await supabase.from("matches").select("user_a_id, user_b_id").or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`);
      const matchedUserIds = new Set((matchedIds || []).flatMap((m: any) => [m.user_a_id, m.user_b_id]).filter((id: string) => id !== user.id));
      const filteredLikes = likesWithProfiles.filter(like => !matchedUserIds.has(like.swiper_id));

      return { likes: filteredLikes, canSee: true };
    },
    enabled: !!user,
  });
};
