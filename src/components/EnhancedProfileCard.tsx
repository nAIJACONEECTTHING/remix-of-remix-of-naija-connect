import { useState, useRef } from "react";
import { motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { MapPin, CheckCircle2, ChevronUp, Briefcase, GraduationCap, Heart, Users, Sparkles, Zap } from "lucide-react";
import { DiscoveryProfile } from "@/hooks/useDiscovery";
import { ExpandedProfile } from "./ExpandedProfile";
import { RelationshipIntent } from "@/hooks/useProfile";

const intentLabels: Record<RelationshipIntent, { label: string; icon: any; color: string }> = {
  casual: { label: "Casual", icon: Sparkles, color: "bg-cyan-500/20 text-cyan-400" },
  serious: { label: "Serious", icon: Heart, color: "bg-pink-500/20 text-pink-400" },
  long_term: { label: "Long-term", icon: Heart, color: "bg-secondary/20 text-secondary" },
  friendship: { label: "Friends", icon: Users, color: "bg-green-500/20 text-green-400" },
  networking: { label: "Network", icon: Briefcase, color: "bg-blue-500/20 text-blue-400" },
};

interface EnhancedProfileCardProps {
  profile: DiscoveryProfile;
  onSwipe: (direction: "left" | "right" | "up") => void;
  isTop?: boolean;
}

export function EnhancedProfileCard({ profile, onSwipe, isTop = false }: EnhancedProfileCardProps) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showExpanded, setShowExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const likeOpacity = useTransform(x, [0, 100], [0, 0.9]);
  const likeRotate = useTransform(x, [0, 100], [0, -12]);
  const nopeOpacity = useTransform(x, [-100, 0], [0.9, 0]);
  const nopeRotate = useTransform(x, [-100, 0], [12, 0]);
  const superlikeOpacity = useTransform(y, [-100, 0], [0.9, 0]);

  const photos = profile.photos || [];
  const currentPhoto = photos[currentPhotoIndex]?.photo_url || "/placeholder.svg";

  const handleDragEnd = (event: any, info: PanInfo) => {
    if (info.offset.x > 100) onSwipe("right");
    else if (info.offset.x < -100) onSwipe("left");
    else if (info.offset.y < -80) onSwipe("up");
  };

  const handleTap = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const tapY = e.clientY - rect.top;

    if (tapY > rect.height * 0.7) { setShowExpanded(true); return; }
    if (tapX < rect.width / 3) { setCurrentPhotoIndex(prev => Math.max(0, prev - 1)); return; }
    if (tapX > (rect.width * 2) / 3) { setCurrentPhotoIndex(prev => Math.min(photos.length - 1, prev + 1)); }
  };

  const calculateAge = (dob: string) => {
    const birth = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--;
    return age;
  };

  const age = calculateAge(profile.date_of_birth);
  const matchScore = profile.matchScore;

  if (showExpanded) {
    return (
      <ExpandedProfile
        profile={profile} isOpen={true}
        onClose={() => setShowExpanded(false)}
        onLike={() => { onSwipe("right"); setShowExpanded(false); }}
        onSuperLike={() => { onSwipe("up"); setShowExpanded(false); }}
        onPass={() => { onSwipe("left"); setShowExpanded(false); }}
        onReport={() => {}} onBlock={() => {}}
      />
    );
  }

  return (
    <motion.div
      ref={cardRef}
      className="swipe-card cursor-grab active:cursor-grabbing select-none"
      style={{ x, y, rotate, zIndex: isTop ? 10 : 0, width: "88%", maxWidth: "420px", height: "70vh", borderRadius: "18px", boxShadow: "0 12px 30px rgba(15,15,15,0.18)" }}
      drag={isTop} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} dragElastic={0.9}
      onDragEnd={handleDragEnd} onClick={handleTap} whileTap={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
    >
      <div className="profile-card h-full w-full relative overflow-hidden rounded-[18px]">
        {/* Photo indicators */}
        {photos.length > 1 && (
          <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
            {photos.map((_, idx) => (
              <div key={idx} className={`h-1 flex-1 rounded-full transition-all ${idx === currentPhotoIndex ? "bg-white" : "bg-white/40"}`} />
            ))}
          </div>
        )}

        <img src={currentPhoto} alt={profile.display_name} className="h-full w-full object-cover" draggable={false} />

        {/* Match Score Badge */}
        {matchScore !== undefined && matchScore > 0 && (
          <div className="absolute top-3 right-3 z-20">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg backdrop-blur-md border ${
              matchScore >= 70 ? "bg-success/20 border-success/30 text-success" :
              matchScore >= 40 ? "bg-primary/20 border-primary/30 text-primary" :
              "bg-muted/40 border-white/10 text-white/60"
            }`}>
              <Zap className="w-3 h-3" />
              <span className="text-[11px] font-bold">{matchScore}%</span>
            </div>
          </div>
        )}

        {/* LIKE Stamp */}
        <motion.div className="absolute top-8 right-8 px-6 py-3 rounded-lg border-4"
          style={{ opacity: likeOpacity, rotate: likeRotate, borderColor: "#00C853", backgroundColor: "rgba(0, 200, 83, 0.2)" }}>
          <span className="text-[28px] font-bold" style={{ color: "#00C853" }}>LIKE</span>
        </motion.div>

        {/* NOPE Stamp */}
        <motion.div className="absolute top-8 left-8 px-6 py-3 rounded-lg border-4"
          style={{ opacity: nopeOpacity, rotate: nopeRotate, borderColor: "#D32F2F", backgroundColor: "rgba(211, 47, 47, 0.2)" }}>
          <span className="text-[28px] font-bold" style={{ color: "#D32F2F" }}>NOPE</span>
        </motion.div>

        {/* SUPER LIKE Stamp */}
        <motion.div className="absolute top-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg border-4 border-primary bg-primary/20"
          style={{ opacity: superlikeOpacity }}>
          <span className="text-[28px] font-bold text-primary">SUPER LIKE</span>
        </motion.div>

        {/* Expand hint */}
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
            className="flex flex-col items-center text-white/50">
            <ChevronUp className="h-5 w-5" />
            <span className="text-[11px]">Tap for more</span>
          </motion.div>
        </div>

        {/* Profile Info */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-background via-background/80 to-transparent">
          <div className="flex items-center gap-2 mb-1.5">
            <h2 className="font-display text-2xl font-bold text-foreground">
              {profile.display_name}, {age}
            </h2>
            {profile.is_verified && <CheckCircle2 className="h-5 w-5 text-primary fill-primary/20" />}
          </div>

          <div className="flex items-center gap-1 text-muted-foreground mb-2.5">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-sm">
              {profile.location_city || "Nearby"}
              {profile.distance_km && ` • ${profile.distance_km}km`}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {profile.occupation && (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-muted/70 rounded-lg text-[11px] text-foreground">
                <Briefcase className="h-3 w-3" />{profile.occupation}
              </span>
            )}
            {profile.education && (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-muted/70 rounded-lg text-[11px] text-foreground">
                <GraduationCap className="h-3 w-3" />{profile.education}
              </span>
            )}
          </div>

          {profile.bio && <p className="text-foreground/70 text-sm mb-2.5 line-clamp-2">{profile.bio}</p>}

          {profile.relationship_intent && profile.relationship_intent.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2.5">
              {profile.relationship_intent.map(intent => {
                const config = intentLabels[intent as RelationshipIntent];
                if (!config) return null;
                const IconComponent = config.icon;
                return (
                  <span key={intent} className={`px-2 py-0.5 rounded-lg text-[11px] font-medium flex items-center gap-1 ${config.color}`}>
                    <IconComponent className="h-3 w-3" />{config.label}
                  </span>
                );
              })}
            </div>
          )}

          {profile.interests && profile.interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.slice(0, 4).map(interest => (
                <span key={interest.id} className="interest-tag">
                  {interest.icon && <span className="mr-0.5">{interest.icon}</span>}
                  {interest.name}
                </span>
              ))}
              {profile.interests.length > 4 && (
                <span className="interest-tag bg-primary/20 text-primary">+{profile.interests.length - 4}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
