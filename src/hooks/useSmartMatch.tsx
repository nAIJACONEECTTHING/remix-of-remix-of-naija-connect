import { useMemo, useCallback } from "react";
import { DiscoveryProfile } from "./useDiscovery";

interface SwipePattern {
  likedInterests: Record<string, number>;
  likedAgeRange: { min: number; max: number; count: number };
  likedLookingFor: Record<string, number>;
  likedIntents: Record<string, number>;
  likedZodiacs: Record<string, number>;
  likedLifestyle: Record<string, Record<string, number>>; // e.g. { drinking: { Socially: 3 } }
  likedPromptIds: Record<string, number>;
  totalLikes: number;
  totalPasses: number;
  lastUpdated: number;
}

const STORAGE_KEY = "smart_match_patterns_v2";

const getPatterns = (): SwipePattern => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // backfill any missing fields
      return {
        likedZodiacs: {},
        likedLifestyle: {},
        likedPromptIds: {},
        ...parsed,
      };
    }
  } catch {}
  return {
    likedInterests: {},
    likedAgeRange: { min: 18, max: 50, count: 0 },
    likedLookingFor: {},
    likedIntents: {},
    likedZodiacs: {},
    likedLifestyle: {},
    likedPromptIds: {},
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

const getLifestyle = (p: any): Record<string, any> => (p?.lifestyle as Record<string, any>) || {};

export const calculateMatchScore = (
  profile: DiscoveryProfile,
  userProfile: {
    interests?: { id: string }[];
    date_of_birth?: string;
    location_lat?: number;
    location_lng?: number;
    looking_for?: string[];
    relationship_intent?: string[];
    lifestyle?: Record<string, any>;
  },
  patterns: SwipePattern
): number => {
  let score = 0;
  const profileAge = calculateAge(profile.date_of_birth);
  const profileLifestyle = getLifestyle(profile);
  const userLifestyle = userProfile.lifestyle || {};

  // Interest overlap (20 pts)
  if (userProfile.interests && profile.interests) {
    const userInterestIds = new Set(userProfile.interests.map((i) => i.id));
    const overlap = profile.interests.filter((i) => userInterestIds.has(i.id)).length;
    score += Math.min(overlap * 4, 20);
  }

  // AI-learned interest boost (up to 8 pts)
  if (profile.interests && patterns.totalLikes > 5) {
    const totalWeight = Object.values(patterns.likedInterests).reduce((a, b) => a + b, 0) || 1;
    let interestBoost = 0;
    for (const interest of profile.interests) {
      const weight = patterns.likedInterests[interest.name] || 0;
      interestBoost += (weight / totalWeight) * 4;
    }
    score += Math.min(interestBoost, 8);
  }

  // Relationship intent compatibility (12 pts)
  if (userProfile.relationship_intent && (profile as any).relationship_intent) {
    const userRI = new Set(userProfile.relationship_intent);
    const profileRI = ((profile as any).relationship_intent || []) as string[];
    const overlap = profileRI.filter((r) => userRI.has(r)).length;
    score += Math.min(overlap * 6, 12);
  }

  // Looking-for compatibility (8 pts)
  if (userProfile.looking_for && (profile as any).looking_for) {
    const userLF = new Set(userProfile.looking_for);
    const profileLF = ((profile as any).looking_for || []) as string[];
    const lfOverlap = profileLF.filter((lf) => userLF.has(lf)).length;
    score += Math.min(lfOverlap * 4, 8);
  }

  // Zodiac compatibility (5 pts) — exact match or AI-learned preference
  if (profileLifestyle.zodiac) {
    if (userLifestyle.zodiac && userLifestyle.zodiac === profileLifestyle.zodiac) score += 5;
    else if (patterns.totalLikes > 5) {
      const totalZ = Object.values(patterns.likedZodiacs).reduce((a, b) => a + b, 0) || 1;
      const w = patterns.likedZodiacs[profileLifestyle.zodiac] || 0;
      score += (w / totalZ) * 4;
    }
  }

  // Lifestyle compatibility (12 pts) — extended set incl. diet/sleeping/social_battery/politics/religion/faith
  const lifestyleKeys = [
    "drinking", "smoking", "workout", "pets", "cannabis",
    "diet", "sleeping", "social_battery", "politics", "religion",
    "faith_level", "love_language", "communication", "love_style",
  ];
  let lifestyleScore = 0;
  for (const key of lifestyleKeys) {
    if (profileLifestyle[key] && userLifestyle[key] && profileLifestyle[key] === userLifestyle[key]) {
      lifestyleScore += 1.2;
    } else if (profileLifestyle[key] && patterns.totalLikes > 5) {
      const bucket = patterns.likedLifestyle[key] || {};
      const total = Object.values(bucket).reduce((a, b) => a + b, 0) || 1;
      const w = bucket[profileLifestyle[key]] || 0;
      lifestyleScore += (w / total) * 0.8;
    }
  }

  // Personality traits overlap (multi-select array)
  const profilePersonality = (profileLifestyle.personality as string[]) || [];
  const userPersonality = (userLifestyle.personality as string[]) || [];
  if (profilePersonality.length && userPersonality.length) {
    const userSet = new Set(userPersonality);
    const overlap = profilePersonality.filter((t) => userSet.has(t)).length;
    lifestyleScore += Math.min(overlap * 0.6, 3);
  }

  // Dealbreaker penalty — if profile has lifestyle that user marked as a dealbreaker, subtract
  const userDealbreakers = (userLifestyle.dealbreakers as string[]) || [];
  if (userDealbreakers.length) {
    const profileSmoking = String(profileLifestyle.smoking || "").toLowerCase();
    const profileDrinking = String(profileLifestyle.drinking || "").toLowerCase();
    if (userDealbreakers.includes("Smoking") && profileSmoking.includes("smoker") && !profileSmoking.includes("non")) lifestyleScore -= 4;
    if (userDealbreakers.includes("Heavy drinking") && profileDrinking.includes("most nights")) lifestyleScore -= 4;
    if (userDealbreakers.includes("Doesn't want kids") && /don't want|don't want children/i.test(String(profileLifestyle.family_plans || ""))) lifestyleScore -= 4;
    if (userDealbreakers.includes("Wants kids") && /want children|have & want more/i.test(String(profileLifestyle.family_plans || ""))) lifestyleScore -= 4;
  }

  score += Math.max(Math.min(lifestyleScore, 12), -8);

  // Prompts overlap (4 pts) — answering same prompts signals personality alignment
  const profilePrompts = (profileLifestyle.prompts as { id: string }[]) || [];
  const userPrompts = (userLifestyle.prompts as { id: string }[]) || [];
  if (profilePrompts.length > 0 && userPrompts.length > 0) {
    const userPromptIds = new Set(userPrompts.map((p) => p.id));
    const overlap = profilePrompts.filter((p) => userPromptIds.has(p.id)).length;
    score += Math.min(overlap * 2, 4);
  }

  // Age compatibility (8 pts)
  if (userProfile.date_of_birth) {
    const userAge = calculateAge(userProfile.date_of_birth);
    const ageDiff = Math.abs(userAge - profileAge);
    score += ageDiff <= 3 ? 8 : ageDiff <= 5 ? 6 : ageDiff <= 10 ? 3 : 0;
  }

  // Distance (12 pts)
  if (profile.distance_km !== undefined) {
    const d = profile.distance_km;
    score += d < 5 ? 12 : d < 10 ? 9 : d < 25 ? 6 : d < 50 ? 3 : 0;
  }

  // Online activity (8 pts)
  if (profile.last_active_at) {
    const lastActive = new Date(profile.last_active_at).getTime();
    const diff = Date.now() - lastActive;
    score += diff < 5 * 60 * 1000 ? 8 : diff < 60 * 60 * 1000 ? 6 : diff < 24 * 60 * 60 * 1000 ? 3 : diff < 3 * 24 * 60 * 60 * 1000 ? 1 : 0;
  }

  // Profile completeness (5 pts)
  let completeness = 0;
  if (profile.bio) completeness += 1;
  if (profile.photos && profile.photos.length >= 3) completeness += 2;
  if (profile.interests && profile.interests.length > 0) completeness += 1;
  if (profilePrompts.length > 0) completeness += 1;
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
      const lifestyle = getLifestyle(profile);

      if (profile.interests) {
        for (const interest of profile.interests) {
          p.likedInterests[interest.name] = (p.likedInterests[interest.name] || 0) + weight;
        }
      }
      const profileLF = ((profile as any).looking_for || []) as string[];
      for (const lf of profileLF) p.likedLookingFor[lf] = (p.likedLookingFor[lf] || 0) + weight;

      const profileRI = ((profile as any).relationship_intent || []) as string[];
      for (const ri of profileRI) p.likedIntents[ri] = (p.likedIntents[ri] || 0) + weight;

      if (lifestyle.zodiac) {
        p.likedZodiacs[lifestyle.zodiac] = (p.likedZodiacs[lifestyle.zodiac] || 0) + weight;
      }

      for (const key of [
        "drinking", "smoking", "workout", "pets", "cannabis",
        "diet", "sleeping", "social_battery", "politics", "religion",
        "faith_level", "love_language", "communication", "love_style",
      ]) {
        if (lifestyle[key]) {
          if (!p.likedLifestyle[key]) p.likedLifestyle[key] = {};
          p.likedLifestyle[key][lifestyle[key]] = (p.likedLifestyle[key][lifestyle[key]] || 0) + weight;
        }
      }

      const prompts = (lifestyle.prompts as { id: string }[]) || [];
      for (const pr of prompts) {
        if (pr.id) p.likedPromptIds[pr.id] = (p.likedPromptIds[pr.id] || 0) + weight;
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

  const scoreProfiles = useCallback(
    (
      profiles: DiscoveryProfile[],
      userProfile: {
        interests?: { id: string }[];
        date_of_birth?: string;
        location_lat?: number;
        location_lng?: number;
        looking_for?: string[];
        relationship_intent?: string[];
        lifestyle?: Record<string, any>;
      }
    ) => {
      const p = getPatterns();
      return profiles
        .map((profile) => ({
          ...profile,
          matchScore: calculateMatchScore(profile, userProfile, p),
        }))
        .sort((a, b) => b.matchScore - a.matchScore);
    },
    []
  );

  return { scoreProfiles, recordSwipe, patterns };
};
