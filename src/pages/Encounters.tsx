import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, Star, MapPin, BadgeCheck, Briefcase, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";
import { MatchModal } from "@/components/MatchModal";
import { useAuth } from "@/hooks/useAuth";
import { ExpandedSwipeProfile } from "@/components/ExpandedSwipeProfile";

const SWIPE_THRESHOLD = 100;
const VELOCITY_THRESHOLD = 500;

type SwipeProfile = DiscoveryProfile;

const preloadImage = (src: string) => { const img = new Image(); img.src = src; };

const Encounters = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: realProfiles, isLoading, refetch } = useDiscoveryProfiles(false);
  const { data: myProfile } = useProfile();
  const swipeMutation = useSwipe();
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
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
    const action = direction === "right" ? "like" : direction === "up" ? "super_like" : "pass";
    try {
      const result = await swipeMutation.mutateAsync({ targetUserId: profile.user_id, action });
      if (result.isMatch) { setMatchedProfile(profile); setShowMatchModal(true); }
    } catch (error: any) {
      setSwipedIds(prev => prev.filter(id => id !== profile.user_id));
      toast({ title: "Swipe failed", description: error.message || "Please try again", variant: "destructive" });
    }
  }, [remainingProfiles, swipeMutation, toast]);

  const calculateAge = useCallback((dob: string) => {
    const b = new Date(dob), t = new Date();
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    return age;
  }, []);

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          <span className="text-sm text-muted-foreground font-light">Finding people...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background flex flex-col">
      <MatchModal isOpen={showMatchModal} onClose={() => setShowMatchModal(false)}
        onSendMessage={() => { setShowMatchModal(false); navigate("/messages"); }}
        onKeepSwiping={() => setShowMatchModal(false)}
        currentUserPhoto="/placeholder.svg"
        matchedUserPhoto={matchedProfile?.photos?.[0]?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"} />

      {/* Full-screen card area — no header, no stats */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="popLayout">
          {remainingProfiles.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center px-10">
              {/* Empty state SVG — heart with sparkles */}
              <svg width="140" height="140" viewBox="0 0 140 140" fill="none" className="mb-8">
                <path d="M70 120C70 120 20 85 20 50C20 30 35 15 55 15C62 15 67 18 70 22C73 18 78 15 85 15C105 15 120 30 120 50C120 85 70 120 70 120Z"
                  stroke="hsl(var(--primary))" strokeWidth="2" fill="hsl(var(--primary) / 0.05)" />
                <circle cx="45" cy="45" r="3" fill="hsl(var(--primary) / 0.3)">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="95" cy="35" r="2" fill="hsl(var(--secondary) / 0.4)">
                  <animate attributeName="opacity" values="0.4;1;0.4" dur="1.5s" repeatCount="indefinite" />
                </circle>
                <path d="M110 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="hsl(var(--primary) / 0.2)" />
                <path d="M25 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="hsl(var(--secondary) / 0.2)" />
              </svg>
              <h3 className="text-xl font-semibold text-foreground mb-2">That's everyone!</h3>
              <p className="text-muted-foreground text-sm text-center mb-6 leading-relaxed">
                Check back later for new people nearby
              </p>
              <button onClick={() => refetch()}
                className="px-8 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                Refresh
              </button>
            </motion.div>
          ) : (
            <>
              {/* Background cards for depth */}
              {remainingProfiles.slice(1, 3).map((profile, index) => (
                <div key={profile.user_id}
                  className="absolute inset-2 rounded-3xl overflow-hidden"
                  style={{
                    zIndex: 3 - index,
                    transform: `scale(${1 - (index + 1) * 0.04}) translateY(${(index + 1) * -6}px)`,
                    opacity: 0.6 - index * 0.2,
                    filter: 'brightness(0.7)',
                  }}>
                  <img src={profile.photos?.[0]?.photo_url || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                </div>
              ))}

              {/* Main swipe card */}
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

      {/* 3 action buttons only — exactly like Tinder */}
      {remainingProfiles.length > 0 && (
        <div className="relative z-20 pb-[calc(72px+env(safe-area-inset-bottom)+8px)] pt-2 px-6">
          <div className="flex items-center justify-center gap-6">
            {/* NOPE */}
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleSwipe("left")}
              disabled={swipeMutation.isPending}
              className="w-16 h-16 rounded-full flex items-center justify-center bg-card border-2 border-destructive/20 shadow-lg disabled:opacity-40 active:bg-destructive/5"
            >
              <X className="h-8 w-8 text-destructive" strokeWidth={2.5} />
            </motion.button>

            {/* SUPER LIKE */}
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleSwipe("up")}
              disabled={swipeMutation.isPending || (myProfile?.daily_super_likes_remaining || 0) <= 0}
              className="w-12 h-12 rounded-full flex items-center justify-center bg-card border-2 border-tertiary/20 shadow-lg disabled:opacity-40 active:bg-tertiary/5"
            >
              <Star className="h-6 w-6 text-tertiary fill-tertiary" strokeWidth={2} />
            </motion.button>

            {/* LIKE */}
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleSwipe("right")}
              disabled={swipeMutation.isPending || (myProfile?.daily_swipes_remaining || 0) <= 0}
              className="w-16 h-16 rounded-full flex items-center justify-center bg-card border-2 border-success/20 shadow-lg disabled:opacity-40 active:bg-success/5"
            >
              <Heart className="h-8 w-8 text-success fill-success" strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Swipe Card Component ─── */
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
  const rotate = useTransform(x, [-300, 0, 300], [-15, 0, 15]);
  const likeOpacity = useTransform(x, [0, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, 0], [1, 0]);
  const superlikeOpacity = useTransform(y, [-120, 0], [1, 0]);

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
    if (tapY > rect.height * 0.8) { onExpand(); return; }
    if (tapX < rect.width * 0.3 && currentPhotoIndex > 0) onPhotoChange(currentPhotoIndex - 1);
    else if (tapX > rect.width * 0.7 && currentPhotoIndex < photoCount - 1) onPhotoChange(currentPhotoIndex + 1);
  }, [currentPhotoIndex, onExpand, onPhotoChange, photoCount]);

  return (
    <motion.div
      className="absolute inset-2 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing will-change-transform"
      style={{ x, y, rotate, zIndex: 10, boxShadow: '0 25px 60px rgba(0,0,0,0.5)' }}
      drag dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.8} dragTransition={{ bounceStiffness: 200, bounceDamping: 20 }}
      onDragEnd={handleDragEnd} whileTap={{ scale: 1.01 }}
      exit={{
        x: x.get() > 0 ? 500 : x.get() < 0 ? -500 : 0,
        y: y.get() < -50 ? -500 : 0,
        opacity: 0,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      onClick={handleTap}
    >
      {/* Photo */}
      <img src={photoUrl} alt={profile.display_name} className="w-full h-full object-cover" draggable={false} loading="eager" />

      {/* Photo indicators — thin bars at top */}
      {photoCount > 1 && (
        <div className="absolute top-2 left-3 right-3 flex gap-1 z-30">
          {Array.from({ length: photoCount }).map((_, i) => (
            <div key={i} className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${
              i === currentPhotoIndex ? "bg-white" : "bg-white/25"
            }`} />
          ))}
        </div>
      )}

      {/* LIKE / NOPE / SUPER stamps */}
      <motion.div className="absolute top-20 right-8 z-30 pointer-events-none" style={{ opacity: likeOpacity }}>
        <span className="px-5 py-2 rounded-lg border-[3px] border-success text-success text-3xl font-black uppercase -rotate-12"
          style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>LIKE</span>
      </motion.div>
      <motion.div className="absolute top-20 left-8 z-30 pointer-events-none" style={{ opacity: nopeOpacity }}>
        <span className="px-5 py-2 rounded-lg border-[3px] border-destructive text-destructive text-3xl font-black uppercase rotate-12"
          style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>NOPE</span>
      </motion.div>
      <motion.div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none" style={{ opacity: superlikeOpacity }}>
        <span className="px-5 py-2 rounded-lg border-[3px] border-tertiary text-tertiary text-3xl font-black uppercase"
          style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>SUPER</span>
      </motion.div>

      {/* Color overlays on drag */}
      <motion.div className="absolute inset-0 pointer-events-none z-20"
        style={{ opacity: likeOpacity, background: 'linear-gradient(135deg, hsla(155,65%,48%,0.25) 0%, transparent 60%)' }} />
      <motion.div className="absolute inset-0 pointer-events-none z-20"
        style={{ opacity: nopeOpacity, background: 'linear-gradient(225deg, hsla(0,70%,55%,0.25) 0%, transparent 60%)' }} />
      <motion.div className="absolute inset-0 pointer-events-none z-20"
        style={{ opacity: superlikeOpacity, background: 'linear-gradient(0deg, hsla(250,80%,65%,0.25) 0%, transparent 60%)' }} />

      {/* Bottom gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none z-10" />

      {/* Profile info — minimal, at bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-20 pointer-events-none">
        <div className="flex items-end justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-white text-[28px] font-bold leading-tight">{profile.display_name}</h2>
              <span className="text-white/80 text-2xl font-light">{calculateAge(profile.date_of_birth)}</span>
              {profile.is_verified && <BadgeCheck className="h-5 w-5 text-tertiary shrink-0" />}
            </div>

            {profile.occupation && (
              <div className="flex items-center gap-1.5 mb-1">
                <Briefcase className="h-3.5 w-3.5 text-white/50" strokeWidth={1.5} />
                <span className="text-white/60 text-sm">{profile.occupation}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-white/50" strokeWidth={1.5} />
              <span className="text-white/60 text-sm">{distance} km away</span>
            </div>
          </div>

          {/* Info button */}
          <button onClick={(e) => { e.stopPropagation(); onExpand(); }}
            className="pointer-events-auto w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <ChevronUp className="h-4 w-4 text-white/80" />
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export default Encounters;
