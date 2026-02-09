import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, Loader2, Send, Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePremium } from "@/hooks/usePremium";

interface SuperLikeModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  recipientName: string;
  recipientPhoto?: string;
  onSuccess?: () => void;
}

export const SuperLikeModal = ({
  isOpen,
  onClose,
  recipientId,
  recipientName,
  recipientPhoto,
  onSuccess,
}: SuperLikeModalProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { hasFeature } = usePremium();
  const [message, setMessage] = useState("");

  const hasUnlimitedSuperLikes = hasFeature("unlimited_super_likes");

  const sendSuperLike = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");

      // Check daily super likes if not unlimited
      if (!hasUnlimitedSuperLikes) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("daily_super_likes_remaining")
          .eq("user_id", user.id)
          .single();

        if ((profile?.daily_super_likes_remaining || 0) <= 0) {
          throw new Error("No super likes remaining");
        }

        // Decrement super likes
        await supabase
          .from("profiles")
          .update({ 
            daily_super_likes_remaining: (profile?.daily_super_likes_remaining || 1) - 1 
          })
          .eq("user_id", user.id);
      }

      // Record the super like swipe
      const { error: swipeError } = await supabase
        .from("swipes")
        .insert({
          swiper_id: user.id,
          swiped_id: recipientId,
          action: "super_like",
        });

      if (swipeError) throw swipeError;

      // Check for mutual like (match)
      const { data: mutualLike } = await supabase
        .from("swipes")
        .select("id")
        .eq("swiper_id", recipientId)
        .eq("swiped_id", user.id)
        .in("action", ["like", "super_like"])
        .maybeSingle();

      if (mutualLike) {
        // Create match
        await supabase
          .from("matches")
          .insert({
            user_a_id: user.id < recipientId ? user.id : recipientId,
            user_b_id: user.id < recipientId ? recipientId : user.id,
          });
        
        return { isMatch: true };
      }

      return { isMatch: false };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["discovery-profiles"] });
      
      if (data?.isMatch) {
        toast({
          title: "💖 It's a Match!",
          description: `You and ${recipientName} liked each other!`,
        });
      } else {
        toast({
          title: "⭐ Super Like Sent!",
          description: `${recipientName} will see that you Super Liked them`,
        });
      }
      
      onSuccess?.();
      onClose();
      setMessage("");
    },
    onError: (error: Error) => {
      if (error.message === "No super likes remaining") {
        toast({
          title: "No Super Likes Left",
          description: "Upgrade to Premium for unlimited Super Likes!",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send Super Like. Try again.",
          variant: "destructive",
        });
      }
    },
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-sm bg-background rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>

            {/* Recipient Info */}
            <div className="flex flex-col items-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="relative mb-4"
              >
                {recipientPhoto && (
                  <img
                    src={recipientPhoto}
                    alt={recipientName}
                    className="w-24 h-24 rounded-full object-cover ring-4 ring-amber-500"
                  />
                )}
                <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Star className="h-5 w-5 text-white" fill="white" />
                </div>
              </motion.div>
              
              <h2 className="text-xl font-bold text-foreground">
                Super Like {recipientName}?
              </h2>
              <p className="text-muted-foreground text-center text-sm mt-1">
                They'll know you're especially interested!
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-2 mb-6">
              {[
                { icon: Star, text: "Your profile gets highlighted" },
                { icon: Heart, text: "3x more likely to match" },
                { icon: Sparkles, text: "Stands out from regular likes" },
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-amber-500/10">
                  <benefit.icon className="h-4 w-4 text-amber-500" />
                  <span className="text-sm text-foreground">{benefit.text}</span>
                </div>
              ))}
            </div>

            {/* Optional Message */}
            <Textarea
              placeholder="Add a message (optional)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mb-4 resize-none"
              rows={2}
            />

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                onClick={() => sendSuperLike.mutate()}
                disabled={sendSuperLike.isPending}
              >
                {sendSuperLike.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Star className="h-5 w-5 mr-2" fill="white" />
                    Send
                  </>
                )}
              </Button>
            </div>

            {!hasUnlimitedSuperLikes && (
              <p className="text-center text-xs text-muted-foreground mt-3">
                Limited Super Likes • Get unlimited with Premium
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
