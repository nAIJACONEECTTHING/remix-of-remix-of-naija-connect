import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, Star, RotateCcw, Loader2, SlidersHorizontal, Send, BadgeCheck, ChevronLeft, ChevronUp, RefreshCw } from "lucide-react";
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

const preloadImage = (src: string) => { const img = new Image(); img.src = src; return img; };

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

  const remainingProfiles = useMemo(() => (realProfiles || []).filter(p => !swipedIds.includes(p.user_id)), [realProfiles, swipedIds]);
  const currentProfile = remainingProfiles[0];

  useEffect(() => {
    if (remainingProfiles.length > 1) {
      remainingProfiles.slice(1, 3).forEach(p => p.photos?.forEach(photo => preloadImage(photo.photo_url)));
    }
  }, [remainingProfiles]);

  const handleSwipe = useCallback(async (direction: "left" | "right" | "up") => {
    const profile = remainingProfiles[0];
    if (!profile) return;
    setCurrentPhotoIndex(0);
    setSwipedIds(prev => [...prev, profile.user_id]);
    setLastSwipedId(profile.user_id);
    const action = direction === "right" ? "like" : direction === "up" ? "super_like" : "pass";
    try {
      const result = await swipeMutation.mutateAsync({ targetUserId: profile.user_id, action });
      if (result.isMatch) { setMatchedProfile(profile); setShowMatchModal(true); }
    } catch (error: any) {
      setSwipedIds(prev => prev.filter(id => id !== profile.user_id));
      toast({ title: "Swipe failed", description: error.message || "Please try again", variant: "destructive" });
    }
  }, [remainingProfiles, swipeMutation, toast]);

  const handleAction = useCallback(async (action: "undo" | "dislike" | "superlike" | "like" | "boost" | "message") => {
    if (action === "undo") { if (lastSwipedId) { setSwipedIds(p => p.filter(id => id !== lastSwipedId)); setLastSwipedId(null); } return; }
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
    const b = new Date(dob), t = new Date();
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    return age;
  }, []);

  if (isLoading) {
    return (
      <div className="page-container items-center justify-center">
        <div className="dots-loader flex gap-2"><span /><span /><span /></div>
        <p className="mt-4 text-sm text-muted-foreground">Finding people near you...</p>
      </div>
    );
  }

  return (
    <div className="page-container bg-background">
      <MatchModal isOpen={showMatchModal} onClose={() => setShowMatchModal(false)}
        onSendMessage={() => { setShowMatchModal(false); navigate("/messages"); }}
        onKeepSwiping={() => setShowMatchModal(false)}
        currentUserPhoto="/placeholder.svg"
        matchedUserPhoto={matchedProfile?.photos?.[0]?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"} />

      {/* Header — Minimal */}
      <header className="flex items-center justify-between px-4 py-2.5 relative z-20">
        <Button variant="ghost" size="icon" onClick={() => navigate("/discover")} className="text-muted-foreground w-9 h-9">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-primary">
          <Heart className="h-4 w-4 text-white" />
        </div>
        <div className="flex items-center gap-1">
          <Button variant={showAlreadySwiped ? "default" : "ghost"} size="icon"
            onClick={() => setShowAlreadySwiped(!showAlreadySwiped)}
            className="w-9 h-9 text-muted-foreground">
            <RefreshCw className={`h-4 w-4 ${showAlreadySwiped ? "text-primary-foreground" : ""}`} />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate("/discovery-settings")} className="w-9 h-9 text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Card Stack */}
      <div className="flex-1 relative px-3 overflow-hidden">
        <div className="relative w-full max-w-[400px] mx-auto" style={{ height: "calc(100dvh - 180px)", maxHeight: "680px" }}>
          <AnimatePresence mode="popLayout">
            {remainingProfiles.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                <div className="w-20 h-20 rounded-2xl bg-muted/20 flex items-center justify-center mb-5 animate-float">
                  <Heart className="h-8 w-8 text-muted-foreground/30" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1.5">No one here yet</h3>
                <p className="text-muted-foreground text-sm max-w-[240px] mb-5">Be the first to join and start matching!</p>
                <Button onClick={() => refetch()} className="rounded-full px-6 bg-gradient-primary text-white border-0">Refresh</Button>
              </motion.div>
            ) : (
              <>
                {remainingProfiles.slice(1, 3).map((profile, index) => (
                  <div key={profile.user_id} className="swipe-card inset-3"
                    style={{ zIndex: 3 - index, transform: `scale(${1 - (index + 1) * 0.03}) translateY(${(index + 1) * 8}px)`, opacity: 1 - (index + 1) * 0.2 }}>
                    <img src={profile.photos?.[0]?.photo_url || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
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

      {/* Action Buttons — Clean */}
      <div className="px-4 py-3 relative z-20">
        <div className="flex items-center justify-center gap-3 max-w-[280px] mx-auto">
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending} className="fab fab-sm">
            <RotateCcw className="h-4 w-4 text-gold" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="fab fab-lg border-destructive/20">
            <X className="h-7 w-7 text-destructive" strokeWidth={2.5} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="fab fab-sm border-tertiary/20">
            <Star className="h-4 w-4 text-tertiary fill-tertiary" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="fab fab-lg border-success/20">
            <Heart className="h-7 w-7 text-success fill-success" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => handleAction("message")}
            disabled={remainingProfiles.length === 0} className="fab fab-sm border-secondary/20">
            <Send className="h-4 w-4 text-secondary" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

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
  const rotate = useTransform(x, [-200, 0, 200], [-12, 0, 12]);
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
    if (tapY > rect.height * 0.75) { onExpand(); return; }
    if (tapX < rect.width * 0.3 && currentPhotoIndex > 0) onPhotoChange(currentPhotoIndex - 1);
    else if (tapX > rect.width * 0.7 && currentPhotoIndex < photoCount - 1) onPhotoChange(currentPhotoIndex + 1);
  }, [currentPhotoIndex, onExpand, onPhotoChange, photoCount]);

  return (
    <motion.div
      className="swipe-card inset-3 cursor-grab active:cursor-grabbing will-change-transform"
      style={{ x, y, rotate, zIndex: 10 }}
      drag dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7} dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
      onDragEnd={handleDragEnd} whileTap={{ scale: 1.005 }}
      exit={{ x: x.get() > 0 ? 400 : x.get() < 0 ? -400 : 0, y: y.get() < -50 ? -400 : 0, opacity: 0, transition: { duration: 0.25 } }}
      onClick={handleTap}
    >
      <img src={photoUrl} alt={profile.display_name} className="w-full h-full object-cover" draggable={false} loading="eager" />

      {photoCount > 1 && (
        <div className="absolute top-3 left-3 right-3 flex gap-0.5 z-20">
          {Array.from({ length: photoCount }).map((_, i) => (
            <div key={i} className={`photo-indicator ${i === currentPhotoIndex ? "photo-indicator-active" : ""}`} />
          ))}
        </div>
      )}

      <motion.div className="absolute inset-0 swipe-overlay-like z-10 pointer-events-none" style={{ opacity: likeOpacity }} />
      <motion.div className="absolute inset-0 swipe-overlay-nope z-10 pointer-events-none" style={{ opacity: nopeOpacity }} />
      <motion.div className="absolute inset-0 swipe-overlay-superlike z-10 pointer-events-none" style={{ opacity: superlikeOpacity }} />

      <motion.div className="swipe-stamp swipe-stamp-like z-30" style={{ opacity: likeOpacity }}>LIKE</motion.div>
      <motion.div className="swipe-stamp swipe-stamp-nope z-30" style={{ opacity: nopeOpacity }}>NOPE</motion.div>
      <motion.div className="swipe-stamp swipe-stamp-superlike z-30" style={{ opacity: superlikeOpacity }}>SUPER</motion.div>

      {/* Info Overlay — Clean */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-20 pointer-events-none">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-white text-2xl font-bold">{profile.display_name}</h2>
          <span className="text-white/70 text-xl font-light">{calculateAge(profile.date_of_birth)}</span>
          {profile.is_verified && <BadgeCheck className="h-5 w-5 text-tertiary" />}
        </div>

        {(profile.occupation || profile.education) && (
          <p className="text-white/60 text-xs mb-1.5">
            {[profile.occupation, profile.education].filter(Boolean).join(" · ")}
          </p>
        )}

        {profile.bio && (
          <p className="text-white/50 text-xs mb-2 line-clamp-2">{profile.bio}</p>
        )}

        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {profile.interests.slice(0, 3).map(interest => (
              <span key={interest.id} className="px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px] font-medium">
                {interest.name}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-1 text-white/30 text-[10px]">
          <ChevronUp className="h-3 w-3 animate-bounce" />
          <span>Tap for more</span>
        </div>
      </div>
    </motion.div>
  );
});

export default Encounters;
