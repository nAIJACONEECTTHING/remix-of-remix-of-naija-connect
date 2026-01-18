import { useState, useCallback, useEffect } from "react";
import { 
  DemoProfile, 
  getShuffledDemoProfiles, 
  DemoConversation,
  generateDemoConversations 
} from "@/data/demoProfiles";

interface UseDemoModeReturn {
  profiles: DemoProfile[];
  conversations: DemoConversation[];
  currentProfile: DemoProfile | null;
  swipe: (direction: "left" | "right" | "up") => { isMatch: boolean };
  undo: () => void;
  refreshProfiles: () => void;
  swipedCount: number;
  matchCount: number;
  lastSwipedProfile: DemoProfile | null;
  canUndo: boolean;
}

// Store swiped profiles in session storage so they persist during session
const SWIPED_KEY = "demo_swiped_ids";
const MATCH_KEY = "demo_match_count";

export const useDemoMode = (): UseDemoModeReturn => {
  const [allProfiles] = useState<DemoProfile[]>(() => getShuffledDemoProfiles());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipedCount, setSwipedCount] = useState(0);
  const [matchCount, setMatchCount] = useState(() => {
    const stored = sessionStorage.getItem(MATCH_KEY);
    return stored ? parseInt(stored, 10) : 0;
  });
  const [lastSwipedProfile, setLastSwipedProfile] = useState<DemoProfile | null>(null);
  const [conversations] = useState<DemoConversation[]>(() => generateDemoConversations(8));

  // Cycle through profiles endlessly
  const currentProfile = allProfiles[currentIndex % allProfiles.length] || null;

  const swipe = useCallback((direction: "left" | "right" | "up"): { isMatch: boolean } => {
    const profile = allProfiles[currentIndex % allProfiles.length];
    setLastSwipedProfile(profile);
    setSwipedCount(prev => prev + 1);
    setCurrentIndex(prev => prev + 1);

    // 30% chance of match on like/superlike
    const isMatch = (direction === "right" || direction === "up") && Math.random() < 0.3;
    
    if (isMatch) {
      setMatchCount(prev => {
        const newCount = prev + 1;
        sessionStorage.setItem(MATCH_KEY, newCount.toString());
        return newCount;
      });
    }

    return { isMatch };
  }, [currentIndex, allProfiles]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setSwipedCount(prev => Math.max(0, prev - 1));
      setLastSwipedProfile(null);
    }
  }, [currentIndex]);

  const refreshProfiles = useCallback(() => {
    // Don't reset index, just continue cycling - this creates the "endless" effect
    setLastSwipedProfile(null);
  }, []);

  // Get remaining profiles (cycles endlessly)
  const getRemainingProfiles = useCallback((): DemoProfile[] => {
    const result: DemoProfile[] = [];
    for (let i = 0; i < Math.min(5, allProfiles.length); i++) {
      result.push(allProfiles[(currentIndex + i) % allProfiles.length]);
    }
    return result;
  }, [allProfiles, currentIndex]);

  return {
    profiles: getRemainingProfiles(),
    conversations,
    currentProfile,
    swipe,
    undo,
    refreshProfiles,
    swipedCount,
    matchCount,
    lastSwipedProfile,
    canUndo: currentIndex > 0 && lastSwipedProfile !== null,
  };
};

// Hook to check if we should use demo mode (no real profiles available)
export const useShouldUseDemoMode = (realProfilesCount: number, isLoading: boolean): boolean => {
  // Use demo mode if there are no real profiles and we're done loading
  return !isLoading && realProfilesCount === 0;
};
