import { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronDown, MapPin, Briefcase, GraduationCap, BadgeCheck, 
  Heart, Star, X, Share2, Flag, Music, Instagram, Ruler,
  Target, Clock, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DiscoveryProfile } from "@/hooks/useDiscovery";

type SwipeProfile = DiscoveryProfile;

interface ExpandedSwipeProfileProps {
  profile: SwipeProfile;
  isExpanded: boolean;
  onClose: () => void;
  onLike: () => void;
  onPass: () => void;
  onSuperLike: () => void;
  calculateAge: (dob: string) => number;
}

export function ExpandedSwipeProfile({ 
  profile, 
  isExpanded, 
  onClose, 
  onLike, 
  onPass, 
  onSuperLike,
  calculateAge 
}: ExpandedSwipeProfileProps) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const photoCount = profile.photos?.length || 1;
  const photos = profile.photos || [];

  // Get distance - handle both real and demo profiles
  const distance = (profile as any).distance_km || Math.floor(Math.random() * 20) + 1;
  
  // Get looking_for
  const lookingFor = (profile as any).looking_for || [];
  
  // Get last_active
  const lastActive = "Recently active";

  // Format height for display
  const formatHeight = (heightCm: number | null) => {
    if (!heightCm) return null;
    const feet = Math.floor(heightCm / 30.48);
    const inches = Math.round((heightCm % 30.48) / 2.54);
    return `${feet}'${inches}" (${heightCm}cm)`;
  };

  const handlePhotoTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const width = rect.width;
    
    if (tapX < width * 0.33 && currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
    } else if (tapX > width * 0.66 && currentPhotoIndex < photoCount - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
    }
  };

  return (
    <AnimatePresence>
      {isExpanded && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 30,
            mass: 0.8
          }}
          className="fixed inset-0 z-[60] bg-background overflow-hidden"
        >
          {/* Scrollable Content */}
          <div 
            ref={scrollRef}
            className="h-full overflow-y-auto overscroll-contain"
          >
            {/* Photo Gallery */}
            <div className="relative w-full aspect-[3/4] bg-muted">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
                style={{ marginTop: "env(safe-area-inset-top)" }}
              >
                <ChevronDown className="h-6 w-6 text-white" />
              </button>

              {/* Photo Indicators */}
              {photoCount > 1 && (
                <div className="absolute top-4 left-4 right-16 flex gap-1 z-20" style={{ marginTop: "env(safe-area-inset-top)" }}>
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

              {/* Photo */}
              <motion.img
                key={currentPhotoIndex}
                src={photos[currentPhotoIndex]?.photo_url || "/placeholder.svg"}
                alt={profile.display_name}
                className="w-full h-full object-cover"
                onClick={handlePhotoTap}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Profile Info */}
            <div className="relative -mt-20 px-4 pb-32">
              {/* Name & Age */}
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-foreground">
                  {profile.display_name}
                </h1>
                <span className="text-3xl font-light text-foreground">
                  {calculateAge(profile.date_of_birth)}
                </span>
                {profile.is_verified && (
                  <BadgeCheck className="h-7 w-7 text-tertiary fill-tertiary/30" />
                )}
              </div>

              {/* Location & Distance */}
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{profile.location_city || "Nearby"}</span>
                <span className="text-sm">• {distance} km away</span>
              </div>

              {/* Activity Status */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
                  <Clock className="h-3.5 w-3.5 text-success" />
                  <span className="text-xs font-medium text-success">{lastActive}</span>
                </div>
              </div>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 gap-2 mb-6">
                {profile.occupation && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted">
                    <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm truncate">{profile.occupation}</span>
                  </div>
                )}
                {profile.education && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted">
                    <GraduationCap className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm truncate">{profile.education}</span>
                  </div>
                )}
                {profile.height_cm && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted">
                    <Ruler className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm">{formatHeight(profile.height_cm)}</span>
                  </div>
                )}
              </div>

              {/* Looking For Section */}
              {lookingFor.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Looking for</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {lookingFor.map((item: string, index: number) => (
                      <span 
                        key={index}
                        className="px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium border border-secondary/20"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio Section */}
              {profile.bio && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">About {profile.display_name}</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
                </div>
              )}

              {/* Interests */}
              {profile.interests && profile.interests.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Heart className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Interests</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest) => (
                      <span 
                        key={interest.id}
                        className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium"
                      >
                        {interest.icon && <span className="mr-1">{interest.icon}</span>}
                        {interest.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Photos Grid */}
              {photos.length > 1 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-foreground mb-3">More photos</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {photos.slice(0, 6).map((photo, index) => (
                      <button
                        key={photo.id}
                        onClick={() => setCurrentPhotoIndex(index)}
                        className={`aspect-square rounded-xl overflow-hidden ${
                          currentPhotoIndex === index ? "ring-2 ring-primary" : ""
                        }`}
                      >
                        <img
                          src={photo.photo_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Links */}
              <div className="flex gap-3 mb-6">
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors">
                  <Instagram className="h-4 w-4" />
                  <span className="text-sm">Instagram</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors">
                  <Music className="h-4 w-4" />
                  <span className="text-sm">Spotify</span>
                </button>
              </div>

              {/* Report/Share */}
              <div className="flex items-center justify-center gap-4 pt-4 border-t border-border">
                <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                  <Share2 className="h-4 w-4" />
                  <span className="text-sm">Share</span>
                </button>
                <button className="flex items-center gap-2 text-muted-foreground hover:text-destructive transition-colors">
                  <Flag className="h-4 w-4" />
                  <span className="text-sm">Report</span>
                </button>
              </div>
            </div>
          </div>

          {/* Fixed Action Bar */}
          <div 
            className="fixed bottom-0 left-0 right-0 px-6 py-4 bg-gradient-to-t from-background via-background to-transparent"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-center justify-center gap-6">
              {/* Nope */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onPass}
                className="w-14 h-14 rounded-full bg-background border-2 border-destructive/30 flex items-center justify-center shadow-lg"
              >
                <X className="h-7 w-7 text-destructive" strokeWidth={3} />
              </motion.button>

              {/* Super Like */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onSuperLike}
                className="w-12 h-12 rounded-full bg-background border-2 border-tertiary/30 flex items-center justify-center shadow-lg"
              >
                <Star className="h-6 w-6 text-tertiary fill-tertiary" />
              </motion.button>

              {/* Like */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onLike}
                className="w-14 h-14 rounded-full bg-background border-2 border-success/30 flex items-center justify-center shadow-lg"
              >
                <Heart className="h-7 w-7 text-success fill-success" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
