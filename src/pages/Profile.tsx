import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Settings, Crown, Loader2, Star, Coins, Edit, Share2, Heart,
  LogOut, ChevronRight, MapPin, Briefcase, GraduationCap, Sparkles,
  Camera, Shield, TrendingUp, Wallet, Languages, Dog, Wine,
  Dumbbell, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUserPhotos, useUserInterests, useInterests } from "@/hooks/useProfile";
import { useRealTimeProfile } from "@/hooks/useRealTimeProfile";
import { useCredits } from "@/hooks/useCredits";
import { useMatches, useLikes } from "@/hooks/useDiscovery";

const LIFESTYLE_ICONS: Record<string, any> = {
  zodiac: Sparkles,
  languages: Languages,
  pets: Dog,
  smoking: Eye,
  drinking: Wine,
  workout: Dumbbell,
};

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
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  if (profileLoading) {
    return (
      <div className="page-container items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-container items-center justify-center px-4 text-center">
        <h2 className="font-display text-xl font-bold text-foreground mb-2">Profile not found</h2>
        <p className="text-muted-foreground mb-4">Please complete your profile setup.</p>
        <Button onClick={() => navigate("/onboarding")}>Set Up Profile</Button>
      </div>
    );
  }

  const primaryPhoto = photos?.find(p => p.is_primary) || photos?.[0];
  const otherPhotos = photos?.filter(p => p.id !== primaryPhoto?.id) || [];
  const allPhotos = photos || [];
  const age = calculateAge(profile.date_of_birth);
  const matchCount = matches?.length || 0;
  const likesCount = likesData?.count || 0;
  const lifestyle = (profile as any).lifestyle || {};
  const lifestyleEntries = Object.entries(lifestyle).filter(([, v]) => v);

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Hero Banner - Full bleed */}
        <div className="relative h-[50vh] min-h-[360px]">
          <img
            src={primaryPhoto?.photo_url || "/placeholder.svg"}
            alt={profile.display_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

          {/* Top actions */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white" onClick={() => navigate("/settings")}>
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white" onClick={() => navigate("/premium")}>
              <Crown className="h-5 w-5" />
            </Button>
          </div>

          {/* Profile Info */}
          <div className="absolute bottom-0 left-0 right-0 p-5 pb-6">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-3xl font-bold text-white tracking-tight">{profile.display_name}, {age}</h1>
                  {profile.is_verified && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Star className="h-3.5 w-3.5 text-white fill-white" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {profile.location_city && (
                    <p className="text-white/70 text-sm flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {profile.location_city}
                    </p>
                  )}
                  {profile.occupation && (
                    <p className="text-white/60 text-sm flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" /> {profile.occupation}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Action Row */}
        <div className="px-5 -mt-5 relative z-10 flex justify-center gap-4 mb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/edit-profile")}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-card border border-border/50 shadow-lg">
            <Edit className="h-5 w-5 text-foreground" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (navigator.share) navigator.share({ title: profile.display_name, url: window.location.origin }).catch(() => {});
              else { navigator.clipboard.writeText(window.location.origin); toast({ title: "Link copied!" }); }
            }}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-card border border-border/50 shadow-lg">
            <Share2 className="h-5 w-5 text-foreground" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/settings")}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-card border border-border/50 shadow-lg">
            <Settings className="h-5 w-5 text-foreground" />
          </motion.button>
        </div>

        {/* Stats Ribbon */}
        <div className="px-5 mb-5">
          <div className="rounded-2xl bg-card/80 backdrop-blur-xl border border-border/30 p-1 flex gap-1">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/buy-coins")}
              className="flex-1 py-3 rounded-xl text-center hover:bg-muted/30 transition-colors">
              <Coins className="h-4 w-4 text-amber-400 mx-auto mb-0.5" />
              <span className="text-lg font-bold text-foreground block">{coinBalance}</span>
              <span className="text-[10px] text-muted-foreground">Coins</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/likes")}
              className="flex-1 py-3 rounded-xl text-center hover:bg-muted/30 transition-colors">
              <Heart className="h-4 w-4 text-secondary mx-auto mb-0.5" />
              <span className="text-lg font-bold text-foreground block">{likesCount}</span>
              <span className="text-[10px] text-muted-foreground">Likes</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/messages")}
              className="flex-1 py-3 rounded-xl text-center hover:bg-muted/30 transition-colors">
              <Star className="h-4 w-4 text-tertiary mx-auto mb-0.5" />
              <span className="text-lg font-bold text-foreground block">{matchCount}</span>
              <span className="text-[10px] text-muted-foreground">Matches</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }}
              className="flex-1 py-3 rounded-xl text-center hover:bg-muted/30 transition-colors">
              <Eye className="h-4 w-4 text-primary mx-auto mb-0.5" />
              <span className="text-lg font-bold text-foreground block">{stats?.profileViews || 0}</span>
              <span className="text-[10px] text-muted-foreground">Views</span>
            </motion.button>
          </div>
        </div>

        {/* About Me Card */}
        <div className="px-5 mb-5">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">About Me</h2>
          <div className="rounded-2xl bg-card border border-border/30 p-5 space-y-4">
            {profile.bio ? (
              <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>
            ) : (
              <button onClick={() => navigate("/edit-profile")} className="text-sm text-primary font-medium">
                Add your bio →
              </button>
            )}

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {profile.occupation && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/30">
                  <Briefcase className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm text-foreground truncate">{profile.occupation}</span>
                </div>
              )}
              {profile.education && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/30">
                  <GraduationCap className="h-4 w-4 text-tertiary shrink-0" />
                  <span className="text-sm text-foreground truncate">{profile.education}</span>
                </div>
              )}
              {profile.height_cm && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/30">
                  <span className="text-sm text-primary font-bold">📏</span>
                  <span className="text-sm text-foreground">{profile.height_cm}cm</span>
                </div>
              )}
              {profile.location_city && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/30">
                  <MapPin className="h-4 w-4 text-secondary shrink-0" />
                  <span className="text-sm text-foreground truncate">{profile.location_city}</span>
                </div>
              )}
            </div>

            {/* Lifestyle details */}
            {lifestyleEntries.length > 0 && (
              <div className="pt-2 border-t border-border/20">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Lifestyle</p>
                <div className="grid grid-cols-2 gap-2">
                  {lifestyleEntries.map(([key, value]) => {
                    const Icon = LIFESTYLE_ICONS[key] || Sparkles;
                    return (
                      <div key={key} className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/20">
                        <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] text-muted-foreground capitalize">{key}</p>
                          <p className="text-xs text-foreground font-medium truncate">{value as string}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* My Vibe - Interests */}
        {userInterestNames.length > 0 && (
          <div className="px-5 mb-5">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">My Vibe</h2>
            <div className="flex flex-wrap gap-2">
              {userInterestNames.map((interest: any, i: number) => (
                <motion.span
                  key={interest.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-primary/15 to-secondary/10 text-foreground border border-primary/20"
                >
                  {interest.icon && <span className="mr-1">{interest.icon}</span>}
                  {interest.name}
                </motion.span>
              ))}
            </div>
          </div>
        )}

        {/* Relationship Goals */}
        {(profile.relationship_intent || []).length > 0 && (
          <div className="px-5 mb-5">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Looking For</h2>
            <div className="flex flex-wrap gap-2">
              {(profile.relationship_intent || []).map((intent: string) => (
                <span key={intent} className="px-4 py-2 rounded-full text-sm font-medium capitalize"
                  style={{ background: "var(--gradient-primary)", color: "white" }}>
                  {intent.replace("_", " ")}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Photo Grid - Staggered */}
        {allPhotos.length > 1 && (
          <div className="px-5 mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">My Photos</h2>
              <button onClick={() => navigate("/edit-profile")} className="text-xs text-primary font-medium flex items-center gap-1">
                <Camera className="h-3 w-3" /> Manage
              </button>
            </div>
            <div className="space-y-2">
              {/* Staggered layout */}
              <div className="grid grid-cols-2 gap-2">
                {allPhotos.slice(0, 2).map((photo) => (
                  <div key={photo.id} className="aspect-[3/4] rounded-2xl overflow-hidden">
                    <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              {allPhotos.length > 2 && (
                <div className="aspect-[2/1] rounded-2xl overflow-hidden">
                  <img src={allPhotos[2].photo_url} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              {allPhotos.length > 3 && (
                <div className="grid grid-cols-3 gap-2">
                  {allPhotos.slice(3, 6).map((photo) => (
                    <div key={photo.id} className="aspect-square rounded-xl overflow-hidden">
                      <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Cards */}
        <div className="px-5 mt-2 space-y-2.5">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/earnings")}
            className="w-full rounded-2xl p-4 bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border border-amber-500/20 flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">My Earnings</h3>
              <p className="text-xs text-muted-foreground">Withdraw your coins</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/ai-assistant")}
            className="w-full rounded-2xl p-4 bg-gradient-to-r from-tertiary/10 to-primary/5 border border-tertiary/20 flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-tertiary to-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">AI Profile Tips</h3>
              <p className="text-xs text-muted-foreground">Get advice from your AI coach</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/verification")}
            className="w-full rounded-2xl p-4 bg-card border border-border/30 flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">
                {profile.is_verified ? "Verified ✓" : "Get Verified"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {profile.is_verified ? "Your profile is verified" : "Earn 10 bonus coins"}
              </p>
            </div>
            {!profile.is_verified && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          </motion.button>
        </div>

        {/* Sign Out */}
        <div className="px-5 py-8">
          <Button
            variant="ghost"
            className="w-full justify-center text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <LogOut className="h-5 w-5 mr-2" />}
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
