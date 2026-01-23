import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Zap, 
  X, 
  Heart, 
  HelpCircle, 
  ArrowLeft,
  Star,
  MapPin,
  Shield,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useDemoMode } from "@/hooks/useDemoMode";
import { useDiscoveryProfiles } from "@/hooks/useDiscovery";
import { MatchModal } from "@/components/MatchModal";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";

const DAILY_ENCOUNTER_LIMIT = 50;

// Unified profile type for rendering
interface QuickMatchProfile {
  id: string;
  display_name: string;
  age: number;
  photo_url: string;
  distance: string;
  is_verified: boolean;
  interests: string[];
}

export default function QuickMatch() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: realProfiles, isLoading } = useDiscoveryProfiles();
  const { data: myProfile } = useProfile();
  const { data: myPhotos } = useUserPhotos();
  const demoMode = useDemoMode();
  
  const [encounterCount, setEncounterCount] = useState(0);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<QuickMatchProfile | null>(null);
  const [lastAction, setLastAction] = useState<"yes" | "no" | "maybe" | null>(null);

  // Use demo mode if no real profiles
  const useDemo = !user || (!isLoading && (realProfiles?.length || 0) === 0);
  
  // Get current profile in unified format
  const currentProfile: QuickMatchProfile | null = useMemo(() => {
    if (useDemo && demoMode.currentProfile) {
      const p = demoMode.currentProfile;
      const birthYear = new Date(p.date_of_birth).getFullYear();
      const age = new Date().getFullYear() - birthYear;
      return {
        id: p.id,
        display_name: p.display_name,
        age,
        photo_url: p.photos[0]?.photo_url || "/placeholder.svg",
        distance: `${(p.distance_km || Math.random() * 10).toFixed(1)} km`,
        is_verified: p.is_verified,
        interests: p.interests.map(i => i.name),
      };
    }
    
    if (!useDemo && realProfiles && realProfiles.length > 0) {
      const p = realProfiles[encounterCount % realProfiles.length];
      const birthYear = new Date(p.date_of_birth).getFullYear();
      const age = new Date().getFullYear() - birthYear;
      return {
        id: p.user_id,
        display_name: p.display_name,
        age,
        photo_url: p.photos?.[0]?.photo_url || "/placeholder.svg",
        distance: "Nearby",
        is_verified: p.is_verified,
        interests: p.interests?.map(i => i.name) || [],
      };
    }
    
    return null;
  }, [useDemo, demoMode.currentProfile, realProfiles, encounterCount]);

  const handleVote = useCallback((vote: "yes" | "no" | "maybe") => {
    setLastAction(vote);
    
    if (vote === "yes" || vote === "maybe") {
      if (useDemo) {
        const result = demoMode.swipe(vote === "yes" ? "right" : "up");
        if (result.isMatch && currentProfile) {
          setMatchedProfile(currentProfile);
          setShowMatchModal(true);
        }
      }
    } else if (useDemo) {
      demoMode.swipe("left");
    }

    setEncounterCount((prev) => prev + 1);
    
    // Reset action indicator after animation
    setTimeout(() => setLastAction(null), 300);
  }, [useDemo, demoMode, currentProfile]);

  const remainingEncounters = DAILY_ENCOUNTER_LIMIT - encounterCount;
  const progressPercent = (encounterCount / DAILY_ENCOUNTER_LIMIT) * 100;

  const myPhotoUrl = myPhotos?.[0]?.photo_url || "/placeholder.svg";

  if (!currentProfile) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Zap className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">No More Encounters</h2>
        <p className="text-muted-foreground text-center mb-4">
          Come back tomorrow for more quick matches!
        </p>
        <Button onClick={() => navigate("/encounters")}>
          Try Regular Swiping
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 py-3 bg-background/95 backdrop-blur-xl border-b border-border"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          <span className="font-bold text-foreground">Quick Match</span>
        </div>

        <div className="flex items-center gap-1 text-sm">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">{remainingEncounters}</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="px-4 py-2">
        <Progress value={progressPercent} className="h-1.5" />
        <p className="text-xs text-muted-foreground text-center mt-1">
          {encounterCount} of {DAILY_ENCOUNTER_LIMIT} daily encounters
        </p>
      </div>

      {/* Profile Card - Smaller for quick decisions */}
      <div className="flex-1 flex items-center justify-center px-4 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentProfile.id}
            initial={{ scale: 0.9, opacity: 0, rotateY: -15 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              rotateY: 0,
              x: lastAction === "no" ? -100 : lastAction === "yes" ? 100 : 0,
            }}
            exit={{ 
              scale: 0.9, 
              opacity: 0, 
              x: lastAction === "no" ? -200 : lastAction === "yes" ? 200 : 0,
            }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
            className="relative w-full max-w-xs aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Photo */}
            <img
              src={currentProfile.photo_url}
              alt={currentProfile.display_name}
              className="w-full h-full object-cover"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {/* Action overlays */}
            <AnimatePresence>
              {lastAction === "yes" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-emerald-500/30"
                >
                  <Heart className="w-24 h-24 text-emerald-500" fill="currentColor" />
                </motion.div>
              )}
              {lastAction === "no" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-destructive/30"
                >
                  <X className="w-24 h-24 text-destructive" />
                </motion.div>
              )}
              {lastAction === "maybe" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-amber-500/30"
                >
                  <HelpCircle className="w-24 h-24 text-amber-500" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Verified badge */}
            {currentProfile.is_verified && (
              <div className="absolute top-3 right-3 w-7 h-7 bg-sky-500 rounded-full flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
            )}

            {/* Profile info */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-2xl font-bold text-white">
                  {currentProfile.display_name}, {currentProfile.age}
                </h3>
              </div>
              <p className="text-white/80 text-sm flex items-center gap-1 mb-2">
                <MapPin className="w-4 h-4" />
                {currentProfile.distance}
              </p>
              {currentProfile.interests && currentProfile.interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {currentProfile.interests.slice(0, 3).map((interest) => (
                    <Badge 
                      key={interest} 
                      variant="secondary" 
                      className="bg-white/20 text-white text-xs"
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Buttons - 3 options like Badoo */}
      <div 
        className="px-6 py-6 flex items-center justify-center gap-5"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        {/* No Button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => handleVote("no")}
          className="w-16 h-16 rounded-full bg-muted flex items-center justify-center shadow-lg"
        >
          <X className="w-8 h-8 text-destructive" />
        </motion.button>

        {/* Maybe Button (Badoo feature) */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => handleVote("maybe")}
          className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center shadow-lg"
        >
          <HelpCircle className="w-7 h-7 text-amber-500" />
        </motion.button>

        {/* Yes Button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => handleVote("yes")}
          className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
          style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)" }}
        >
          <Heart className="w-8 h-8 text-white" />
        </motion.button>
      </div>

      {/* Match Modal */}
      <MatchModal
        isOpen={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        onSendMessage={() => {
          setShowMatchModal(false);
          navigate("/messages");
        }}
        onKeepSwiping={() => setShowMatchModal(false)}
        matchedUserPhoto={matchedProfile?.photo_url || "/placeholder.svg"}
        matchedUserName={matchedProfile?.display_name || "Someone"}
        currentUserPhoto={myPhotoUrl}
      />
    </div>
  );
}
