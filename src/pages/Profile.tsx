import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Settings, 
  Shield,
  Crown,
  Loader2,
  Star,
  Zap,
  ChevronRight,
  Users,
  LogOut,
  Coins
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUserPhotos, useUserInterests, useInterests } from "@/hooks/useProfile";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: photos } = useUserPhotos();
  const { data: userInterests } = useUserInterests();
  const { data: allInterests } = useInterests();
  
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      toast({
        title: "Error signing out",
        variant: "destructive",
      });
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
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Calculate profile completion percentage
  const calculateCompletion = () => {
    if (!profile) return 0;
    let score = 0;
    const total = 8;
    if (profile.display_name) score++;
    if (profile.bio) score++;
    if (profile.occupation) score++;
    if (profile.education) score++;
    if (profile.location_city) score++;
    if (photos && photos.length > 0) score++;
    if (userInterests && userInterests.length > 0) score++;
    if (profile.is_verified) score++;
    return Math.round((score / total) * 100);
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
        <Button onClick={() => navigate("/onboarding")}>
          Set Up Profile
        </Button>
      </div>
    );
  }

  const primaryPhoto = photos?.find(p => p.is_primary) || photos?.[0];
  const age = calculateAge(profile.date_of_birth);
  const completionPercent = calculateCompletion();

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Header - Tinder Style */}
        <header className="flex items-center justify-between px-4 py-3">
          <div className="w-10" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
              <span className="text-white text-sm font-bold">L</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <Shield className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Profile Photo with Completion Badge */}
        <section className="flex flex-col items-center px-4 pb-4">
          <div className="relative mb-3">
            {/* Completion Ring */}
            <div className="relative">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke="hsl(var(--muted))"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke="url(#gradient)"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${completionPercent * 2.89} 289`}
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--secondary))" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-card">
                  <img
                    src={primaryPhoto?.photo_url || "/placeholder.svg"}
                    alt={profile.display_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
            {/* Completion Percentage Badge */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold">
              {completionPercent}% COMPLETE
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 mb-1">
            <h2 className="font-display text-2xl font-bold text-foreground">
              {profile.display_name}, {age}
            </h2>
            {profile.is_verified && (
              <div className="verified-badge">
                <Shield className="h-3 w-3" />
              </div>
            )}
          </div>

          {/* Edit Profile Button */}
          <Button 
            variant="outline" 
            className="mt-3 rounded-full px-6"
            onClick={() => navigate("/onboarding")}
          >
            Edit profile
          </Button>
        </section>

        {/* Earnings Card */}
        <section className="px-4 mb-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/earnings")}
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-100 flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 flex items-center justify-center">
              <Coins className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">My Earnings</h3>
              <p className="text-sm text-muted-foreground">Earn coins from likes & matches</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </motion.button>
        </section>

        {/* Try Double Date Card */}
        <section className="px-4 mb-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Try Double Date</h3>
              <p className="text-sm text-muted-foreground">Match together with a friend</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </motion.button>
        </section>

        {/* Action Cards - 3 Column Grid */}
        <section className="px-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            {/* Super Likes */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/premium")}
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border"
            >
              <div className="w-12 h-12 rounded-full bg-tertiary/10 flex items-center justify-center mb-2">
                <Star className="h-6 w-6 text-tertiary fill-tertiary" />
              </div>
              <span className="text-lg font-bold text-foreground">{profile.daily_super_likes_remaining || 0}</span>
              <span className="text-xs text-primary font-medium">GET MORE</span>
            </motion.button>

            {/* My Boosts */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/premium")}
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border"
            >
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
                <Zap className="h-6 w-6 text-secondary fill-secondary" />
              </div>
              <span className="text-lg font-bold text-foreground">0</span>
              <span className="text-xs text-primary font-medium">GET MORE</span>
            </motion.button>

            {/* Subscriptions */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/premium")}
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gold/20 to-gold-glow/20 flex items-center justify-center mb-2">
                <Crown className="h-6 w-6 text-gold" />
              </div>
              <span className="text-sm font-bold text-foreground capitalize">
                {profile.subscription_tier === "free" ? "Free" : profile.subscription_tier}
              </span>
              <span className="text-xs text-primary font-medium">UPGRADE</span>
            </motion.button>
          </div>
        </section>

        {/* Premium Banner */}
        {profile.subscription_tier === "free" && (
          <section className="px-4 mb-6">
            <motion.div
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/premium")}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-secondary to-primary p-4 cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/90" />
              <div className="relative flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white/80 text-sm line-through">₦7,500</span>
                    <span className="px-2 py-0.5 rounded bg-white/20 text-white text-xs font-bold">50% OFF</span>
                  </div>
                  <h3 className="text-white font-bold text-lg">LINKUP PLATINUM</h3>
                  <p className="text-white/70 text-sm">See who likes you & more</p>
                </div>
                <Button size="sm" className="bg-white text-primary hover:bg-white/90 rounded-full px-4">
                  UPGRADE
                </Button>
              </div>
              <div className="relative mt-3 flex items-center gap-4 text-white/60 text-xs">
                <span>Ends in 23:59:59</span>
                <button className="text-white/80 underline">See all features</button>
              </div>
            </motion.div>
          </section>
        )}

        {/* Sign Out */}
        <section className="px-4 pb-8">
          <Button 
            variant="ghost" 
            className="w-full justify-center text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <LogOut className="h-5 w-5 mr-2" />
            )}
            Sign Out
          </Button>
        </section>
      </div>
    </div>
  );
};

export default Profile;