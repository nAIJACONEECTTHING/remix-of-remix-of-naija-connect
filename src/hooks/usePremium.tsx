import { useProfile } from "./useProfile";
import { useNavigate } from "react-router-dom";
import { useToast } from "./use-toast";

export type PremiumFeature =
  | "unlimited_likes"
  | "see_who_likes"
  | "super_likes"
  | "boost"
  | "rewind"
  | "priority_messaging"
  | "incognito_mode"
  | "message_before_match"
  | "weekly_boosts"
  | "premium_badge"
  | "unlimited_super_likes"
  | "live_streaming"
  | "ai_assistant";

/**
 * 🎁 FREE PREMIUM — generous mode
 * Most "Tinder Plus / Gold" features are unlocked for everyone.
 * Only badge / monetization-specific perks remain tier-gated.
 */
const FREE_FOR_EVERYONE: PremiumFeature[] = [
  "unlimited_likes",
  "see_who_likes",
  "super_likes",
  "boost",
  "rewind",
  "priority_messaging",
  "incognito_mode",
  "message_before_match",
  "unlimited_super_likes",
  "live_streaming",
  "ai_assistant",
];

const goldFeatures: PremiumFeature[] = [...FREE_FOR_EVERYONE];

const platinumFeatures: PremiumFeature[] = [
  ...FREE_FOR_EVERYONE,
  "weekly_boosts",
  "premium_badge",
];

export const usePremium = () => {
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const { toast } = useToast();

  const tier = profile?.subscription_tier || "free";
  const isGold = tier === "gold" || tier === "platinum";
  const isPlatinum = tier === "platinum";

  const hasFeature = (feature: PremiumFeature): boolean => {
    if (FREE_FOR_EVERYONE.includes(feature)) return true;
    if (tier === "platinum") return platinumFeatures.includes(feature);
    if (tier === "gold") return goldFeatures.includes(feature);
    return false;
  };

  const requireFeature = (feature: PremiumFeature, featureName: string): boolean => {
    if (hasFeature(feature)) return true;
    toast({
      title: "Premium Feature",
      description: `${featureName} is exclusive to Platinum. Upgrade to unlock!`,
    });
    navigate("/premium");
    return false;
  };

  const checkFeatureOrPrompt = (feature: PremiumFeature): boolean => hasFeature(feature);

  return {
    tier,
    isGold,
    isPlatinum,
    hasFeature,
    requireFeature,
    checkFeatureOrPrompt,
  };
};
