import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Settings, 
  Crown,
  Loader2,
  Star,
  Zap,
  ChevronRight,
  Users,
  LogOut,
  Coins,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUserPhotos, useUserInterests, useInterests } from "@/hooks/useProfile";
import { useRealTimeProfile, usePrivacySettings } from "@/hooks/useRealTimeProfile";
import { ProfileStatsCard } from "@/components/profile/ProfileStatsCard";
import { PrivacyShieldButton } from "@/components/profile/PrivacyShieldButton";
import { ProfilePhotoGallery } from "@/components/profile/ProfilePhotoGallery";
import { ProfileInterests } from "@/components/profile/ProfileInterests";
import { ProfileInfoCard } from "@/components/profile/ProfileInfoCard";
import { StoriesBar } from "@/components/stories/StoriesBar";
import { BoostButton } from "@/components/BoostButton";
import { useCredits } from "@/hooks/useCredits";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signOut } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: photos } = useUserPhotos();
  const { data: userInterests } = useUserInterests();
  const { data: allInterests } = useInterests();
  const { stats } = useRealTimeProfile();
  const { isPrivate, togglePrivacy, isUpdating: privacyUpdating } = usePrivacySettings();
  const { balance: coinBalance } = useCredits();
  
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
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="w-10" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
              <span className="text-primary-foreground text-sm font-bold">L</span>
            </div>
            <span className="font-display font-bold text-foreground">Profile</span>
          </div>
          <div className="flex items-center gap-1">
            <PrivacyShieldButton 
              isPrivate={isPrivate} 
              isUpdating={privacyUpdating}
              onToggle={togglePrivacy}
            />
            <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
              <Settings className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>
        </header>

        {/* Stories Bar */}
        <section className="border-b border-border">
          <StoriesBar />
        </section>

        {/* Profile Photo with Completion Badge */}
        <section className="flex flex-col items-center px-4 py-6">
          <div className="relative mb-3">
            {/* Completion Ring */}
            <div className="relative">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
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
                  stroke="url(#profileGradient)"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${completionPercent * 2.89} 289`}
                />
                <defs>
                  <linearGradient id="profileGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--secondary))" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-card shadow-lg">
                  <img
                    src={primaryPhoto?.photo_url || "/placeholder.svg"}
                    alt={profile.display_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
            {/* Completion Percentage Badge */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-secondary text-primary-foreground text-xs font-bold shadow-md">
              {completionPercent}% COMPLETE
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 mb-1">
            <h2 className="font-display text-2xl font-bold text-foreground">
              {profile.display_name}, {age}
            </h2>
            {profile.is_verified && (
              <div className="verified-badge">
                <Star className="h-3 w-3" />
              </div>
            )}
          </div>

          {profile.location_city && (
            <p className="text-sm text-muted-foreground">{profile.location_city}</p>
          )}

          {/* Edit Profile Button */}
          <Button 
            variant="outline" 
            className="mt-3 rounded-full px-6 gap-2"
            onClick={() => navigate("/onboarding")}
          >
            <Edit className="h-4 w-4" />
            Edit Profile
          </Button>
        </section>

        {/* Boost Button */}
        <section className="px-4 mb-4">
          <BoostButton variant="full" />
        </section>

        {/* Coins & Stats */}
        <section className="px-4 mb-4">
          <div className="flex gap-3 mb-4">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/buy-coins")}
              className="flex-1 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/30 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center">
                <Coins className="h-5 w-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-foreground">{coinBalance.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Coins</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto" />
            </motion.button>
          </div>
          <ProfileStatsCard stats={stats} />
        </section>

        {/* Photo Gallery */}
        <section className="px-4 mb-6">
          <ProfilePhotoGallery photos={photos || []} />
        </section>

        {/* Profile Info */}
        <section className="px-4 mb-6">
          <ProfileInfoCard profile={profile} age={age} />
        </section>

        {/* Interests */}
        <section className="px-4 mb-6">
          <ProfileInterests interests={userInterestNames} />
        </section>

        {/* Earnings Card */}
        <section className="px-4 mb-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/earnings")}
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/30 flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-secondary to-primary flex items-center justify-center shadow-md">
              <Coins className="h-6 w-6 text-primary-foreground" />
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
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/20 flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-md">
              <Users className="h-6 w-6 text-primary-foreground" />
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
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-tertiary/10 flex items-center justify-center mb-2">
                <Star className="h-6 w-6 text-tertiary fill-tertiary" />
              </div>
              <span className="text-lg font-bold text-foreground">{profile.daily_super_likes_remaining || 0}</span>
              <span className="text-xs text-primary font-medium">SUPER LIKES</span>
            </motion.button>

            {/* My Boosts */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/premium")}
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
                <Zap className="h-6 w-6 text-secondary fill-secondary" />
              </div>
              <span className="text-lg font-bold text-foreground">0</span>
              <span className="text-xs text-primary font-medium">BOOSTS</span>
            </motion.button>

            {/* Subscriptions */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/premium")}
              className="flex flex-col items-center p-4 rounded-2xl bg-card border border-border shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-secondary/20 to-primary/20 flex items-center justify-center mb-2">
                <Crown className="h-6 w-6 text-secondary" />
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
              className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-secondary p-4 cursor-pointer shadow-lg"
            >
              <div className="relative flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-primary-foreground/70 text-sm line-through">₦7,500</span>
                    <span className="px-2 py-0.5 rounded bg-white/20 text-primary-foreground text-xs font-bold">50% OFF</span>
                  </div>
                  <h3 className="text-primary-foreground font-bold text-lg">LINKUP PLATINUM</h3>
                  <p className="text-primary-foreground/70 text-sm">See who likes you & more</p>
                </div>
                <Button size="sm" className="bg-white text-primary hover:bg-white/90 rounded-full px-4 shadow-md">
                  UPGRADE
                </Button>
              </div>
              <div className="relative mt-3 flex items-center gap-4 text-primary-foreground/60 text-xs">
                <span>Ends in 23:59:59</span>
                <button className="text-primary-foreground/80 underline">See all features</button>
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
