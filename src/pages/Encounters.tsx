import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Star, Zap, RotateCcw, Loader2, SlidersHorizontal, Send, ChevronUp, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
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
      <div className="flex-1 relative px-2">
        <div className="relative w-full mx-auto" style={{ height: "calc(100dvh - 200px)", maxHeight: "700px" }}>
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
                    className="absolute inset-2 rounded-2xl bg-card overflow-hidden"
                    style={{ 
                      zIndex: 3 - index,
                      transform: `scale(${1 - (index + 1) * 0.03}) translateY(${(index + 1) * 6}px)`,
                      opacity: 1 - (index + 1) * 0.15
                    }}
                  >
                    <img
                      src={profile.photos?.[0]?.photo_url || "/placeholder.svg"}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ))}

                {/* Main swipeable card */}
                <SwipeCard
                  profile={currentProfile}
                  onSwipe={handleSwipe}
                  photoCount={photoCount}
                  currentPhotoIndex={currentPhotoIndex}
                  onPhotoChange={setCurrentPhotoIndex}
                  calculateAge={calculateAge}
                />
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
            className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center disabled:opacity-40 shadow-md"
          >
            <RotateCcw className="h-5 w-5 text-gold" />
          </motion.button>

          {/* Dislike */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center disabled:opacity-40 shadow-md"
          >
            <X className="h-8 w-8 text-destructive" />
          </motion.button>

          {/* Super Like */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center disabled:opacity-40 shadow-md"
          >
            <Star className="h-5 w-5 text-tertiary fill-tertiary" />
          </motion.button>

          {/* Like */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center disabled:opacity-40 shadow-md"
          >
            <Heart className="h-8 w-8 text-success fill-success" />
          </motion.button>

          {/* Send Message */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleAction("message")}
            disabled={remainingProfiles.length === 0}
            className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center disabled:opacity-40 shadow-md"
          >
            <Send className="h-5 w-5 text-tertiary" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

// Swipe Card Component with gesture handling
interface SwipeCardProps {
  profile: DiscoveryProfile;
  onSwipe: (direction: "left" | "right" | "up") => void;
  photoCount: number;
  currentPhotoIndex: number;
  onPhotoChange: (index: number) => void;
  calculateAge: (dob: string) => number;
}

function SwipeCard({ profile, onSwipe, photoCount, currentPhotoIndex, onPhotoChange, calculateAge }: SwipeCardProps) {
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 100;
    
    if (info.offset.x > threshold) {
      onSwipe("right");
    } else if (info.offset.x < -threshold) {
      onSwipe("left");
    } else if (info.offset.y < -threshold) {
      onSwipe("up");
    }
    setDragPosition({ x: 0, y: 0 });
  };

  const handleTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    if (x < width / 2 && currentPhotoIndex > 0) {
      onPhotoChange(currentPhotoIndex - 1);
    } else if (x > width / 2 && currentPhotoIndex < photoCount - 1) {
      onPhotoChange(currentPhotoIndex + 1);
    }
  };

  const likeOpacity = Math.min(Math.max(dragPosition.x / 100, 0), 1);
  const nopeOpacity = Math.min(Math.max(-dragPosition.x / 100, 0), 1);
  const superlikeOpacity = Math.min(Math.max(-dragPosition.y / 100, 0), 1);

  const currentPhoto = profile.photos?.[currentPhotoIndex] || profile.photos?.[0];
  const photoUrl = currentPhoto?.photo_url || "/placeholder.svg";

  return (
    <motion.div
      className="absolute inset-2 rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing shadow-xl"
      style={{ zIndex: 10 }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDrag={(e, info) => setDragPosition({ x: info.offset.x, y: info.offset.y })}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.01 }}
      animate={{ 
        x: 0, 
        y: 0,
        rotate: dragPosition.x * 0.1
      }}
      onClick={handleTap}
    >
      {/* Photo */}
      <img
        src={photoUrl}
        alt={profile.display_name}
        className="w-full h-full object-cover"
        draggable={false}
      />

      {/* Photo indicators */}
      {photoCount > 1 && (
        <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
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

      {/* Swipe Indicators */}
      <motion.div
        className="absolute top-20 right-8 px-4 py-2 rounded-lg border-4 border-success bg-success/20 rotate-12"
        style={{ opacity: likeOpacity }}
      >
        <span className="text-2xl font-bold text-success uppercase">Like</span>
      </motion.div>

      <motion.div
        className="absolute top-20 left-8 px-4 py-2 rounded-lg border-4 border-destructive bg-destructive/20 -rotate-12"
        style={{ opacity: nopeOpacity }}
      >
        <span className="text-2xl font-bold text-destructive uppercase">Nope</span>
      </motion.div>

      <motion.div
        className="absolute top-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg border-4 border-tertiary bg-tertiary/20"
        style={{ opacity: superlikeOpacity }}
      >
        <span className="text-2xl font-bold text-tertiary uppercase">Super Like</span>
      </motion.div>

      {/* Profile Info Overlay - Tinder Style */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-20 pointer-events-none bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        {/* Recently Active Badge */}
        <div className="mb-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-success/20 text-success text-xs font-semibold border border-success/30">
            Recently active
          </span>
        </div>

        {/* Name, Age, Verified */}
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-white text-3xl font-bold">
            {profile.display_name}
          </h2>
          <span className="text-white text-2xl font-light">
            {calculateAge(profile.date_of_birth)}
          </span>
          {profile.is_verified && (
            <CheckCircle2 className="h-6 w-6 text-tertiary fill-tertiary/20" />
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-white/90 text-sm mb-3 line-clamp-2">
            {profile.bio}
          </p>
        )}

        {/* Basics & lifestyle expandable */}
        <button className="flex items-center gap-2 text-white/70 text-sm mb-3 pointer-events-auto">
          <span>Basics & lifestyle</span>
          <ChevronUp className="h-4 w-4" />
        </button>

        {/* Interest Tags */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.interests.slice(0, 4).map((interest) => (
              <span 
                key={interest.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm"
              >
                {interest.icon && <span>{interest.icon}</span>}
                {interest.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default Encounters;