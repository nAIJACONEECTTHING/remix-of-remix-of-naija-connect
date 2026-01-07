import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Star, Zap, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileCard } from "@/components/ProfileCard";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";

const Encounters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profiles, isLoading, refetch } = useDiscoveryProfiles();
  const { data: myProfile } = useProfile();
  const swipeMutation = useSwipe();
  
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [lastSwipedId, setLastSwipedId] = useState<string | null>(null);

  const remainingProfiles = useMemo(() => {
    return (profiles || []).filter((p) => !swipedIds.includes(p.user_id));
  }, [profiles, swipedIds]);

  const handleSwipe = async (direction: "left" | "right" | "up") => {
    const profile = remainingProfiles[0];
    if (!profile) return;

    setSwipedIds((prev) => [...prev, profile.user_id]);
    setLastSwipedId(profile.user_id);

    const action = direction === "right" ? "like" : direction === "up" ? "super_like" : "pass";

    try {
      const result = await swipeMutation.mutateAsync({
        targetUserId: profile.user_id,
        action,
      });

      if (result.isMatch) {
        toast({
          title: "It's a Match! 🎉",
          description: `You and ${profile.display_name} liked each other!`,
        });
      } else if (direction === "right") {
        toast({
          title: "Liked! 💚",
          description: `You liked ${profile.display_name}`,
        });
      } else if (direction === "up") {
        toast({
          title: "Super Like! ⭐",
          description: `${profile.display_name} will see you liked them first!`,
        });
      }
    } catch (error: any) {
      setSwipedIds((prev) => prev.filter(id => id !== profile.user_id));
      toast({
        title: "Swipe failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleAction = async (action: "undo" | "dislike" | "superlike" | "like" | "boost") => {
    if (action === "undo" && lastSwipedId) {
      setSwipedIds((prev) => prev.filter(id => id !== lastSwipedId));
      setLastSwipedId(null);
      toast({
        title: "Undo successful",
        description: "Profile restored",
      });
      return;
    }

    if (remainingProfiles.length === 0) return;

    switch (action) {
      case "dislike":
        await handleSwipe("left");
        break;
      case "like":
        await handleSwipe("right");
        break;
      case "superlike":
        await handleSwipe("up");
        break;
      case "boost":
        toast({
          title: "Boost activated! ⚡",
          description: "Your profile is now more visible for 30 minutes.",
        });
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="page-container items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading encounters...</p>
      </div>
    );
  }

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="flex items-center justify-center px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[hsl(45,100%,55%)] to-[hsl(35,100%,60%)] flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h1 className="font-display text-xl font-bold text-foreground">
            Encounters
          </h1>
        </div>
      </header>

      {/* Card Stack */}
      <div className="flex-1 relative px-4">
        <div className="relative h-[calc(100vh-280px)] max-h-[580px] w-full max-w-md mx-auto">
          <AnimatePresence>
            {remainingProfiles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <div className="empty-state-icon">
                  <Heart className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-2">
                  {profiles?.length === 0 ? "No profiles yet" : "That's everyone!"}
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs mb-4">
                  {profiles?.length === 0 
                    ? "Be the first to join and start matching!"
                    : "Check back later or expand your preferences."
                  }
                </p>
                <Button variant="outline" onClick={() => refetch()}>
                  Refresh
                </Button>
              </motion.div>
            ) : (
              remainingProfiles.slice(0, 3).map((profile, index) => (
                <ProfileCard
                  key={profile.user_id}
                  profile={profile}
                  onSwipe={handleSwipe}
                  isTop={index === 0}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 py-6">
        <div className="action-buttons max-w-sm mx-auto">
          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-full border-2"
            onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending}
          >
            <RotateCcw className="h-5 w-5 text-[hsl(45,100%,50%)]" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="w-16 h-16 rounded-full border-2 border-destructive/30"
            onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
          >
            <X className="h-8 w-8 text-destructive" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-full border-2 border-tertiary/30"
            onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
          >
            <Star className="h-5 w-5 text-tertiary fill-tertiary" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="w-16 h-16 rounded-full border-2 border-success/30"
            onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
          >
            <Heart className="h-8 w-8 text-success fill-success" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-full border-2 border-secondary/30"
            onClick={() => handleAction("boost")}
          >
            <Zap className="h-5 w-5 text-secondary fill-secondary" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Encounters;
