import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, Star, Zap, RotateCcw, Loader2, SlidersHorizontal, Send, BadgeCheck, ChevronLeft, ChevronUp, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";
import { MatchModal } from "@/components/MatchModal";
import { useAuth } from "@/hooks/useAuth";
import { ExpandedSwipeProfile } from "@/components/ExpandedSwipeProfile";

const SWIPE_THRESHOLD = 80;
const VELOCITY_THRESHOLD = 400;

type SwipeProfile = DiscoveryProfile;

const preloadImage = (src: string) => {
  const img = new Image();
  img.src = src;
  return img;
};

const Encounters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showAlreadySwiped, setShowAlreadySwiped] = useState(false);
  const { data: realProfiles, isLoading, refetch } = useDiscoveryProfiles(showAlreadySwiped);
  const { data: myProfile } = useProfile();
  const { user } = useAuth();
  const swipeMutation = useSwipe();
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [lastSwipedId, setLastSwipedId] = useState<string | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<SwipeProfile | null>(null);
  const [showExpandedProfile, setShowExpandedProfile] = useState(false);

  const remainingProfiles = useMemo(() => {
    return (realProfiles || []).filter((p) => !swipedIds.includes(p.user_id));
  }, [realProfiles, swipedIds]);

  const currentProfile = remainingProfiles[0];

  useEffect(() => {
    if (remainingProfiles.length > 1) {
      remainingProfiles.slice(1, 3).forEach((profile) => {
        profile.photos?.forEach((photo) => {
          preloadImage(photo.photo_url);
        });
      });
    }
  }, [remainingProfiles]);

  const handleSwipe = useCallback(async (direction: "left" | "right" | "up") => {
    const profile = remainingProfiles[0];
    if (!profile) return;
    setCurrentPhotoIndex(0);
    setSwipedIds((prev) => [...prev, profile.user_id]);
    setLastSwipedId(profile.user_id);
    const action = direction === "right" ? "like" : direction === "up" ? "super_like" : "pass";
    try {
      const result = await swipeMutation.mutateAsync({ targetUserId: profile.user_id, action });
      if (result.isMatch) {
        setMatchedProfile(profile);
        setShowMatchModal(true);
      }
    } catch (error: any) {
      setSwipedIds((prev) => prev.filter(id => id !== profile.user_id));
      toast({ title: "Swipe failed", description: error.message || "Please try again", variant: "destructive" });
    }
  }, [remainingProfiles, swipeMutation, toast]);

  const handleAction = useCallback(async (action: "undo" | "dislike" | "superlike" | "like" | "boost" | "message") => {
    if (action === "undo") {
      if (lastSwipedId) { setSwipedIds((prev) => prev.filter(id => id !== lastSwipedId)); setLastSwipedId(null); }
      return;
    }
    if (action === "message") { toast({ title: "Send a message", description: "Upgrade to Platinum to message before matching" }); return; }
    if (remainingProfiles.length === 0) return;
    switch (action) {
      case "dislike": await handleSwipe("left"); break;
      case "like": await handleSwipe("right"); break;
      case "superlike": await handleSwipe("up"); break;
      case "boost": toast({ title: "Boost activated! ⚡", description: "Your profile is now more visible for 30 minutes." }); break;
    }
  }, [lastSwipedId, remainingProfiles.length, handleSwipe, toast]);

  const calculateAge = useCallback((dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  }, []);

  if (isLoading) {
    return (
      <div className="page-container items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-full animate-pulse-glow" />
          <Loader2 className="h-12 w-12 animate-spin text-primary relative" />
        </div>
        <p className="mt-4 text-muted-foreground">Finding people near you...</p>
      </div>
    );
  }

  const myPhotoUrl = "/placeholder.svg";

  return (
    <div className="page-container bg-background">
      <MatchModal
        isOpen={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        onSendMessage={() => { setShowMatchModal(false); navigate("/messages"); }}
        onKeepSwiping={() => setShowMatchModal(false)}
        currentUserPhoto={myPhotoUrl}
        matchedUserPhoto={matchedProfile?.photos?.[0]?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"}
      />

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 relative z-20">
        <Button variant="ghost" size="icon" onClick={() => navigate("/discover")} className="text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-primary glow-primary">
            <Heart className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant={showAlreadySwiped ? "default" : "ghost"} size="icon"
            onClick={() => setShowAlreadySwiped(!showAlreadySwiped)}
            className="text-muted-foreground hover:text-foreground"
            title={showAlreadySwiped ? "Showing all profiles" : "Show already swiped"}>
            <RefreshCw className={`h-4 w-4 ${showAlreadySwiped ? "text-primary-foreground" : ""}`} />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate("/discovery-settings")} className="text-muted-foreground hover:text-foreground">
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Card Stack Container */}
      <div className="flex-1 relative px-3 overflow-hidden">
        <div className="relative w-full max-w-[420px] mx-auto" style={{ height: "calc(100dvh - 200px)", maxHeight: "720px" }}>
          <AnimatePresence mode="popLayout">
            {remainingProfiles.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                <div className="w-24 h-24 rounded-full bg-muted/30 flex items-center justify-center mb-6 animate-float">
                  <Heart className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">No one here yet</h3>
                <p className="text-muted-foreground text-sm max-w-xs mb-6">Be the first to join and start matching! Invite your friends.</p>
                <Button variant="hero" onClick={() => refetch()} className="rounded-full px-8">Refresh</Button>
              </motion.div>
            ) : (
              <>
                {/* Background cards (stack effect) */}
                {remainingProfiles.slice(1, 3).map((profile, index) => (
                  <div key={profile.user_id} className="swipe-card inset-3"
                    style={{ zIndex: 3 - index, transform: `scale(${1 - (index + 1) * 0.04}) translateY(${(index + 1) * 10}px)`, opacity: 1 - (index + 1) * 0.25 }}>
                    <img src={profile.photos?.[0]?.photo_url || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}

                {/* Main Swipe Card */}
                <SwipeCard key={currentProfile.user_id} profile={currentProfile} onSwipe={handleSwipe}
                  onExpand={() => setShowExpandedProfile(true)} currentPhotoIndex={currentPhotoIndex}
                  onPhotoChange={setCurrentPhotoIndex} calculateAge={calculateAge} />
                
                <ExpandedSwipeProfile profile={currentProfile} isExpanded={showExpandedProfile}
                  onClose={() => setShowExpandedProfile(false)}
                  onLike={() => { setShowExpandedProfile(false); handleSwipe("right"); }}
                  onPass={() => { setShowExpandedProfile(false); handleSwipe("left"); }}
                  onSuperLike={() => { setShowExpandedProfile(false); handleSwipe("up"); }}
                  calculateAge={calculateAge} />
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 py-4 relative z-20">
        <div className="flex items-center justify-center gap-4 max-w-xs mx-auto">
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending} className="fab fab-sm">
            <RotateCcw className="h-5 w-5 text-gold" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="fab fab-lg border-destructive/30 hover:border-destructive/60">
            <X className="h-8 w-8 text-destructive" strokeWidth={3} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="fab fab-sm border-tertiary/30 hover:border-tertiary/60">
            <Star className="h-5 w-5 text-tertiary fill-tertiary" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="fab fab-lg border-success/30 hover:border-success/60">
            <Heart className="h-8 w-8 text-success fill-success" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("message")}
            disabled={remainingProfiles.length === 0} className="fab fab-sm border-secondary/30 hover:border-secondary/60">
            <Send className="h-5 w-5 text-secondary" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

// Swipe Card Component
interface SwipeCardProps {
  profile: SwipeProfile;
  onSwipe: (direction: "left" | "right" | "up") => void;
  onExpand: () => void;
  currentPhotoIndex: number;
  onPhotoChange: (index: number) => void;
  calculateAge: (dob: string) => number;
}

const SwipeCard = memo(function SwipeCard({ profile, onSwipe, onExpand, currentPhotoIndex, onPhotoChange, calculateAge }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-15, 0, 15]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);
  const superlikeOpacity = useTransform(y, [-SWIPE_THRESHOLD, 0], [1, 0]);

  const photoCount = profile.photos?.length || 1;
  const currentPhoto = profile.photos?.[currentPhotoIndex] || profile.photos?.[0];
  const photoUrl = currentPhoto?.photo_url || "/placeholder.svg";
  const distance = (profile as any).distance_km || Math.floor(Math.random() * 15) + 1;

  const handleDragEnd = useCallback((_: any, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x > SWIPE_THRESHOLD || velocity.x > VELOCITY_THRESHOLD) onSwipe("right");
    else if (offset.x < -SWIPE_THRESHOLD || velocity.x < -VELOCITY_THRESHOLD) onSwipe("left");
    else if (offset.y < -SWIPE_THRESHOLD || velocity.y < -VELOCITY_THRESHOLD) onSwipe("up");
  }, [onSwipe]);

  const handleTap = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const tapY = e.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;
    if (tapY > height * 0.75) { onExpand(); return; }
    if (tapX < width * 0.3 && currentPhotoIndex > 0) onPhotoChange(currentPhotoIndex - 1);
    else if (tapX > width * 0.7 && currentPhotoIndex < photoCount - 1) onPhotoChange(currentPhotoIndex + 1);
  }, [currentPhotoIndex, onExpand, onPhotoChange, photoCount]);

  return (
    <motion.div
      className="swipe-card inset-3 cursor-grab active:cursor-grabbing will-change-transform"
      style={{ x, y, rotate, zIndex: 10, transform: "translateZ(0)" }}
      drag dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7} dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
      onDragEnd={handleDragEnd} whileTap={{ scale: 1.01 }}
      exit={{ x: x.get() > 0 ? 400 : x.get() < 0 ? -400 : 0, y: y.get() < -50 ? -400 : 0, opacity: 0, transition: { duration: 0.25, ease: "easeOut" } }}
      onClick={handleTap}
    >
      <img src={photoUrl} alt={profile.display_name} className="w-full h-full object-cover will-change-transform" draggable={false} loading="eager" />

      {/* Photo Progress Indicators */}
      {photoCount > 1 && (
        <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
          {Array.from({ length: photoCount }).map((_, i) => (
            <div key={i} className={`photo-indicator ${i === currentPhotoIndex ? "photo-indicator-active" : ""}`} />
          ))}
        </div>
      )}

      {/* Swipe Feedback Overlays */}
      <motion.div className="absolute inset-0 swipe-overlay-like z-10 pointer-events-none" style={{ opacity: likeOpacity }} />
      <motion.div className="absolute inset-0 swipe-overlay-nope z-10 pointer-events-none" style={{ opacity: nopeOpacity }} />
      <motion.div className="absolute inset-0 swipe-overlay-superlike z-10 pointer-events-none" style={{ opacity: superlikeOpacity }} />

      {/* Swipe Stamps */}
      <motion.div className="swipe-stamp swipe-stamp-like z-30" style={{ opacity: likeOpacity }}>LIKE</motion.div>
      <motion.div className="swipe-stamp swipe-stamp-nope z-30" style={{ opacity: nopeOpacity }}>NOPE</motion.div>
      <motion.div className="swipe-stamp swipe-stamp-superlike z-30" style={{ opacity: superlikeOpacity }}>SUPER LIKE</motion.div>

      {/* Profile Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-20 pointer-events-none">
        <div className="mb-3 flex items-center gap-2">
          <span className="badge-active flex items-center gap-1.5">
            <Clock className="h-3 w-3" />Recently active
          </span>
          <span className="px-2.5 py-1 rounded-full glass-light text-white text-xs font-medium">
            {distance} km away
          </span>
        </div>

        <div className="flex items-center gap-2.5 mb-1">
          <h2 className="text-white text-3xl font-bold drop-shadow-lg">{profile.display_name}</h2>
          <span className="text-white text-2xl font-light drop-shadow-lg">{calculateAge(profile.date_of_birth)}</span>
          {profile.is_verified && <BadgeCheck className="h-6 w-6 text-tertiary fill-tertiary/30 drop-shadow" />}
        </div>

        <div className="flex items-center gap-2 mb-2 text-white/90 text-sm drop-shadow">
          {profile.occupation && <span>{profile.occupation}</span>}
          {profile.occupation && profile.education && <span>•</span>}
          {profile.education && <span>{profile.education}</span>}
        </div>

        {profile.height_cm && (
          <div className="text-white/70 text-sm mb-2 drop-shadow">
            📏 {Math.floor(profile.height_cm / 30.48)}'{Math.round((profile.height_cm % 30.48) / 2.54)}" ({profile.height_cm}cm)
          </div>
        )}

        {profile.bio && (
          <p className="text-white/80 text-sm mb-3 line-clamp-2 drop-shadow">{profile.bio}</p>
        )}

        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {profile.interests.slice(0, 4).map((interest) => (
              <span key={interest.id} className="px-2.5 py-1 rounded-full glass-light text-white text-xs font-medium">
                {interest.icon} {interest.name}
              </span>
            ))}
            {profile.interests.length > 4 && (
              <span className="px-2.5 py-1 rounded-full glass-light text-white text-xs">+{profile.interests.length - 4}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-1 text-white/50 text-xs">
          <ChevronUp className="h-3 w-3 animate-bounce" />
          <span>Tap for more</span>
        </div>
      </div>
    </motion.div>
  );
});

export default Encounters;
