import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

const BOOST_COST_COINS = 100;
const BOOST_DURATION_HOURS = 1;

export const useProfileBoost = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if user has active boost
  const { data: activeBoost, isLoading: boostLoading } = useQuery({
    queryKey: ["profile-boost", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("profile_boosts")
        .select("*")
        .eq("user_id", user.id)
        .gt("expires_at", now)
        .order("expires_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Get user's credit balance
  const { data: credits } = useQuery({
    queryKey: ["credits", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("credits")
        .select("balance")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  // Activate boost
  const activateBoost = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      
      // Check credits
      const currentBalance = credits?.balance || 0;
      if (currentBalance < BOOST_COST_COINS) {
        throw new Error("Not enough coins");
      }

      // Spend credits
      const { data: spendResult, error: spendError } = await supabase.rpc("spend_credits", {
        _user_id: user.id,
        _amount: BOOST_COST_COINS,
        _description: "Profile Boost activation",
      });

      if (spendError || !spendResult) {
        throw new Error("Failed to spend coins");
      }

      // Create boost record
      const now = new Date();
      const expiresAt = new Date(now.getTime() + BOOST_DURATION_HOURS * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from("profile_boosts")
        .insert({
          user_id: user.id,
          started_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Update profile boost_active_until
      await supabase
        .from("profiles")
        .update({ profile_boost_active_until: expiresAt.toISOString() })
        .eq("user_id", user.id);

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-boost"] });
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      
      toast({
        title: "🚀 Boost Activated!",
        description: `Your profile is now boosted for ${BOOST_DURATION_HOURS} hour. You'll get 10x more views!`,
      });
    },
    onError: (error: Error) => {
      if (error.message === "Not enough coins") {
        toast({
          title: "Not Enough Coins",
          description: `You need ${BOOST_COST_COINS} coins to activate a boost.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to activate boost. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Calculate remaining boost time
  const getBoostTimeRemaining = () => {
    if (!activeBoost) return null;
    
    const expiresAt = new Date(activeBoost.expires_at);
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    
    if (diff <= 0) return null;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${remainingMinutes}m`;
  };

  return {
    activeBoost,
    isBoostActive: !!activeBoost,
    boostTimeRemaining: getBoostTimeRemaining(),
    canAffordBoost: (credits?.balance || 0) >= BOOST_COST_COINS,
    boostCost: BOOST_COST_COINS,
    activateBoost: activateBoost.mutate,
    isActivating: activateBoost.isPending,
    isLoading: boostLoading,
  };
};
