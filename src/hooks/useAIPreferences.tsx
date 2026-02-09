import { useState, useCallback } from "react";

export type AIPreferenceLevel = "active" | "normal" | "off";

const AI_PREFERENCES_KEY = "ai_preferences_level";

export function useAIPreferences() {
  const [level, setLevelState] = useState<AIPreferenceLevel>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(AI_PREFERENCES_KEY);
      return (stored as AIPreferenceLevel) || "normal";
    }
    return "normal";
  });

  const setLevel = useCallback((newLevel: AIPreferenceLevel) => {
    setLevelState(newLevel);
    localStorage.setItem(AI_PREFERENCES_KEY, newLevel);
  }, []);

  return {
    level,
    setLevel,
    isAIEnabled: level !== "off",
    showSuggestions: level === "active",
  };
}
