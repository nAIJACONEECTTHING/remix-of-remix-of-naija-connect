import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Referral {
  id: string;
  referrer_id: string;
  referred_user_id: string | null;
  referral_code: string;
  coins_earned: number;
  status: string;
  completed_at: string | null;
  created_at: string;
}

function generateCode(userId: string): string {
  const short = userId.replace(/-/g, "").slice(0, 6).toUpperCase();
  return `FLM-${short}`;
}

const MILESTONES = [
  { count: 5, bonus: 10 },
  { count: 10, bonus: 25 },
  { count: 50, bonus: 150 },
  { count: 100, bonus: 500 },
];

export const useReferralCode = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["referral-code", user?.id],
    queryFn: async () => {
      if (!user) return null;

      // Check if user already has a referral code entry (as referrer with no referred user = their own code)
      const { data: existing } = await supabase
        .from("referrals" as any)
        .select("referral_code")
        .eq("referrer_id", user.id)
        .limit(1);

      if (existing && existing.length > 0) {
        return (existing[0] as any).referral_code as string;
      }

      // Generate and insert a placeholder row to claim the code
      const code = generateCode(user.id);
      
      // Just return the code - we don't need a placeholder row
      return code;
    },
    enabled: !!user,
  });
};

export const useReferralStats = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["referral-stats", user?.id],
    queryFn: async () => {
      if (!user) return { total: 0, completed: 0, pending: 0, totalEarned: 0, nextMilestone: MILESTONES[0] };

      const { data, error } = await supabase
        .from("referrals" as any)
        .select("*")
        .eq("referrer_id", user.id);

      if (error) throw error;

      const referrals = (data || []) as any[];
      const completed = referrals.filter((r) => r.status === "completed");
      const pending = referrals.filter((r) => r.status === "pending");
      const totalEarned = completed.reduce((sum: number, r: any) => sum + Number(r.coins_earned), 0);

      const nextMilestone = MILESTONES.find((m) => m.count > completed.length) || null;

      return {
        total: referrals.length,
        completed: completed.length,
        pending: pending.length,
        totalEarned,
        nextMilestone,
        referrals,
      };
    },
    enabled: !!user,
  });
};

export const useCompleteReferral = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ referralCode, referredUserId }: { referralCode: string; referredUserId: string }) => {
      // Find the referrer by looking up existing referrals with that code, or generate from user ID
      // First try to find any referral with this code
      const { data: existingRef } = await supabase
        .from("referrals" as any)
        .select("referrer_id")
        .eq("referral_code", referralCode)
        .limit(1);

      let referrerId: string;

      if (existingRef && existingRef.length > 0) {
        referrerId = (existingRef[0] as any).referrer_id;
      } else {
        // The code format is FLM-XXXXXX where XXXXXX is first 6 chars of user_id without dashes
        // We need to find the user - query all profiles and match
        const codePrefix = referralCode.replace("FLM-", "");
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id")
          .limit(500);

        const match = (profiles || []).find((p: any) => 
          p.user_id.replace(/-/g, "").slice(0, 6).toUpperCase() === codePrefix
        );

        if (!match) throw new Error("Invalid referral code");
        referrerId = match.user_id;
      }

      if (referrerId === referredUserId) throw new Error("Cannot refer yourself");

      // Create the referral record
      const { error } = await supabase.from("referrals" as any).insert({
        referrer_id: referrerId,
        referred_user_id: referredUserId,
        referral_code: referralCode,
        status: "completed",
        coins_earned: 5,
        completed_at: new Date().toISOString(),
      } as any);

      if (error) throw error;

      // Credit the referrer with 5 coins
      await supabase.rpc("add_credits", {
        _user_id: referrerId,
        _amount: 5,
        _type: "earned",
        _description: "Referral bonus - new user joined",
      });

      return { referrerId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-stats"] });
      queryClient.invalidateQueries({ queryKey: ["credits"] });
    },
    onError: (err: any) => {
      toast({
        title: "Referral Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });
};
