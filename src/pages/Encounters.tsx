import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, Star, Zap, RotateCcw, Loader2, SlidersHorizontal, Send, BadgeCheck, Flame, ChevronLeft, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";
import { MatchModal } from "@/components/MatchModal";
import { useAuth } from "@/hooks/useAuth";
import { useDemoMode } from "@/hooks/useDemoMode";
import { DemoProfile } from "@/data/demoProfiles";
import { ExpandedSwipeProfile } from "@/components/ExpandedSwipeProfile";

const SWIPE_THRESHOLD = 100;

// Type that works for both real and demo profiles
type SwipeProfile = DiscoveryProfile | DemoProfile;

const Encounters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: realProfiles, isLoading, refetch } = useDiscoveryProfiles();
  const { data: myProfile } = useProfile();
  const { user } = useAuth();
  const swipeMutation = useSwipe();
  
  // Demo mode hook
  const demoMode = useDemoMode();
  
  // Determine if we should use demo mode (no real profiles OR not logged in)
  const useDemo = !user || (!isLoading && (realProfiles?.length || 0) === 0);
  
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [lastSwipedId, setLastSwipedId] = useState<string | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  
  // Match modal state
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<SwipeProfile | null>(null);
  
  // Expanded profile state for scroll-down
  const [showExpandedProfile, setShowExpandedProfile] = useState(false);

  // Use demo profiles or real profiles
  const remainingProfiles = useMemo(() => {
    if (useDemo) {
      return demoMode.profiles;
    }
    return (realProfiles || []).filter((p) => !swipedIds.includes(p.user_id));
  }, [useDemo, demoMode.profiles, realProfiles, swipedIds]);

  const currentProfile = remainingProfiles[0];

  const handleSwipe = useCallback(async (direction: "left" | "right" | "up") => {
    const profile = remainingProfiles[0];
    if (!profile) return;

    setCurrentPhotoIndex(0);

    if (useDemo) {
      // Demo mode - use local state
      const result = demoMode.swipe(direction);
      
      if (result.isMatch) {
        setMatchedProfile(profile);
        setShowMatchModal(true);
      }
      return;
    }

    // Real mode - use database
    setSwipedIds((prev) => [...prev, profile.user_id]);
    setLastSwipedId(profile.user_id);

    const action = direction === "right" ? "like" : direction === "up" ? "super_like" : "pass";

    try {
      const result = await swipeMutation.mutateAsync({
        targetUserId: profile.user_id,
        action,
      });

      if (result.isMatch) {
        setMatchedProfile(profile);
        setShowMatchModal(true);
      }
    } catch (error: any) {
      setSwipedIds((prev) => prev.filter(id => id !== profile.user_id));
      toast({
        title: "Swipe failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    }
  }, [remainingProfiles, useDemo, demoMode, swipeMutation, toast]);

  const handleAction = useCallback(async (action: "undo" | "dislike" | "superlike" | "like" | "boost" | "message") => {
    if (action === "undo") {
      if (useDemo && demoMode.canUndo) {
        demoMode.undo();
        return;
      }
      if (lastSwipedId) {
        setSwipedIds((prev) => prev.filter(id => id !== lastSwipedId));
        setLastSwipedId(null);
        return;
      }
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
  }, [useDemo, demoMode, lastSwipedId, remainingProfiles.length, handleSwipe, toast]);

  const calculateAge = useCallback((dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, []);

  if (isLoading && !useDemo) {
    return (
      <div className="page-container items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Finding people near you...</p>
      </div>
    );
  }

  const myPhotoUrl = "/placeholder.svg";
  const canUndo = useDemo ? demoMode.canUndo : !!lastSwipedId;

  return (
    <div className="page-container bg-background">
      {/* Match Modal */}
      <MatchModal
        isOpen={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        onSendMessage={() => {
          setShowMatchModal(false);
          navigate("/messages");
        }}
        onKeepSwiping={() => setShowMatchModal(false)}
        currentUserPhoto={myPhotoUrl}
        matchedUserPhoto={matchedProfile?.photos?.[0]?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"}
      />

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 relative z-20">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate("/discover")}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        {/* Logo / Title */}
        <div className="flex items-center gap-2">
          <div 
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, hsl(12 100% 60%) 0%, hsl(340 90% 55%) 100%)" }}
          >
            <Flame className="h-5 w-5 text-white" />
          </div>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate("/discovery-settings")}
          className="text-muted-foreground hover:text-foreground"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </Button>
      </header>

      {/* Card Stack Container */}
      <div className="flex-1 relative px-2 overflow-hidden">
        <div 
          className="relative w-full max-w-[420px] mx-auto" 
          style={{ height: "calc(100dvh - 200px)", maxHeight: "720px" }}
        >
          <AnimatePresence mode="popLayout">
            {remainingProfiles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-8"
              >
                <div className="empty-state-icon">
                  <Heart className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {remainingProfiles.length === 0 ? "No one here yet" : "You've seen everyone!"}
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs mb-6">
                  {remainingProfiles.length === 0 
                    ? "Be the first to join and start matching!"
                    : "Come back later or expand your preferences."
                  }
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => refetch()}
                  className="rounded-full"
                >
                  Refresh
                </Button>
              </motion.div>
            ) : (
              <>
                {/* Background cards (stack effect) */}
                {remainingProfiles.slice(1, 3).map((profile, index) => (
                  <div
                    key={profile.user_id}
                    className="swipe-card inset-2"
                    style={{ 
                      zIndex: 3 - index,
                      transform: `scale(${1 - (index + 1) * 0.03}) translateY(${(index + 1) * 8}px)`,
                      opacity: 1 - (index + 1) * 0.2
                    }}
                  >
                    <img
                      src={profile.photos?.[0]?.photo_url || "/placeholder.svg"}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}

                {/* Main Swipe Card */}
                <SwipeCard
                  key={currentProfile.user_id}
                  profile={currentProfile}
                  onSwipe={handleSwipe}
                  onExpand={() => setShowExpandedProfile(true)}
                  currentPhotoIndex={currentPhotoIndex}
                  onPhotoChange={setCurrentPhotoIndex}
                  calculateAge={calculateAge}
                />
                
                {/* Expanded Profile Modal */}
                <ExpandedSwipeProfile
                  profile={currentProfile}
                  isExpanded={showExpandedProfile}
                  onClose={() => setShowExpandedProfile(false)}
                  onLike={() => {
                    setShowExpandedProfile(false);
                    handleSwipe("right");
                  }}
                  onPass={() => {
                    setShowExpandedProfile(false);
                    handleSwipe("left");
                  }}
                  onSuperLike={() => {
                    setShowExpandedProfile(false);
                    handleSwipe("up");
                  }}
                  calculateAge={calculateAge}
                />
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Action Buttons - Tinder 5-Button Layout */}
      <div className="px-4 py-4 relative z-20">
        <div className="flex items-center justify-center gap-4 max-w-xs mx-auto">
          {/* Undo */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending}
            className="fab fab-sm"
          >
            <RotateCcw className="h-5 w-5 text-gold" />
          </motion.button>

          {/* Nope */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="fab fab-lg border-destructive/30"
          >
            <X className="h-8 w-8 text-destructive" strokeWidth={3} />
          </motion.button>

          {/* Super Like */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="fab fab-sm"
          >
            <Star className="h-5 w-5 text-tertiary fill-tertiary" />
          </motion.button>

          {/* Like */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="fab fab-lg border-success/30"
          >
            <Heart className="h-8 w-8 text-success fill-success" />
          </motion.button>

          {/* Send Message */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleAction("message")}
            disabled={remainingProfiles.length === 0}
            className="fab fab-sm"
          >
            <Send className="h-5 w-5 text-secondary" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

// Swipe Card Component with gesture handling and scroll-down to expand
interface SwipeCardProps {
  profile: SwipeProfile;
  onSwipe: (direction: "left" | "right" | "up") => void;
  onExpand: () => void;
  currentPhotoIndex: number;
  onPhotoChange: (index: number) => void;
  calculateAge: (dob: string) => number;
}

function SwipeCard({ profile, onSwipe, onExpand, currentPhotoIndex, onPhotoChange, calculateAge }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const rotate = useTransform(x, [-300, 0, 300], [-15, 0, 15]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);
  const superlikeOpacity = useTransform(y, [-SWIPE_THRESHOLD, 0], [1, 0]);

  const photoCount = profile.photos?.length || 1;
  const currentPhoto = profile.photos?.[currentPhotoIndex] || profile.photos?.[0];
  const photoUrl = currentPhoto?.photo_url || "/placeholder.svg";

  const handleDragEnd = (_: any, info: PanInfo) => {
    const { offset, velocity } = info;
    
    if (offset.x > SWIPE_THRESHOLD || velocity.x > 500) {
      onSwipe("right");
    } else if (offset.x < -SWIPE_THRESHOLD || velocity.x < -500) {
      onSwipe("left");
    } else if (offset.y < -SWIPE_THRESHOLD || velocity.y < -500) {
      onSwipe("up");
    }
  };

  const handleTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const tapY = e.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;
    
    // Bottom 30% = expand profile
    if (tapY > height * 0.7) {
      onExpand();
      return;
    }
    
    // Left/Right zones for photo navigation
    if (tapX < width * 0.33 && currentPhotoIndex > 0) {
      onPhotoChange(currentPhotoIndex - 1);
    } else if (tapX > width * 0.66 && currentPhotoIndex < photoCount - 1) {
      onPhotoChange(currentPhotoIndex + 1);
    }
  };

  return (
    <motion.div
      className="swipe-card inset-2 cursor-grab active:cursor-grabbing"
      style={{ x, y, rotate, zIndex: 10 }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
      exit={{ 
        x: x.get() > 0 ? 500 : x.get() < 0 ? -500 : 0,
        y: y.get() < -50 ? -500 : 0,
        opacity: 0,
        transition: { duration: 0.3 }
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

      {/* Photo Progress Indicators */}
      {photoCount > 1 && (
        <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
          {Array.from({ length: photoCount }).map((_, i) => (
            <div
              key={i}
              className={`photo-indicator ${i === currentPhotoIndex ? "photo-indicator-active" : ""}`}
            />
          ))}
        </div>
      )}

      {/* Swipe Feedback Overlays */}
      <motion.div
        className="absolute inset-0 swipe-overlay-like z-10 pointer-events-none"
        style={{ opacity: likeOpacity }}
      />
      <motion.div
        className="absolute inset-0 swipe-overlay-nope z-10 pointer-events-none"
        style={{ opacity: nopeOpacity }}
      />
      <motion.div
        className="absolute inset-0 swipe-overlay-superlike z-10 pointer-events-none"
        style={{ opacity: superlikeOpacity }}
      />

      {/* Swipe Stamps */}
      <motion.div className="swipe-stamp swipe-stamp-like" style={{ opacity: likeOpacity }}>
        LIKE
      </motion.div>
      <motion.div className="swipe-stamp swipe-stamp-nope" style={{ opacity: nopeOpacity }}>
        NOPE
      </motion.div>
      <motion.div className="swipe-stamp swipe-stamp-superlike" style={{ opacity: superlikeOpacity }}>
        SUPER LIKE
      </motion.div>

      {/* Profile Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-20 pointer-events-none">
        {/* Recently Active Badge */}
        <div className="mb-3">
          <span className="badge-active">Recently active</span>
        </div>

        {/* Name, Age, Verified */}
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-white text-3xl font-bold drop-shadow-lg">
            {profile.display_name}
          </h2>
          <span className="text-white text-2xl font-light drop-shadow-lg">
            {calculateAge(profile.date_of_birth)}
          </span>
          {profile.is_verified && (
            <BadgeCheck className="h-6 w-6 text-tertiary fill-tertiary/30 drop-shadow" />
          )}
        </div>

        {/* Location / Occupation */}
        {(profile.occupation || profile.location_city) && (
          <p className="text-white/80 text-sm mb-2 drop-shadow">
            {[profile.occupation, profile.location_city].filter(Boolean).join(" • ")}
          </p>
        )}

        {/* Bio */}
        {profile.bio && (
          <p className="text-white/90 text-sm mb-3 line-clamp-2 drop-shadow">
            {profile.bio}
          </p>
        )}

        {/* Interest Tags */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.interests.slice(0, 4).map((interest) => (
              <span 
                key={interest.id}
                className="tag"
              >
                {interest.icon && <span>{interest.icon}</span>}
                {interest.name}
              </span>
            ))}
          </div>
        )}

        {/* Tap for more indicator */}
        <div className="flex items-center justify-center gap-1 mt-4 text-white/60">
          <ChevronUp className="h-4 w-4 animate-bounce" />
          <span className="text-xs">Tap for more</span>
        </div>
      </div>
    </motion.div>
  );
}

export default Encounters;
