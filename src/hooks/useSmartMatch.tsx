import { useMemo, useCallback } from "react";
import { DiscoveryProfile } from "./useDiscovery";

interface SwipePattern {
  likedInterests: Record<string, number>;
  likedAgeRange: { min: number; max: number; count: number };
  likedLookingFor: Record<string, number>;
  likedIntents: Record<string, number>;
  totalLikes: number;
  totalPasses: number;
  lastUpdated: number;
}

const STORAGE_KEY = "smart_match_patterns";

const getPatterns = (): SwipePattern => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return {
    likedInterests: {},
    likedAgeRange: { min: 18, max: 50, count: 0 },
    likedLookingFor: {},
    likedIntents: {},
    totalLikes: 0,
    totalPasses: 0,
    lastUpdated: Date.now(),
  };
};

const savePatterns = (p: SwipePattern) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
};

const calculateAge = (dob: string) => {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--;
  return age;
};

export const calculateMatchScore = (
  profile: DiscoveryProfile,
  userProfile: {
    interests?: { id: string }[];
    date_of_birth?: string;
    location_lat?: number;
    location_lng?: number;
    looking_for?: string[];
    relationship_intent?: string[];
  },
  patterns: SwipePattern
): number => {
  let score = 0;
  const profileAge = calculateAge(profile.date_of_birth);

  // Interest overlap (25 pts)
  if (userProfile.interests && profile.interests) {
    const userInterestIds = new Set(userProfile.interests.map(i => i.id));
    const overlap = profile.interests.filter(i => userInterestIds.has(i.id)).length;
    score += Math.min(overlap * 5, 25);
  }

  // AI-learned interest boost (up to 10 pts)
  if (profile.interests && patterns.totalLikes > 5) {
    const totalWeight = Object.values(patterns.likedInterests).reduce((a, b) => a + b, 0) || 1;
    let interestBoost = 0;
    for (const interest of profile.interests) {
      const weight = patterns.likedInterests[interest.name] || 0;
      interestBoost += (weight / totalWeight) * 5;
    }
    score += Math.min(interestBoost, 10);
  }

  // Relationship intent compatibility (15 pts)
  if (userProfile.looking_for && (profile as any).looking_for) {
    const userLF = new Set(userProfile.looking_for);
    const profileLF = ((profile as any).looking_for || []) as string[];
    const lfOverlap = profileLF.filter(lf => userLF.has(lf)).length;
    score += Math.min(lfOverlap * 5, 15);
  } else if (patterns.totalLikes > 3) {
    // Use learned patterns
    const totalLF = Object.values(patterns.likedLookingFor).reduce((a, b) => a + b, 0) || 1;
    const profileLF = ((profile as any).looking_for || []) as string[];
    let lfBoost = 0;
    for (const lf of profileLF) {
      lfBoost += ((patterns.likedLookingFor[lf] || 0) / totalLF) * 5;
    }
    score += Math.min(lfBoost, 10);
  }

  // Age compatibility (10 pts)
  if (userProfile.date_of_birth) {
    const userAge = calculateAge(userProfile.date_of_birth);
    const ageDiff = Math.abs(userAge - profileAge);
    score += ageDiff <= 3 ? 10 : ageDiff <= 5 ? 7 : ageDiff <= 10 ? 3 : 0;
  }

  // Distance (15 pts)
  if (profile.distance_km !== undefined) {
    const d = profile.distance_km;
    score += d < 5 ? 15 : d < 10 ? 12 : d < 25 ? 8 : d < 50 ? 4 : 0;
  }

  // Online activity / login recency (10 pts)
  if (profile.last_active_at) {
    const lastActive = new Date(profile.last_active_at).getTime();
    const diff = Date.now() - lastActive;
    score += diff < 5 * 60 * 1000 ? 10 : diff < 60 * 60 * 1000 ? 7 : diff < 24 * 60 * 60 * 1000 ? 4 : diff < 3 * 24 * 60 * 60 * 1000 ? 1 : 0;
  }

  // Profile completeness (5 pts)
  let completeness = 0;
  if (profile.bio) completeness += 2;
  if (profile.photos && profile.photos.length > 0) completeness += 2;
  if (profile.interests && profile.interests.length > 0) completeness += 1;
  score += completeness;

  // Verification (5 pts)
  if (profile.is_verified) score += 5;

  // Boost (5 pts)
  if (profile.profile_boost_active_until && new Date(profile.profile_boost_active_until) > new Date()) score += 5;

  return Math.min(Math.round(score), 100);
};

export const useSmartMatch = () => {
  const patterns = useMemo(() => getPatterns(), []);

  const recordSwipe = useCallback((profile: DiscoveryProfile, action: "like" | "pass" | "super_like") => {
    const p = getPatterns();
    if (action === "like" || action === "super_like") {
      p.totalLikes++;
      const weight = action === "super_like" ? 3 : 1;
      if (profile.interests) {
        for (const interest of profile.interests) {
          p.likedInterests[interest.name] = (p.likedInterests[interest.name] || 0) + weight;
        }
      }
      // Track looking_for preferences
      const profileLF = ((profile as any).looking_for || []) as string[];
      for (const lf of profileLF) {
        p.likedLookingFor[lf] = (p.likedLookingFor[lf] || 0) + weight;
      }
      // Track relationship intent
      const profileRI = ((profile as any).relationship_intent || []) as string[];
      for (const ri of profileRI) {
        p.likedIntents[ri] = (p.likedIntents[ri] || 0) + weight;
      }
      const age = calculateAge(profile.date_of_birth);
      p.likedAgeRange.min = Math.min(p.likedAgeRange.min, age);
      p.likedAgeRange.max = Math.max(p.likedAgeRange.max, age);
      p.likedAgeRange.count++;
    } else {
      p.totalPasses++;
    }
    p.lastUpdated = Date.now();
    savePatterns(p);
  }, []);

  const scoreProfiles = useCallback((
    profiles: DiscoveryProfile[],
    userProfile: {
      interests?: { id: string }[];
      date_of_birth?: string;
      location_lat?: number;
      location_lng?: number;
      looking_for?: string[];
      relationship_intent?: string[];
    }
  ) => {
    const p = getPatterns();
    return profiles
      .map(profile => ({
        ...profile,
        matchScore: calculateMatchScore(profile, userProfile, p),
      }))
      .sort((a, b) => b.matchScore - a.matchScore);
  }, []);

  return { scoreProfiles, recordSwipe, patterns };
};
