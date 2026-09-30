import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight, Camera, Check, ChevronRight, Crown, Edit3, Eye,
  Heart, ImagePlus, Loader2, LogOut, MapPin, MessageSquareQuote,
  Pencil, Settings, Shield, Sparkles, Star, Users, Wallet,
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
      toast({ title: "Could not sign out", variant: "destructive" });
    } finally {
      setIsSigningOut(false);
    }
  };

  if (profileLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-background">
        <div className="w-20 h-20 rounded-[26px] flex items-center justify-center mb-5" style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
          <Sparkles className="h-9 w-9 text-primary-foreground" strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-extrabold text-foreground mb-1">Build your profile</h2>
        <p className="text-sm text-muted-foreground mb-5">Add a few details before you start meeting people.</p>
        <button onClick={() => navigate("/onboarding")} className="px-6 h-12 rounded-full text-sm font-bold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>Get started</button>
      </div>
    );
  }

  const allPhotos = photos || [];
  const primaryPhoto = allPhotos.find((photo) => photo.is_primary) || allPhotos[0];
  const userInterestNames = (userInterests || [])
    .map((item) => allInterests?.find((interest) => interest.id === item.interest_id))
    .filter(Boolean);
  const lifestyle = ((profile as any).lifestyle as Record<string, any>) || {};
  const prompts = (lifestyle.prompts as { id: string; question: string; answer: string }[]) || [];
  const age = Math.max(0, new Date().getFullYear() - new Date(profile.date_of_birth).getFullYear());
  const likesCount = likesData?.count || 0;
  const matchCount = matches?.length || 0;

  const completionItems = [
    { label: "Add another photo", done: allPhotos.length >= 2 },
    { label: "Write an introduction", done: Boolean(profile.bio && profile.bio.length > 20) },
    { label: "Add your interests", done: userInterestNames.length >= 3 },
    { label: "Verify your profile", done: profile.is_verified },
  ];
  const completion = Math.round((completionItems.filter((item) => item.done).length / completionItems.length) * 100);

  const statsItems = [
    { icon: Heart, value: likesCount, label: "Likes", action: () => navigate("/likes") },
    { icon: Users, value: matchCount, label: "Matches", action: () => navigate("/messages") },
    { icon: Eye, value: stats?.profileViews || 0, label: "Views", action: undefined },
    { icon: Crown, value: coinBalance, label: "Coins", action: () => navigate("/buy-coins") },
  ];

  const links = [
    { icon: Crown, label: "Premium", description: "Priority discovery and boosts", action: () => navigate("/premium"), accent: true },
    { icon: Wallet, label: "Earnings", description: "Track your creator balance", action: () => navigate("/earnings") },
    { icon: Shield, label: profile.is_verified ? "Verified profile" : "Verify your profile", description: profile.is_verified ? "Your profile is verified" : "Build more trust with a badge", action: () => navigate("/verification") },
    { icon: Camera, label: "Manage photos", description: `${allPhotos.length}/6 photos uploaded`, action: () => navigate("/edit-profile") },
  ];

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="h-[max(12px,env(safe-area-inset-top))]" />

      <header className="px-5 pt-3 pb-6 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">Your space</p>
          <h1 className="text-[26px] font-extrabold text-foreground truncate">Profile</h1>
        </div>
        <button onClick={() => navigate("/settings")} aria-label="Open settings" className="disc-btn w-11 h-11">
          <Settings className="h-[18px] w-[18px] text-foreground/80" strokeWidth={1.5} />
        </button>
      </header>

      <main className="px-5 lg:grid lg:grid-cols-12 lg:gap-6">
        <section className="lg:col-span-7 space-y-5">
          <div className="surface-panel overflow-hidden">
            <div className="relative aspect-[1.25/1] min-h-[320px] max-h-[520px] bg-card">
              {primaryPhoto ? (
                <img src={primaryPhoto.photo_url} alt={`${profile.display_name} profile`} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-card"><ImagePlus className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} /></div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/15 to-transparent" />
              <button onClick={() => navigate("/edit-profile")} aria-label="Edit profile photo" className="disc-btn absolute right-4 top-4 h-10 w-10">
                <Edit3 className="h-4 w-4 text-foreground" strokeWidth={1.5} />
              </button>
              <div className="absolute bottom-5 left-5 right-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="chip chip-active">{profile.is_verified ? "Verified" : "Member"}</span>
                  {profile.is_active && <span className="chip"><span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--online))]" /> Active now</span>}
                </div>
                <h2 className="text-[30px] leading-none font-extrabold text-foreground">{profile.display_name}, {age}</h2>
                <div className="mt-2 flex items-center gap-1.5 text-[13px] text-foreground/70">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> {profile.location_city || "Location not added"}
                </div>
              </div>
            </div>
            <div className="p-5 flex items-center gap-3">
              <button onClick={() => navigate("/edit-profile")} className="flex-1 h-11 rounded-full bg-foreground text-background text-[13px] font-bold inline-flex items-center justify-center gap-2">
                <Pencil className="h-4 w-4" strokeWidth={1.5} /> Edit profile
              </button>
              <button onClick={() => navigate("/profile?preview=true")} aria-label="Preview public profile" className="disc-btn h-11 w-11">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="surface-row p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[14px] font-bold text-foreground">Profile strength</p>
                <p className="text-[12px] text-muted-foreground">Complete your details to be seen more often.</p>
              </div>
              <span className="text-[16px] font-extrabold text-primary">{completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full" style={{ width: `${completion}%`, background: "var(--gradient-primary)" }} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              {completionItems.map((item) => <span key={item.label} className={`chip ${item.done ? "chip-active" : ""}`}><Check className="h-3 w-3" strokeWidth={2} />{item.label}</span>)}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {statsItems.map((item) => (
              <motion.button key={item.label} whileTap={{ scale: 0.96 }} onClick={item.action} className="surface-row p-3 text-left">
                <item.icon className="h-4 w-4 text-primary mb-3" strokeWidth={1.5} />
                <span className="block text-[20px] font-extrabold text-foreground leading-none">{item.value}</span>
                <span className="block mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{item.label}</span>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 mt-5 lg:mt-0 space-y-5">
          {allPhotos.length > 1 && (
            <div className="surface-panel p-4">
              <div className="flex items-center justify-between mb-3"><h3 className="text-[14px] font-bold text-foreground">Photo set</h3><button onClick={() => navigate("/edit-profile")} className="text-[12px] font-bold text-primary">Manage</button></div>
              <div className="grid grid-cols-3 gap-2">
                {allPhotos.slice(0, 6).map((photo) => <img key={photo.id} src={photo.photo_url} alt="" className="aspect-[3/4] w-full rounded-xl object-cover" />)}
              </div>
            </div>
          )}

          <div className="surface-panel p-5">
            <div className="flex items-center justify-between mb-4"><h3 className="text-[14px] font-bold text-foreground">About you</h3><button onClick={() => navigate("/edit-profile")} aria-label="Edit about you" className="text-primary"><Edit3 className="h-4 w-4" strokeWidth={1.5} /></button></div>
            <p className="text-[14px] leading-6 text-foreground/75">{profile.bio || "Add a short introduction so people know what makes you, you."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {userInterestNames.length > 0 ? userInterestNames.slice(0, 8).map((interest) => interest && <span key={interest.id} className="chip"><Star className="h-3 w-3 text-tertiary" strokeWidth={1.5} />{interest.name}</span>) : <button onClick={() => navigate("/edit-profile")} className="chip chip-active"><Sparkles className="h-3 w-3" strokeWidth={1.5} /> Add interests</button>}
            </div>
          </div>

          {prompts.length > 0 && <div className="surface-panel p-5"><div className="flex items-center justify-between mb-4"><h3 className="text-[14px] font-bold text-foreground">Conversation starters</h3><MessageSquareQuote className="h-4 w-4 text-primary" strokeWidth={1.5} /></div><div className="space-y-3">{prompts.slice(0, 2).map((prompt) => <div key={prompt.id} className="border-l-2 border-primary pl-3"><p className="text-[11px] text-muted-foreground">{prompt.question}</p><p className="mt-1 text-[14px] font-semibold text-foreground">{prompt.answer}</p></div>)}</div></div>}

          <div className="space-y-2.5">
            {links.map((link) => <motion.button key={link.label} whileTap={{ scale: 0.985 }} onClick={link.action} className="surface-row w-full p-4 flex items-center gap-3.5 text-left"><span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: link.accent ? "var(--gradient-gold)" : "hsl(var(--primary) / 0.12)" }}><link.icon className={`h-[18px] w-[18px] ${link.accent ? "text-gold-foreground" : "text-primary"}`} strokeWidth={1.5} /></span><span className="flex-1 min-w-0"><span className="block text-[14px] font-bold text-foreground">{link.label}</span><span className="block text-[12px] text-muted-foreground truncate">{link.description}</span></span><ChevronRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} /></motion.button>)}
          </div>

          <button onClick={handleSignOut} disabled={isSigningOut} className="w-full h-12 rounded-full border border-destructive/25 bg-destructive/10 text-destructive text-[13px] font-bold inline-flex items-center justify-center gap-2">{isSigningOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <><LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out</>}</button>
        </section>
      </main>
    </div>
  );
};

export default Profile;