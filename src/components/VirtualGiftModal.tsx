import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Coins, Send, Heart, Star, Sparkles, Crown, Gem, Flame, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface VirtualGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  recipientName: string;
  recipientPhoto?: string;
}

const gifts = [
  { id: "rose", name: "Rose", emoji: "🌹", cost: 10, icon: Heart, color: "from-rose-500 to-pink-500" },
  { id: "star", name: "Star", emoji: "⭐", cost: 25, icon: Star, color: "from-amber-400 to-yellow-500" },
  { id: "heart", name: "Heart", emoji: "💖", cost: 50, icon: Heart, color: "from-pink-500 to-rose-500" },
  { id: "sparkle", name: "Sparkle", emoji: "✨", cost: 75, icon: Sparkles, color: "from-violet-500 to-purple-500" },
  { id: "crown", name: "Crown", emoji: "👑", cost: 100, icon: Crown, color: "from-amber-500 to-orange-500" },
  { id: "diamond", name: "Diamond", emoji: "💎", cost: 200, icon: Gem, color: "from-cyan-400 to-blue-500" },
  { id: "fire", name: "Fire", emoji: "🔥", cost: 150, icon: Flame, color: "from-orange-500 to-red-500" },
  { id: "kiss", name: "Kiss", emoji: "💋", cost: 100, icon: Heart, color: "from-red-500 to-rose-600" },
];

export const VirtualGiftModal = ({ 
  isOpen, 
  onClose, 
  recipientId, 
  recipientName,
  recipientPhoto 
}: VirtualGiftModalProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedGift, setSelectedGift] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  // Get user's credits
  const { data: credits } = useQuery({
    queryKey: ["credits", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from("credits")
        .select("balance")
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const sendGift = useMutation({
    mutationFn: async () => {
      if (!user?.id || !selectedGift) throw new Error("Missing data");
      
      const gift = gifts.find(g => g.id === selectedGift);
      if (!gift) throw new Error("Invalid gift");
      
      // Check balance
      if ((credits?.balance || 0) < gift.cost) {
        throw new Error("Not enough coins");
      }

      // Spend credits
      const { data: spendResult, error: spendError } = await supabase.rpc("spend_credits", {
        _user_id: user.id,
        _amount: gift.cost,
        _description: `Sent ${gift.name} gift to user`,
        _reference_id: recipientId,
      });

      if (spendError || !spendResult) {
        throw new Error("Failed to spend coins");
      }

      // Record the gift
      const { error: giftError } = await supabase
        .from("virtual_gifts")
        .insert({
          sender_id: user.id,
          receiver_id: recipientId,
          gift_type: selectedGift,
          message: message || null,
        });

      if (giftError) throw giftError;

      // Add credits to recipient (50% of gift value)
      await supabase.rpc("add_credits", {
        _user_id: recipientId,
        _amount: Math.floor(gift.cost * 0.5),
        _type: "gift_received",
        _description: `Received ${gift.name} gift`,
        _reference_id: user.id,
      });

      return gift;
    },
    onSuccess: (gift) => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      toast({
        title: `${gift?.emoji} Gift Sent!`,
        description: `You sent a ${gift?.name} to ${recipientName}`,
      });
      onClose();
      setSelectedGift(null);
      setMessage("");
    },
    onError: (error: Error) => {
      if (error.message === "Not enough coins") {
        toast({
          title: "Not Enough Coins",
          description: "Top up your coins to send this gift.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send gift. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const selectedGiftData = gifts.find(g => g.id === selectedGift);
  const canAfford = selectedGiftData ? (credits?.balance || 0) >= selectedGiftData.cost : false;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="w-full max-w-lg bg-background rounded-t-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {recipientPhoto && (
                  <img 
                    src={recipientPhoto} 
                    alt={recipientName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-bold text-foreground">Send Gift to {recipientName}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Coins className="h-3 w-3 text-amber-500" />
                    {credits?.balance?.toLocaleString() || 0} coins available
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Gifts Grid */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {gifts.map((gift) => {
                const affordable = (credits?.balance || 0) >= gift.cost;
                return (
                  <motion.button
                    key={gift.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedGift(gift.id)}
                    className={`relative p-3 rounded-2xl transition-all ${
                      selectedGift === gift.id
                        ? "ring-2 ring-primary bg-primary/10"
                        : affordable
                        ? "bg-muted/50 hover:bg-muted"
                        : "bg-muted/30 opacity-50"
                    }`}
                  >
                    <div className="text-3xl mb-1">{gift.emoji}</div>
                    <p className="text-xs font-medium text-foreground">{gift.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-0.5">
                      <Coins className="h-3 w-3 text-amber-500" />
                      {gift.cost}
                    </p>
                    
                    {selectedGift === gift.id && (
                      <motion.div
                        layoutId="gift-check"
                        className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center"
                      >
                        <Star className="h-3 w-3 text-white" fill="white" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Message Input */}
            <Textarea
              placeholder="Add a message (optional)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mb-4 resize-none"
              rows={2}
            />

            {/* Send Button */}
            <Button
              size="lg"
              className="w-full h-14"
              disabled={!selectedGift || !canAfford || sendGift.isPending}
              onClick={() => sendGift.mutate()}
            >
              {sendGift.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : selectedGiftData ? (
                <>
                  <Send className="h-5 w-5 mr-2" />
                  Send {selectedGiftData.emoji} for {selectedGiftData.cost} coins
                </>
              ) : (
                "Select a Gift"
              )}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
