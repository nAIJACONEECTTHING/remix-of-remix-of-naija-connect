import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Bell, SlidersHorizontal, Heart, X, MapPin, CheckCircle2, Star, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";

const Discover = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profiles, isLoading } = useDiscoveryProfiles();
  const { data: myProfile } = useProfile();
  const swipeMutation = useSwipe();
  const [swipedIds, setSwipedIds] = useState<string[]>([]);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "up" | null>(null);

  const filteredProfiles = useMemo(() => {
    return (profiles || []).filter((p) => !swipedIds.includes(p.user_id));
  }, [profiles, swipedIds]);

  const currentProfile = filteredProfiles[0];
  const nextProfile = filteredProfiles[1];

  const handleSwipe = async (profile: DiscoveryProfile, action: "like" | "pass" | "super_like") => {
    setExitDirection(action === "like" ? "right" : action === "pass" ? "left" : "up");
    setTimeout(() => {
      setSwipedIds(prev => [...prev, profile.user_id]);
      setExitDirection(null);
    }, 300);

    if (action === "pass") return;
    try {
      const result = await swipeMutation.mutateAsync({
        targetUserId: profile.user_id,
        action: action === "super_like" ? "super_like" : "like",
      });
      if (result.isMatch) {
        toast({ title: "It's a Match!", description: `You and ${profile.display_name} liked each other!` });
      }
    } catch (error: any) {
      setSwipedIds(prev => prev.filter(id => id !== profile.user_id));
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground text-sm">Finding people near you...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-bold">L</span>
          </div>
          <h1 className="font-display text-xl font-bold text-foreground">Discover</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" className="relative w-11 h-11 rounded-full">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary border-2 border-background" />
          </Button>
          <Button variant="ghost" size="icon" className="w-11 h-11 rounded-full" onClick={() => navigate("/discovery-settings")}>
            <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Card Stack Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 relative" style={{ minHeight: "70vh" }}>
        {!currentProfile ? (
          <div className="flex flex-col items-center text-center px-8">
            <div className="w-24 h-24 rounded-full bg-muted/20 flex items-center justify-center mb-5">
              <Heart className="h-10 w-10 text-muted-foreground/30" />
            </div>
            <h3 className="font-display text-xl font-bold text-foreground mb-2">No more profiles</h3>
            <p className="text-sm text-muted-foreground mb-6">Check back later for new people near you</p>
            <Button onClick={() => navigate("/explore")} className="rounded-full px-8">
              <Sparkles className="h-4 w-4 mr-2" /> Explore More
            </Button>
          </div>
        ) : (
          <div className="relative w-full max-w-sm" style={{ height: "65vh" }}>
            {/* Next card (behind) */}
            {nextProfile && <StaticCard profile={nextProfile} calculateAge={calculateAge} />}
            
            {/* Current card (draggable) */}
            <AnimatePresence mode="popLayout">
              <SwipeCard
                key={currentProfile.user_id}
                profile={currentProfile}
                calculateAge={calculateAge}
                onSwipe={(dir) => handleSwipe(currentProfile, dir === "right" ? "like" : dir === "up" ? "super_like" : "pass")}
                exitDirection={exitDirection}
              />
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {currentProfile && (
        <div className="flex items-center justify-center gap-4 px-6 pb-4">
          <motion.button whileTap={{ scale: 0.85 }}
            onClick={() => handleSwipe(currentProfile, "pass")}
            className="w-14 h-14 rounded-full bg-card border-2 border-destructive/30 flex items-center justify-center shadow-lg active:shadow-none transition-shadow">
            <X className="h-7 w-7 text-destructive" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.85 }}
            onClick={() => handleSwipe(currentProfile, "super_like")}
            className="w-12 h-12 rounded-full bg-card border-2 border-tertiary/30 flex items-center justify-center shadow-lg">
            <Star className="h-6 w-6 text-tertiary fill-tertiary" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.85 }}
            onClick={() => handleSwipe(currentProfile, "like")}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/30">
            <Heart className="h-7 w-7 text-primary-foreground fill-primary-foreground" />
          </motion.button>
        </div>
      )}
    </div>
  );
};

/* Static background card */
function StaticCard({ profile, calculateAge }: { profile: DiscoveryProfile; calculateAge: (dob: string) => number }) {
  const photo = profile.photos?.find(p => p.is_primary) || profile.photos?.[0];
  return (
    <div className="absolute inset-0 rounded-3xl overflow-hidden bg-card border border-border/20 shadow-md scale-[0.95] opacity-60">
      <img src={photo?.photo_url || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
    </div>
  );
}

/* Draggable swipe card */
function SwipeCard({ profile, calculateAge, onSwipe, exitDirection }: {
  profile: DiscoveryProfile;
  calculateAge: (dob: string) => number;
  onSwipe: (dir: "left" | "right" | "up") => void;
  exitDirection: "left" | "right" | "up" | null;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);
  const superOpacity = useTransform(y, [-100, 0], [1, 0]);

  const photo = profile.photos?.find(p => p.is_primary) || profile.photos?.[0];
  const age = calculateAge(profile.date_of_birth);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) onSwipe("right");
    else if (info.offset.x < -100) onSwipe("left");
    else if (info.offset.y < -100) onSwipe("up");
  };

  const exitX = exitDirection === "right" ? 500 : exitDirection === "left" ? -500 : 0;
  const exitY = exitDirection === "up" ? -600 : 0;

  return (
    <motion.div
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      style={{ x, y, rotate }}
      initial={{ scale: 1, opacity: 1 }}
      exit={{ x: exitX, y: exitY, opacity: 0, transition: { duration: 0.3 } }}
      className="absolute inset-0 rounded-3xl overflow-hidden bg-card shadow-2xl cursor-grab active:cursor-grabbing touch-none"
    >
      <img src={photo?.photo_url || "/placeholder.svg"} alt={profile.display_name} className="w-full h-full object-cover" />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

      {/* LIKE stamp */}
      <motion.div style={{ opacity: likeOpacity }}
        className="absolute top-8 left-6 z-20 px-4 py-2 rounded-xl border-4 border-green-500 rotate-[-15deg]">
        <span className="text-green-500 text-3xl font-black tracking-wider">LIKE</span>
      </motion.div>

      {/* NOPE stamp */}
      <motion.div style={{ opacity: nopeOpacity }}
        className="absolute top-8 right-6 z-20 px-4 py-2 rounded-xl border-4 border-destructive rotate-[15deg]">
        <span className="text-destructive text-3xl font-black tracking-wider">NOPE</span>
      </motion.div>

      {/* SUPER LIKE stamp */}
      <motion.div style={{ opacity: superOpacity }}
        className="absolute bottom-32 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl border-4 border-tertiary">
        <span className="text-tertiary text-2xl font-black tracking-wider">SUPER LIKE</span>
      </motion.div>

      {/* Profile info overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
        {/* Match score */}
        {profile.matchScore && profile.matchScore > 70 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-bold text-primary">{profile.matchScore}% Match</span>
          </div>
        )}
        
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-white font-display text-2xl font-bold">{profile.display_name}, {age}</h2>
          {profile.is_verified && (
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
          )}
        </div>

        {profile.location_city && (
          <div className="flex items-center gap-1 mb-3">
            <MapPin className="h-3.5 w-3.5 text-white/60" />
            <span className="text-white/60 text-sm">{profile.location_city}</span>
            {profile.distance_km && <span className="text-white/40 text-sm">· {profile.distance_km}km</span>}
          </div>
        )}

        {profile.bio && (
          <p className="text-white/70 text-sm mb-3 line-clamp-2">{profile.bio}</p>
        )}

        {/* Looking for */}
        {profile.looking_for && profile.looking_for.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <Heart className="h-3 w-3 text-secondary" />
            <span className="text-white/60 text-xs capitalize">{profile.looking_for[0].replace('_', ' ')}</span>
          </div>
        )}

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.slice(0, 4).map(interest => (
              <span key={interest.id} className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-xs font-medium">
                {interest.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default Discover;
