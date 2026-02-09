import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  description: string | null;
  reference_id: string | null;
  created_at: string;
}

export const useCredits = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current balance
  const { data: creditData, isLoading } = useQuery({
    queryKey: ["credits", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      // First try to get existing record
      const { data: existing, error: fetchError } = await supabase
        .from("credits")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (fetchError) throw fetchError;
      
      // If no record exists, create one with initial balance
      if (!existing) {
        const { data: newRecord, error: insertError } = await supabase
          .from("credits")
          .insert({ user_id: user.id, balance: 100 }) // Give new users 100 free coins
          .select()
          .single();
        
        if (insertError) throw insertError;
        return newRecord;
      }
      
      return existing;
    },
    enabled: !!user?.id,
  });

  // Get recent transactions
  const { data: transactions } = useQuery({
    queryKey: ["credit-transactions", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("credit_transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data as CreditTransaction[];
    },
    enabled: !!user?.id,
  });

  // Add credits mutation
  const addCredits = useMutation({
    mutationFn: async ({ 
      amount, 
      type, 
      description, 
      referenceId 
    }: { 
      amount: number; 
      type: string; 
      description?: string;
      referenceId?: string;
    }) => {
      if (!user?.id) throw new Error("Not authenticated");
      
      const { data, error } = await supabase.rpc("add_credits", {
        _user_id: user.id,
        _amount: amount,
        _type: type,
        _description: description || `Added ${amount} coins`,
        _reference_id: referenceId,
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      queryClient.invalidateQueries({ queryKey: ["credit-transactions"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add credits",
        variant: "destructive",
      });
    },
  });

  // Spend credits mutation
  const spendCredits = useMutation({
    mutationFn: async ({ 
      amount, 
      description, 
      referenceId 
    }: { 
      amount: number; 
      description: string;
      referenceId?: string;
    }) => {
      if (!user?.id) throw new Error("Not authenticated");
      
      const { data, error } = await supabase.rpc("spend_credits", {
        _user_id: user.id,
        _amount: amount,
        _description: description,
        _reference_id: referenceId,
      });
      
      if (error) throw error;
      if (!data) throw new Error("Not enough coins");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      queryClient.invalidateQueries({ queryKey: ["credit-transactions"] });
    },
    onError: (error: Error) => {
      if (error.message === "Not enough coins") {
        toast({
          title: "Not Enough Coins",
          description: "Please top up your coins to continue.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to spend credits",
          variant: "destructive",
        });
      }
    },
  });

  return {
    balance: creditData?.balance || 0,
    lifetimeEarned: creditData?.lifetime_earned || 0,
    transactions: transactions || [],
    isLoading,
    addCredits: addCredits.mutate,
    spendCredits: spendCredits.mutate,
    isAdding: addCredits.isPending,
    isSpending: spendCredits.isPending,
  };
};
