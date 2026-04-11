import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Settings, Crown, Loader2, Coins, Edit, Heart,
  LogOut, ChevronRight, MapPin, Briefcase, GraduationCap, Sparkles,
  Camera, Shield, Eye, Wallet, Check
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUserPhotos, useUserInterests, useInterests } from "@/hooks/useProfile";
import { useRealTimeProfile } from "@/hooks/useRealTimeProfile";
import { useCredits } from "@/hooks/useCredits";
import { useMatches, useLikes } from "@/hooks/useDiscovery";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: photos } = useUserPhotos();
  const { data: userInterests } = useUserInterests();
  const { data: allInterests } = useInterests();
  const { stats } = useRealTimeProfile();
  const { balance: coinBalance } = useCredits();
  const { data: matches } = useMatches();
  const { data: likesData } = useLikes();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/");
    } catch {
      toast({ title: "Error signing out", variant: "destructive" });
    } finally {
      setIsSigningOut(false);
    }
  };

  const userInterestNames = userInterests?.map(ui => {
    const interest = allInterests?.find(i => i.id === ui.interest_id);
    return interest ? { ...interest } : null;
  }).filter(Boolean) || [];

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  if (profileLoading) {
    return (
      <div className="page-container items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-container items-center justify-center px-6 text-center">
        {/* Empty profile SVG */}
        <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="mb-6 opacity-50">
          <circle cx="50" cy="36" r="16" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
          <path d="M22 82c0-15.464 12.536-28 28-28s28 12.536 28 28" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M70 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="hsl(var(--primary) / 0.3)" />
        </svg>
        <h2 className="text-lg font-semibold text-foreground mb-1">Set up your profile</h2>
        <p className="text-sm text-muted-foreground/60 mb-5">Complete your profile to start matching</p>
        <button onClick={() => navigate("/onboarding")} className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium">
          Get Started
        </button>
      </div>
    );
  }

  const primaryPhoto = photos?.find(p => p.is_primary) || photos?.[0];
  const allPhotos = photos || [];
  const age = calculateAge(profile.date_of_birth);
  const matchCount = matches?.length || 0;
  const likesCount = likesData?.count || 0;

  const statItems = [
    { label: "Coins", value: coinBalance, icon: Coins, color: "text-amber-400", action: () => navigate("/buy-coins") },
    { label: "Likes", value: likesCount, icon: Heart, color: "text-primary", action: () => navigate("/likes") },
    { label: "Matches", value: matchCount, icon: Sparkles, color: "text-secondary", action: () => navigate("/messages") },
    { label: "Views", value: stats?.profileViews || 0, icon: Eye, color: "text-tertiary", action: () => {} },
  ];

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Hero — Cleaner, lighter overlay */}
        <div className="relative h-[44vh] min-h-[320px]">
          <img
            src={primaryPhoto?.photo_url || "/placeholder.svg"}
            alt={profile.display_name}
            className="w-full h-full object-cover"
          />
          {/* Lighter gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

          {/* Top Buttons — thinner, glass */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/settings")}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-black/20 backdrop-blur-md">
              <Settings className="h-[18px] w-[18px] text-white/90" strokeWidth={1.5} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/premium")}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-black/20 backdrop-blur-md">
              <Crown className="h-[18px] w-[18px] text-amber-300" strokeWidth={1.5} />
            </motion.button>
          </div>

          {/* Name + Info */}
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-white tracking-tight">{profile.display_name}, {age}</h1>
              {profile.is_verified && (
                <div className="w-5 h-5 rounded-full bg-primary/90 flex items-center justify-center">
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 text-white/60 text-[13px]">
              {profile.location_city && (
              <span className="flex items-center gap-1 text-foreground/60">
                  <MapPin className="h-3 w-3" strokeWidth={1.5} /> {profile.location_city}
                </span>
              )}
              {profile.occupation && (
                <span className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3" strokeWidth={1.5} /> {profile.occupation}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex justify-center gap-3 -mt-5 relative z-10 px-6">
          {[
            { icon: Edit, label: "Edit", action: () => navigate("/edit-profile") },
            { icon: Camera, label: "Photos", action: () => navigate("/edit-profile") },
            { icon: Shield, label: "Verify", action: () => navigate("/verification") },
          ].map(btn => (
            <motion.button
              key={btn.label}
              whileTap={{ scale: 0.9 }}
              onClick={btn.action}
              className="flex flex-col items-center gap-1"
            >
              <div className="w-11 h-11 rounded-full flex items-center justify-center bg-card border border-border/30 shadow-sm">
                <btn.icon className="h-[18px] w-[18px] text-foreground/70" strokeWidth={1.5} />
              </div>
              <span className="text-[10px] text-muted-foreground/60 font-medium">{btn.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Stats — Ultra minimal grid */}
        <div className="px-6 mt-5">
          <div className="grid grid-cols-4 gap-2">
            {statItems.map(stat => (
              <motion.button
                key={stat.label}
                whileTap={{ scale: 0.95 }}
                onClick={stat.action}
                className="flex flex-col items-center py-3 rounded-2xl bg-card/50 border border-border/20"
              >
                <stat.icon className={`h-4 w-4 ${stat.color} mb-1`} strokeWidth={1.5} />
                <span className="text-lg font-bold text-foreground leading-none">{stat.value}</span>
                <span className="text-[9px] text-muted-foreground/50 mt-0.5 font-medium">{stat.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div className="px-6 mt-6">
          <span className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-widest">About</span>
          <div className="mt-2">
            {profile.bio ? (
              <p className="text-sm text-foreground/70 leading-relaxed">{profile.bio}</p>
            ) : (
              <button onClick={() => navigate("/edit-profile")} className="text-sm text-primary font-medium">
                Add a bio →
              </button>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-wrap gap-2 mt-3">
            {profile.occupation && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-muted/20 text-foreground/60">
                <Briefcase className="h-3 w-3" strokeWidth={1.5} /> {profile.occupation}
              </span>
            )}
            {profile.education && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-muted/20 text-foreground/60">
                <GraduationCap className="h-3 w-3" strokeWidth={1.5} /> {profile.education}
              </span>
            )}
            {profile.height_cm && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-muted/20 text-foreground/60">
                📏 {profile.height_cm}cm
              </span>
            )}
          </div>
        </div>

        {/* Interests */}
        {userInterestNames.length > 0 && (
          <div className="px-6 mt-6">
            <span className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Interests</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {userInterestNames.map((interest: any, i: number) => (
                <motion.span
                  key={interest.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-primary/8 text-primary/80 border border-primary/10"
                >
                  {interest.icon && <span className="mr-0.5">{interest.icon}</span>}
                  {interest.name}
                </motion.span>
              ))}
            </div>
          </div>
        )}

        {/* Relationship Intent */}
        {(profile.relationship_intent || []).length > 0 && (
          <div className="px-6 mt-6">
            <span className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Looking For</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(profile.relationship_intent || []).map((intent: string) => (
                <span key={intent} className="px-3 py-1.5 rounded-full text-xs font-medium bg-secondary/10 text-secondary capitalize border border-secondary/15">
                  {intent.replace("_", " ")}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Photo Grid — Clean masonry */}
        {allPhotos.length > 1 && (
          <div className="px-6 mt-6">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Photos</span>
              <button onClick={() => navigate("/edit-profile")} className="text-[11px] text-primary font-medium">
                Manage
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {allPhotos.slice(0, 6).map((photo, i) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`overflow-hidden rounded-xl ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-[3/4]"}`}
                >
                  <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Links — clean list */}
        <div className="px-6 mt-8 space-y-1.5">
          {[
            { icon: Wallet, label: "My Earnings", desc: "Withdraw your coins", action: () => navigate("/earnings"), gradient: false },
            { icon: Sparkles, label: "AI Coach", desc: "Get profile tips", action: () => navigate("/ai-assistant"), gradient: false },
            { icon: Shield, label: profile.is_verified ? "Verified ✓" : "Get Verified", desc: profile.is_verified ? "Your profile is verified" : "Build trust with verification", action: () => navigate("/verification"), gradient: false },
          ].map(link => (
            <motion.button
              key={link.label}
              whileTap={{ scale: 0.98 }}
              onClick={link.action}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-card/30 border border-border/15 text-left hover:bg-muted/20 transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-muted/30 flex items-center justify-center shrink-0">
                <link.icon className="h-[18px] w-[18px] text-foreground/50" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground">{link.label}</h3>
                <p className="text-[11px] text-muted-foreground/50">{link.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" strokeWidth={1.5} />
            </motion.button>
          ))}
        </div>

        {/* Sign Out */}
        <div className="px-6 mt-8 mb-4">
          <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="w-full py-3 rounded-2xl text-sm font-medium text-destructive/60 hover:bg-destructive/5 transition-colors"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin mx-auto" />
            ) : (
              <span className="flex items-center justify-center gap-2">
                <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign Out
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
