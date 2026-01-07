import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Star, Zap, RotateCcw, Loader2, SlidersHorizontal, Send, ChevronUp, Wine, Cat, Sparkles } from "lucide-react";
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
  const [activeMode, setActiveMode] = useState<"forYou" | "doubleDate">("forYou");
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const remainingProfiles = useMemo(() => {
    return (profiles || []).filter((p) => !swipedIds.includes(p.user_id));
  }, [profiles, swipedIds]);

  const currentProfile = remainingProfiles[0];
  const photoCount = currentProfile?.photos?.length || 1;

  const handleSwipe = async (direction: "left" | "right" | "up") => {
    const profile = remainingProfiles[0];
    if (!profile) return;

    setSwipedIds((prev) => [...prev, profile.user_id]);
    setLastSwipedId(profile.user_id);
    setCurrentPhotoIndex(0);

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

  const handleAction = async (action: "undo" | "dislike" | "superlike" | "like" | "boost" | "message") => {
    if (action === "undo" && lastSwipedId) {
      setSwipedIds((prev) => prev.filter(id => id !== lastSwipedId));
      setLastSwipedId(null);
      toast({
        title: "Undo successful",
        description: "Profile restored",
      });
      return;
    }

    if (action === "message") {
      toast({
        title: "Send a message",
        description: "Upgrade to Platinum to message before matching",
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

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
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
      {/* Header - Tinder Style */}
      <header className="flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/discovery-settings")}>
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
        </Button>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1 bg-muted rounded-full p-1">
          <button
            onClick={() => setActiveMode("forYou")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeMode === "forYou" 
                ? "bg-card text-foreground shadow-sm" 
                : "text-muted-foreground"
            }`}
          >
            For you
          </button>
          <button
            onClick={() => setActiveMode("doubleDate")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeMode === "doubleDate" 
                ? "bg-card text-foreground shadow-sm" 
                : "text-muted-foreground"
            }`}
          >
            Double Date
          </button>
        </div>

        <Button variant="ghost" size="icon" onClick={() => handleAction("boost")}>
          <Zap className="h-5 w-5 text-secondary" />
        </Button>
      </header>

      {/* Card Stack */}
      <div className="flex-1 relative px-4">
        <div className="relative h-[calc(100vh-260px)] max-h-[600px] w-full max-w-md mx-auto">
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
              <>
                {/* Background cards */}
                {remainingProfiles.slice(1, 3).map((profile, index) => (
                  <motion.div
                    key={profile.user_id}
                    className="absolute inset-0 rounded-3xl bg-card overflow-hidden"
                    style={{ 
                      zIndex: 3 - index,
                      transform: `scale(${1 - (index + 1) * 0.05}) translateY(${(index + 1) * 8}px)`,
                      opacity: 1 - (index + 1) * 0.2
                    }}
                  >
                    <img
                      src={profile.photos?.[0]?.photo_url || "/placeholder.svg"}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ))}

                {/* Main card */}
                <div className="absolute inset-0 z-10">
                  <ProfileCard
                    profile={currentProfile}
                    onSwipe={handleSwipe}
                    isTop={true}
                  />
                  
                  {/* Photo indicators */}
                  {photoCount > 1 && (
                    <div className="absolute top-4 left-4 right-4 flex gap-1 z-20">
                      {Array.from({ length: photoCount }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            i === currentPhotoIndex ? "bg-white" : "bg-white/40"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Custom card content overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 z-20 pointer-events-none">
                    {/* Name and Age */}
                    <div className="mb-3">
                      <h2 className="text-white text-3xl font-bold uppercase tracking-wide">
                        {currentProfile?.display_name}
                      </h2>
                      <span className="text-white/90 text-2xl font-light ml-2">
                        {currentProfile ? calculateAge(currentProfile.date_of_birth) : ""}
                      </span>
                    </div>

                    {/* Basics & Lifestyle Section */}
                    <div className="mb-3">
                      <button className="flex items-center gap-2 text-white/70 text-sm pointer-events-auto">
                        <span>Basics & lifestyle</span>
                        <ChevronUp className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Interest Tags - Tinder Style */}
                    <div className="flex flex-wrap gap-2">
                      {currentProfile?.interests?.slice(0, 4).map((interest) => (
                        <span 
                          key={interest.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm"
                        >
                          {interest.icon && <span>{interest.icon}</span>}
                          {interest.name}
                        </span>
                      ))}
                      {!currentProfile?.interests?.length && (
                        <>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm">
                            <Wine className="h-4 w-4" />
                            Sometimes
                          </span>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm">
                            <Cat className="h-4 w-4" />
                            Cat lover
                          </span>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm">
                            <Sparkles className="h-4 w-4" />
                            Spontaneous
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Action Buttons - Tinder 5-Button Style */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-center gap-3 max-w-sm mx-auto">
          {/* Undo */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending}
            className="w-12 h-12 rounded-full border-2 border-gold/50 flex items-center justify-center disabled:opacity-40"
          >
            <RotateCcw className="h-5 w-5 text-gold" />
          </motion.button>

          {/* Dislike */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="w-16 h-16 rounded-full border-2 border-destructive/50 flex items-center justify-center disabled:opacity-40"
          >
            <X className="h-8 w-8 text-destructive" />
          </motion.button>

          {/* Super Like */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="w-12 h-12 rounded-full border-2 border-tertiary/50 flex items-center justify-center disabled:opacity-40"
          >
            <Star className="h-5 w-5 text-tertiary fill-tertiary" />
          </motion.button>

          {/* Like */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="w-16 h-16 rounded-full border-2 border-success/50 flex items-center justify-center disabled:opacity-40"
          >
            <Heart className="h-8 w-8 text-success fill-success" />
          </motion.button>

          {/* Send Message */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("message")}
            disabled={remainingProfiles.length === 0}
            className="w-12 h-12 rounded-full border-2 border-tertiary/50 flex items-center justify-center disabled:opacity-40"
          >
            <Send className="h-5 w-5 text-tertiary" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Encounters;