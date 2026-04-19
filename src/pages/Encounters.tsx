import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, Star, RotateCcw, SlidersHorizontal, BadgeCheck, ChevronLeft, ChevronUp, Zap } from "lucide-react";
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
  const { data: realProfiles, isLoading, refetch } = useDiscoveryProfiles(false);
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

  const handleAction = useCallback(async (action: "undo" | "dislike" | "superlike" | "like" | "boost") => {
    if (action === "undo") { if (lastSwipedId) { setSwipedIds(p => p.filter(id => id !== lastSwipedId)); setLastSwipedId(null); } return; }
    if (remainingProfiles.length === 0) return;
    switch (action) {
      case "dislike": await handleSwipe("left"); break;
      case "like": await handleSwipe("right"); break;
      case "superlike": await handleSwipe("up"); break;
      case "boost": navigate("/premium"); break;
    }
  }, [lastSwipedId, remainingProfiles.length, handleSwipe, navigate]);

  const calculateAge = useCallback((dob: string) => {
    const b = new Date(dob), t = new Date();
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    return age;
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
        <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
        <p className="mt-4 text-sm text-white/55">Finding people near you...</p>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 60%, hsl(260 30% 4%) 100%)" }}
    >
      <MatchModal isOpen={showMatchModal} onClose={() => setShowMatchModal(false)}
        onSendMessage={() => { setShowMatchModal(false); navigate("/messages"); }}
        onKeepSwiping={() => setShowMatchModal(false)}
        currentUserPhoto="/placeholder.svg"
        matchedUserPhoto={matchedProfile?.photos?.[0]?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"} />

      {/* Minimal header */}
      <header className="flex items-center justify-between px-4 pb-2 z-20" style={{ paddingTop: "calc(env(safe-area-inset-top) + 10px)" }}>
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/discover")}
          className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
          <ChevronLeft className="h-5 w-5 text-white" strokeWidth={2} />
        </motion.button>
        <div className="flex items-center gap-1.5 px-3 h-9 rounded-full" style={{ background: "var(--gradient-primary)", boxShadow: "0 4px 18px hsl(var(--primary) / 0.4)" }}>
          <Heart className="h-3.5 w-3.5 text-white fill-white" strokeWidth={2} />
          <span className="text-[12px] font-bold text-white tracking-wide">ENCOUNTERS</span>
        </div>
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/discovery-settings")}
          className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
          <SlidersHorizontal className="h-[18px] w-[18px] text-white" strokeWidth={2} />
        </motion.button>
      </header>

      {/* Card stack — full bleed */}
      <div className="flex-1 relative px-3 overflow-hidden">
        <div className="relative w-full h-full mx-auto">
          <AnimatePresence mode="popLayout">
            {remainingProfiles.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
                  style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
                  <Heart className="h-9 w-9 text-white" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-white mb-1.5">You're all caught up</h3>
                <p className="text-sm text-white/55 max-w-[260px] mb-6">Check back soon for new people near you</p>
                <button onClick={() => refetch()} className="px-8 py-3.5 rounded-full text-sm font-bold text-white"
                  style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
                  Refresh
                </button>
              </motion.div>
            ) : (
              <>
                {remainingProfiles.slice(1, 3).map((profile, index) => (
                  <div key={profile.user_id} className="absolute inset-0 rounded-[28px] overflow-hidden"
                    style={{ zIndex: 3 - index, transform: `scale(${1 - (index + 1) * 0.04}) translateY(${(index + 1) * 10}px)`, opacity: 1 - (index + 1) * 0.25 }}>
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

      {/* Action bar — Tinder-style with neon violet gradient buttons */}
      <div className="px-4 z-20" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 100px)", paddingTop: "16px" }}>
        <div className="flex items-center justify-center gap-3.5 max-w-[360px] mx-auto">
          {/* Undo */}
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleAction("undo")}
            disabled={!lastSwipedId || swipeMutation.isPending}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-white/8 backdrop-blur-xl border border-white/15 disabled:opacity-30">
            <RotateCcw className="h-5 w-5 text-gold" strokeWidth={2.4} />
          </motion.button>

          {/* Dislike — large white circle with magenta X */}
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleAction("dislike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending}
            className="w-16 h-16 rounded-full flex items-center justify-center bg-white/8 backdrop-blur-xl border-2 border-destructive/40 disabled:opacity-30"
            style={{ boxShadow: "0 6px 22px hsl(var(--destructive) / 0.25)" }}>
            <X className="h-8 w-8 text-destructive" strokeWidth={3} />
          </motion.button>

          {/* Super Like — coral-orange gradient */}
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleAction("superlike")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
            className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-30"
            style={{ background: "linear-gradient(135deg, hsl(15 90% 60%), hsl(45 95% 55%))", boxShadow: "0 6px 20px hsl(15 90% 60% / 0.4)" }}>
            <Star className="h-5 w-5 text-white fill-white" strokeWidth={2.4} />
          </motion.button>

          {/* Like — magenta-violet primary gradient */}
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleAction("like")}
            disabled={remainingProfiles.length === 0 || swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
            className="w-16 h-16 rounded-full flex items-center justify-center disabled:opacity-30"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 8px 28px hsl(var(--primary) / 0.5)" }}>
            <Heart className="h-8 w-8 text-white fill-white" strokeWidth={2.4} />
          </motion.button>

          {/* Boost */}
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleAction("boost")}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-white/8 backdrop-blur-xl border border-secondary/30">
            <Zap className="h-5 w-5 text-secondary fill-secondary" strokeWidth={2} />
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
    if (tapY > rect.height * 0.78) { onExpand(); return; }
    if (tapX < rect.width * 0.3 && currentPhotoIndex > 0) onPhotoChange(currentPhotoIndex - 1);
    else if (tapX > rect.width * 0.7 && currentPhotoIndex < photoCount - 1) onPhotoChange(currentPhotoIndex + 1);
  }, [currentPhotoIndex, onExpand, onPhotoChange, photoCount]);

  return (
    <motion.div
      className="absolute inset-0 rounded-[28px] overflow-hidden cursor-grab active:cursor-grabbing will-change-transform"
      style={{ x, y, rotate, zIndex: 10, boxShadow: "0 20px 60px hsla(260, 50%, 2%, 0.7)" }}
      drag dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7} dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
      onDragEnd={handleDragEnd} whileTap={{ scale: 1.005 }}
      exit={{ x: x.get() > 0 ? 400 : x.get() < 0 ? -400 : 0, y: y.get() < -50 ? -400 : 0, opacity: 0, transition: { duration: 0.25 } }}
      onClick={handleTap}
    >
      <img src={photoUrl} alt={profile.display_name} className="w-full h-full object-cover" draggable={false} loading="eager" />

      {photoCount > 1 && (
        <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
          {Array.from({ length: photoCount }).map((_, i) => (
            <div key={i} className={`flex-1 h-[3px] rounded-full transition-all ${i === currentPhotoIndex ? "bg-white" : "bg-white/30"}`} />
          ))}
        </div>
      )}

      <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ opacity: likeOpacity, background: "linear-gradient(135deg, hsl(var(--primary) / 0.4), transparent)" }} />
      <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ opacity: nopeOpacity, background: "linear-gradient(135deg, hsl(var(--destructive) / 0.4), transparent)" }} />
      <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ opacity: superlikeOpacity, background: "linear-gradient(135deg, hsl(var(--tertiary) / 0.4), transparent)" }} />

      <motion.div className="absolute top-12 left-6 z-30 px-4 py-1.5 rounded-lg border-[3px] border-primary text-primary text-2xl font-black tracking-wider rotate-[-12deg]"
        style={{ opacity: likeOpacity, textShadow: "0 0 12px hsl(var(--primary) / 0.6)" }}>LIKE</motion.div>
      <motion.div className="absolute top-12 right-6 z-30 px-4 py-1.5 rounded-lg border-[3px] border-destructive text-destructive text-2xl font-black tracking-wider rotate-[12deg]"
        style={{ opacity: nopeOpacity }}>NOPE</motion.div>
      <motion.div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-lg border-[3px] border-tertiary text-tertiary text-2xl font-black tracking-wider"
        style={{ opacity: superlikeOpacity }}>SUPER</motion.div>

      {/* Bottom info — strong gradient */}
      <div className="absolute bottom-0 left-0 right-0 pt-20 pb-5 px-5 z-20 pointer-events-none"
        style={{ background: "linear-gradient(180deg, transparent, hsla(260, 40%, 3%, 0.95))" }}>
        <div className="flex items-end gap-2 mb-2">
          <h2 className="text-white text-[28px] font-bold leading-none">{profile.display_name}</h2>
          <span className="text-white/85 text-[24px] font-light leading-none">{calculateAge(profile.date_of_birth)}</span>
          {profile.is_verified && <BadgeCheck className="h-5 w-5 text-primary mb-0.5" strokeWidth={2.5} />}
        </div>

        {(profile.occupation || profile.education) && (
          <p className="text-white/70 text-[13px] mb-2">
            {[profile.occupation, profile.education].filter(Boolean).join(" · ")}
          </p>
        )}

        {profile.bio && (
          <p className="text-white/60 text-[12px] mb-2 line-clamp-2">{profile.bio}</p>
        )}

        <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] mt-1">
          <ChevronUp className="h-3 w-3 animate-bounce" />
          <span>Tap for more</span>
        </div>
      </div>
    </motion.div>
  );
});

export default Encounters;
