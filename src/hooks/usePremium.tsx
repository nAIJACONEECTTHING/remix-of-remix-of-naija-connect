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

const goldFeatures: PremiumFeature[] = [
  "unlimited_likes",
  "see_who_likes",
  "super_likes",
  "boost",
  "rewind",
];

const platinumFeatures: PremiumFeature[] = [
  ...goldFeatures,
  "priority_messaging",
  "incognito_mode",
  "message_before_match",
  "weekly_boosts",
  "premium_badge",
  "unlimited_super_likes",
  "live_streaming",
  "ai_assistant",
];

export const usePremium = () => {
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const { toast } = useToast();

  const tier = profile?.subscription_tier || "free";
  const isGold = tier === "gold" || tier === "platinum";
  const isPlatinum = tier === "platinum";

  const hasFeature = (feature: PremiumFeature): boolean => {
    if (tier === "platinum") return platinumFeatures.includes(feature);
    if (tier === "gold") return goldFeatures.includes(feature);
    return false;
  };

  const requireFeature = (feature: PremiumFeature, featureName: string): boolean => {
    if (hasFeature(feature)) return true;

    toast({
      title: "Premium Feature",
      description: `${featureName} is a premium feature. Upgrade to unlock!`,
    });
    
    navigate("/premium");
    return false;
  };

  const checkFeatureOrPrompt = (feature: PremiumFeature): boolean => {
    return hasFeature(feature);
  };

  return {
    tier,
    isGold,
    isPlatinum,
    hasFeature,
    requireFeature,
    checkFeatureOrPrompt,
  };
};
