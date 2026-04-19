import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Settings, Crown, Loader2, Coins, Edit, Heart, LogOut, ChevronRight,
  MapPin, Briefcase, GraduationCap, Sparkles, Camera, Shield, Eye,
  Wallet, Check, Share2, Award, Zap, Star, TrendingUp,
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
        <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ background: "var(--gradient-hero)" }}>
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5" style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
          <Sparkles className="h-9 w-9 text-white" strokeWidth={2} />
        </div>
        <h2 className="text-lg font-bold text-white mb-1">Set up your profile</h2>
        <p className="text-sm text-white/55 mb-5">Complete your profile to start matching</p>
        <button onClick={() => navigate("/onboarding")} className="px-6 py-3 rounded-full text-white text-sm font-bold" style={{ background: "var(--gradient-primary)" }}>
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
  const profileViews = stats?.profileViews || 0;

  // Profile completion
  const completion = (() => {
    let score = 0;
    if (profile.bio) score += 20;
    if (allPhotos.length >= 3) score += 25;
    if (profile.occupation) score += 15;
    if (profile.education) score += 10;
    if (userInterestNames.length >= 3) score += 15;
    if (profile.is_verified) score += 15;
    return Math.min(score, 100);
  })();

  const stats4 = [
    { label: "Coins", value: coinBalance, icon: Coins, color: "text-gold", action: () => navigate("/buy-coins") },
    { label: "Likes", value: likesCount, icon: Heart, color: "text-primary", action: () => navigate("/likes") },
    { label: "Matches", value: matchCount, icon: Sparkles, color: "text-secondary", action: () => navigate("/messages") },
    { label: "Views", value: profileViews, icon: Eye, color: "text-tertiary", action: () => {} },
  ];

  return (
    <div className="min-h-screen pb-28" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      {/* HERO — full-screen photo */}
      <div className="relative h-[58vh] min-h-[440px] overflow-hidden">
        <img src={primaryPhoto?.photo_url || "/placeholder.svg"} alt={profile.display_name} className="absolute inset-0 w-full h-full object-cover" />
        {/* Strong bottom gradient */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 30%, hsla(265, 30%, 5%, 0.6) 65%, hsla(260, 30%, 4%, 1) 100%)" }} />

        {/* Top buttons */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 z-10" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/settings")} className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-xl border border-white/10 flex items-center justify-center">
            <Settings className="h-[18px] w-[18px] text-white" strokeWidth={2} />
          </motion.button>
          <div className="flex items-center gap-2">
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/referrals")} className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-xl border border-white/10 flex items-center justify-center">
              <Share2 className="h-[18px] w-[18px] text-white" strokeWidth={2} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/premium")} className="px-4 h-10 rounded-full flex items-center gap-1.5" style={{ background: "var(--gradient-gold)", boxShadow: "0 6px 20px hsla(45, 95%, 55%, 0.4)" }}>
              <Crown className="h-4 w-4 text-gold-foreground" strokeWidth={2.4} />
              <span className="text-[12px] font-bold text-gold-foreground">PLUS</span>
            </motion.button>
          </div>
        </div>

        {/* Photo dots */}
        {allPhotos.length > 1 && (
          <div className="absolute top-[calc(env(safe-area-inset-top)+64px)] left-0 right-0 flex justify-center gap-1 z-10">
            {allPhotos.slice(0, 6).map((_, i) => (
              <div key={i} className={`h-1 rounded-full transition-all ${i === 0 ? "w-6 bg-white" : "w-1 bg-white/40"}`} />
            ))}
          </div>
        )}

        {/* Name + verification */}
        <div className="absolute bottom-6 left-6 right-6 z-10">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-[32px] font-bold text-white tracking-tight leading-none">{profile.display_name}</h1>
            <span className="text-[26px] font-light text-white/85">{age}</span>
            {profile.is_verified && (
              <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "var(--gradient-primary)", boxShadow: "0 0 14px hsl(var(--primary) / 0.6)" }}>
                <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 text-white/75 text-[13px]">
            {profile.location_city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" strokeWidth={2} /> {profile.location_city}
              </span>
            )}
            {profile.occupation && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" strokeWidth={2} /> {profile.occupation}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons floating over fade */}
      <div className="px-6 -mt-3 relative z-20">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Edit, label: "Edit", action: () => navigate("/edit-profile") },
            { icon: Camera, label: "Photos", action: () => navigate("/edit-profile") },
            { icon: Shield, label: profile.is_verified ? "Verified" : "Verify", action: () => navigate("/verification"), accent: !profile.is_verified },
          ].map(btn => (
            <motion.button
              key={btn.label}
              whileTap={{ scale: 0.95 }}
              onClick={btn.action}
              className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10"
              style={btn.accent ? { background: "var(--gradient-primary)", boxShadow: "0 8px 22px hsl(var(--primary) / 0.35)" } : undefined}
            >
              <btn.icon className={`h-4 w-4 ${btn.accent ? "text-white" : "text-white/85"}`} strokeWidth={2} />
              <span className={`text-[13px] font-semibold ${btn.accent ? "text-white" : "text-white/85"}`}>{btn.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Profile completion ring */}
      {completion < 100 && (
        <motion.button
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/edit-profile")}
          className="mx-6 mt-4 w-[calc(100%-3rem)] flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10"
        >
          <div className="relative w-12 h-12 shrink-0">
            <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
              <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
              <circle cx="24" cy="24" r="20" fill="none" stroke="url(#g)" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${(completion / 100) * 125.66} 125.66`} />
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--tertiary))" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white">{completion}%</span>
          </div>
          <div className="flex-1 text-left">
            <p className="text-[14px] font-semibold text-white">Boost your profile</p>
            <p className="text-[11px] text-white/55">Complete it to get more matches</p>
          </div>
          <ChevronRight className="h-4 w-4 text-white/40" strokeWidth={2} />
        </motion.button>
      )}

      {/* Stats grid */}
      <div className="px-6 mt-4">
        <div className="grid grid-cols-4 gap-2">
          {stats4.map(stat => (
            <motion.button
              key={stat.label}
              whileTap={{ scale: 0.95 }}
              onClick={stat.action}
              className="flex flex-col items-center py-3.5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/8"
            >
              <stat.icon className={`h-4 w-4 ${stat.color} mb-1.5`} strokeWidth={2} />
              <span className="text-[18px] font-bold text-white leading-none">{stat.value}</span>
              <span className="text-[10px] text-white/45 mt-1 font-medium">{stat.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Bio */}
      <div className="px-6 mt-7">
        <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] mb-3">About</h2>
        {profile.bio ? (
          <p className="text-[14px] text-white/80 leading-relaxed">{profile.bio}</p>
        ) : (
          <button onClick={() => navigate("/edit-profile")} className="text-[13px] text-primary font-semibold">+ Add a bio</button>
        )}

        {/* Detail pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {profile.occupation && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-white/[0.05] text-white/75 border border-white/8">
              <Briefcase className="h-3 w-3" strokeWidth={2} /> {profile.occupation}
            </span>
          )}
          {profile.education && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-white/[0.05] text-white/75 border border-white/8">
              <GraduationCap className="h-3 w-3" strokeWidth={2} /> {profile.education}
            </span>
          )}
          {profile.height_cm && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium bg-white/[0.05] text-white/75 border border-white/8">
              📏 {profile.height_cm}cm
            </span>
          )}
        </div>
      </div>

      {/* Interests */}
      {userInterestNames.length > 0 && (
        <div className="px-6 mt-7">
          <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] mb-3">Interests</h2>
          <div className="flex flex-wrap gap-2">
            {userInterestNames.map((interest: any, i: number) => (
              <motion.span
                key={interest.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                className="px-3.5 py-2 rounded-full text-[12px] font-semibold text-white/95"
                style={{ background: "linear-gradient(135deg, hsl(320 85% 62% / 0.15), hsl(275 80% 60% / 0.15))", border: "1px solid hsl(320 85% 62% / 0.25)" }}
              >
                {interest.icon && <span className="mr-1">{interest.icon}</span>}
                {interest.name}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {/* Looking for */}
      {(profile.relationship_intent || []).length > 0 && (
        <div className="px-6 mt-7">
          <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] mb-3">Looking For</h2>
          <div className="flex flex-wrap gap-2">
            {(profile.relationship_intent || []).map((intent: string) => (
              <span key={intent} className="px-3.5 py-2 rounded-full text-[12px] font-semibold capitalize text-white/95"
                style={{ background: "linear-gradient(135deg, hsl(15 90% 60% / 0.15), hsl(320 85% 62% / 0.12))", border: "1px solid hsl(15 90% 60% / 0.25)" }}>
                {intent.replace("_", " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      <div className="px-6 mt-7">
        <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] mb-3">Achievements</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Award, label: "First Match", unlocked: matchCount >= 1, color: "hsl(45 95% 55%)" },
            { icon: Zap, label: "10 Likes", unlocked: likesCount >= 10, color: "hsl(320 85% 62%)" },
            { icon: Star, label: "Verified", unlocked: !!profile.is_verified, color: "hsl(275 80% 60%)" },
            { icon: TrendingUp, label: "Popular", unlocked: profileViews >= 50, color: "hsl(15 90% 60%)" },
            { icon: Heart, label: "Active", unlocked: !!profile.last_active_at, color: "hsl(155 65% 48%)" },
            { icon: Crown, label: "Premium", unlocked: profile.subscription_tier !== "free", color: "hsl(45 95% 55%)" },
          ].map((a, i) => (
            <motion.div
              key={a.label}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
              className="flex flex-col items-center py-3 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/8"
              style={a.unlocked ? { borderColor: `${a.color.replace(")", " / 0.3)")}` } : undefined}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-1.5"
                style={{ background: a.unlocked ? `${a.color.replace(")", " / 0.18)")}` : "hsl(var(--muted) / 0.3)" }}>
                <a.icon className="h-4 w-4" strokeWidth={2} style={{ color: a.unlocked ? a.color : "hsl(var(--muted-foreground) / 0.4)" }} />
              </div>
              <span className={`text-[10px] font-semibold text-center ${a.unlocked ? "text-white/85" : "text-white/35"}`}>{a.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Photo gallery */}
      {allPhotos.length > 1 && (
        <div className="px-6 mt-7">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em]">Photos</h2>
            <button onClick={() => navigate("/edit-profile")} className="text-[12px] text-primary font-semibold">Manage</button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {allPhotos.slice(0, 9).map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
                className="aspect-[3/4] overflow-hidden rounded-2xl border border-white/5"
              >
                <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="px-6 mt-7 space-y-2">
        {[
          { icon: Wallet, label: "My Earnings", desc: "Withdraw your coins", action: () => navigate("/earnings") },
          { icon: Sparkles, label: "AI Coach", desc: "Get profile tips", action: () => navigate("/ai-assistant") },
          { icon: Shield, label: "Safety Center", desc: "Stay safe while meeting", action: () => navigate("/safety") },
        ].map(link => (
          <motion.button
            key={link.label}
            whileTap={{ scale: 0.98 }}
            onClick={link.action}
            className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/8 text-left"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg, hsl(320 85% 62% / 0.15), hsl(275 80% 60% / 0.1))" }}>
              <link.icon className="h-[18px] w-[18px] text-white/85" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-semibold text-white">{link.label}</h3>
              <p className="text-[11px] text-white/45">{link.desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/30 shrink-0" strokeWidth={2} />
          </motion.button>
        ))}
      </div>

      {/* Sign out */}
      <div className="px-6 mt-7">
        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="w-full py-3.5 rounded-2xl text-[14px] font-semibold text-destructive/80 bg-destructive/8 border border-destructive/15"
        >
          {isSigningOut ? (
            <Loader2 className="h-4 w-4 animate-spin mx-auto" />
          ) : (
            <span className="flex items-center justify-center gap-2">
              <LogOut className="h-4 w-4" strokeWidth={2} /> Sign Out
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default Profile;
