import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Settings, Crown, Loader2, Edit, ChevronRight,
  Sparkles, Camera, Shield, Wallet, Check, LogOut, Pencil,
  ImagePlus, MessageSquareQuote, Briefcase, MapPin, Star, Heart, Eye, Users,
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

  const userInterestNames =
    userInterests
      ?.map((ui) => allInterests?.find((i) => i.id === ui.interest_id))
      .filter(Boolean) || [];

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
      <div className="min-h-screen flex items-center justify-center" style={{ background: "hsl(260 30% 4%)" }}>
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ background: "hsl(260 30% 4%)" }}>
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}
        >
          <Sparkles className="h-9 w-9 text-white" strokeWidth={2} />
        </div>
        <h2 className="text-lg font-bold text-white mb-1">Set up your profile</h2>
        <p className="text-sm text-white/55 mb-5">Complete your profile to start matching</p>
        <button
          onClick={() => navigate("/onboarding")}
          className="px-6 py-3 rounded-full text-white text-sm font-bold"
          style={{ background: "var(--gradient-primary)" }}
        >
          Get Started
        </button>
      </div>
    );
  }

  const primaryPhoto = photos?.find((p) => p.is_primary) || photos?.[0];
  const allPhotos = photos || [];
  const age = calculateAge(profile.date_of_birth);
  const lifestyle = ((profile as any).lifestyle as Record<string, any>) || {};
  const prompts = (lifestyle.prompts as { id: string; question: string; answer: string }[]) || [];

  // Profile completion (Tinder-style scoring)
  const completionItems = [
    { key: "photos2", label: "Add at least 2 photos", desc: "Get up to 2x more Likes with 6 pics.", icon: ImagePlus, weight: 14, done: allPhotos.length >= 2 },
    { key: "about", label: 'Add "About Me"', desc: "Get up to 25% more matches with an intro.", icon: Pencil, weight: 20, done: !!profile.bio && profile.bio.length > 20 },
    { key: "prompt", label: "Add a prompt", desc: "Show off your personality to spark better conversations.", icon: MessageSquareQuote, weight: 10, done: prompts.length > 0 },
    { key: "occupation", label: "Add job title", desc: "Help people get to know you better.", icon: Briefcase, weight: 6, done: !!profile.occupation },
    { key: "city", label: "Add your city", desc: "Show where you're based.", icon: MapPin, weight: 5, done: !!profile.location_city },
    { key: "interests", label: "Add interests", desc: "Find people with shared passions.", icon: Star, weight: 10, done: userInterestNames.length >= 3 },
    { key: "verify", label: "Verify your profile", desc: "Stand out with a verified badge.", icon: Shield, weight: 15, done: !!profile.is_verified },
    { key: "zodiac", label: "Add zodiac sign", desc: "Cosmic compatibility unlocked.", icon: Sparkles, weight: 5, done: !!lifestyle.zodiac },
    { key: "intent", label: "Add a relationship goal", desc: "Match with people seeking the same thing.", icon: Heart, weight: 10, done: (profile.relationship_intent || []).length > 0 },
    { key: "height", label: "Add your height", desc: "Some people care about this.", icon: Users, weight: 5, done: !!profile.height_cm },
  ];
  const completion = Math.min(
    completionItems.reduce((acc, c) => acc + (c.done ? c.weight : 0), 0),
    100
  );

  const remaining = completionItems.filter((c) => !c.done);

  const matchCount = matches?.length || 0;
  const likesCount = likesData?.count || 0;
  const profileViews = stats?.profileViews || 0;

  return (
    <div className="min-h-screen pb-28" style={{ background: "hsl(260 30% 4%)" }}>
      {/* Status bar spacer */}
      <div style={{ height: "calc(env(safe-area-inset-top) + 12px)" }} />

      {/* HEADER ROW — circular avatar + name + edit pill + settings */}
      <div className="px-5 pt-3 pb-5 flex items-center gap-4">
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => navigate("/edit-profile")}
          className="relative shrink-0"
        >
          {/* Verified ring */}
          <div
            className="w-[78px] h-[78px] rounded-full p-[2.5px]"
            style={{
              background: profile.is_verified
                ? "var(--gradient-ring)"
                : "linear-gradient(135deg, hsla(0,0%,100%,0.18), hsla(0,0%,100%,0.06))",
            }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-card">
              <img
                src={primaryPhoto?.photo_url || "/placeholder.svg"}
                alt={profile.display_name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </motion.button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-2">
            <h1 className="text-[22px] font-bold text-white truncate tracking-tight">
              {profile.display_name}
            </h1>
            {profile.is_verified && (
              <div
                className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0"
                style={{ background: "var(--gradient-primary)", boxShadow: "0 0 10px hsl(var(--primary) / 0.55)" }}
              >
                <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
              </div>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/edit-profile")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-[13px] font-bold"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2.5} />
            Edit profile
          </motion.button>
        </div>

        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => navigate("/settings")}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.06] border border-white/10 shrink-0"
        >
          <Settings className="h-[18px] w-[18px] text-white/85" strokeWidth={2} />
        </motion.button>
      </div>

      {/* PROFILE COMPLETION BAR */}
      <div className="px-5 mb-3">
        <div className="relative h-2 rounded-full bg-white/[0.08] overflow-visible">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "0 0 12px hsl(var(--primary) / 0.55)",
            }}
          />
          <motion.div
            initial={{ left: 0, opacity: 0 }}
            animate={{ left: `${completion}%`, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute -top-2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "0 4px 12px hsl(var(--primary) / 0.5)",
            }}
          >
            {completion}%
          </motion.div>
        </div>
        <p className="text-[13px] text-white/55 text-center mt-4 leading-snug">
          {completion < 100
            ? "Complete your profile to be seen by more people!"
            : "Your profile is shining bright ✨"}
        </p>
      </div>

      {/* COMPLETION SUGGESTION CARDS */}
      {remaining.length > 0 && (
        <div className="px-5 mt-5 space-y-2.5">
          {remaining.slice(0, 5).map((item, i) => (
            <motion.button
              key={item.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/edit-profile")}
              className="w-full flex items-center gap-3 p-3.5 rounded-2xl text-left"
              style={{ background: "hsl(265 22% 11%)" }}
            >
              <div className="relative shrink-0">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, hsl(320 85% 62% / 0.18), hsl(275 80% 60% / 0.12))" }}
                >
                  <item.icon className="h-5 w-5 text-primary" strokeWidth={2} />
                </div>
                <span
                  className="absolute -bottom-1 -left-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  +{item.weight}%
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-bold text-white">{item.label}</h3>
                <p className="text-[12px] text-white/55 leading-snug mt-0.5">{item.desc}</p>
              </div>
              <div className="w-7 h-7 rounded-full border border-dashed border-white/30 shrink-0" />
            </motion.button>
          ))}
        </div>
      )}

      {/* PHOTO TILES — 3-col grid */}
      <div className="px-5 mt-6">
        <div className="grid grid-cols-3 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => {
            const photo = allPhotos[i];
            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.96 }}
                onClick={() => navigate("/edit-profile")}
                className="relative aspect-[3/4] rounded-2xl overflow-hidden"
                style={{ background: "hsl(265 22% 11%)" }}
              >
                {photo ? (
                  <>
                    <img src={photo.photo_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center">
                      <Edit className="h-3 w-3 text-white" strokeWidth={2.4} />
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background: "hsla(0,0%,100%,0.08)" }}
                    >
                      <span className="text-white/60 text-lg leading-none">+</span>
                    </div>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="px-5 mt-6">
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: Heart, value: likesCount, label: "Likes", action: () => navigate("/likes") },
            { icon: Users, value: matchCount, label: "Matches", action: () => navigate("/messages") },
            { icon: Eye, value: profileViews, label: "Views", action: () => {} },
            { icon: Crown, value: coinBalance, label: "Coins", action: () => navigate("/buy-coins") },
          ].map((s) => (
            <motion.button
              key={s.label}
              whileTap={{ scale: 0.95 }}
              onClick={s.action}
              className="flex flex-col items-center py-3 rounded-2xl"
              style={{ background: "hsl(265 22% 11%)" }}
            >
              <s.icon className="h-4 w-4 text-primary mb-1" strokeWidth={2} />
              <span className="text-[16px] font-bold text-white leading-none">{s.value}</span>
              <span className="text-[10px] text-white/45 mt-1 font-medium">{s.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* PROMPTS preview */}
      {prompts.length > 0 && (
        <div className="px-5 mt-6">
          <h2 className="text-[12px] font-bold text-white/40 uppercase tracking-[0.15em] mb-2.5">
            My Prompts
          </h2>
          <div className="space-y-2.5">
            {prompts.slice(0, 3).map((p, i) => (
              <motion.button
                key={p.id || i}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/edit-profile")}
                className="w-full text-left p-4 rounded-2xl"
                style={{
                  background: "hsl(265 22% 11%)",
                  borderLeft: "3px solid hsl(var(--primary))",
                }}
              >
                <p className="text-[11px] font-medium text-white/55 mb-1">{p.question}</p>
                <p className="text-[14px] font-semibold text-white leading-snug">{p.answer}</p>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* QUICK LINKS */}
      <div className="px-5 mt-7 space-y-2">
        {[
          { icon: Crown, label: "Get Premium", desc: "Unlock all features", action: () => navigate("/premium"), accent: true },
          { icon: Wallet, label: "My Earnings", desc: "Withdraw your coins", action: () => navigate("/earnings") },
          { icon: Shield, label: profile.is_verified ? "Verified" : "Verify your profile", desc: profile.is_verified ? "You're verified!" : "Get the verified badge", action: () => navigate("/verification") },
          { icon: Camera, label: "Manage photos", desc: `${allPhotos.length}/9 photos uploaded`, action: () => navigate("/edit-profile") },
          { icon: Sparkles, label: "AI Coach", desc: "Get profile tips", action: () => navigate("/ai-assistant") },
        ].map((link) => (
          <motion.button
            key={link.label}
            whileTap={{ scale: 0.98 }}
            onClick={link.action}
            className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl text-left"
            style={{ background: "hsl(265 22% 11%)" }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={
                link.accent
                  ? { background: "var(--gradient-gold)", boxShadow: "0 0 14px hsl(45 95% 55% / 0.4)" }
                  : { background: "linear-gradient(135deg, hsl(320 85% 62% / 0.15), hsl(275 80% 60% / 0.1))" }
              }
            >
              <link.icon
                className={`h-[18px] w-[18px] ${link.accent ? "text-gold-foreground" : "text-white/85"}`}
                strokeWidth={2}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-semibold text-white">{link.label}</h3>
              <p className="text-[11px] text-white/45">{link.desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/30 shrink-0" strokeWidth={2} />
          </motion.button>
        ))}
      </div>

      {/* SIGN OUT */}
      <div className="px-5 mt-7">
        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="w-full py-3.5 rounded-2xl text-[14px] font-semibold text-destructive/85 bg-destructive/10 border border-destructive/15"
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
