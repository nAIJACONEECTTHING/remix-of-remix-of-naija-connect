import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Settings, 
  CheckCircle2, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  ChevronRight,
  LogOut,
  Shield,
  Crown,
  Loader2,
  Eye,
  Heart,
  Zap,
  Camera,
  Edit3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUserPhotos, useUserInterests, useInterests } from "@/hooks/useProfile";
import PhotoUploader from "@/components/PhotoUploader";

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

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4">
          <span className="text-muted-foreground" />
          <h1 className="font-display text-lg font-bold text-foreground">Profile</h1>
          <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
            <Settings className="h-5 w-5" />
          </Button>
        </header>

        {/* Profile Header */}
        <section className="flex flex-col items-center px-4 pb-6">
          <div className="relative mb-4">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-card shadow-lg">
              <img
                src={primaryPhoto?.photo_url || "/placeholder.svg"}
                alt={profile.display_name}
                className="w-full h-full object-cover"
              />
            </div>
            <button 
              className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-lg haptic"
              onClick={() => {}}
            >
              <Camera className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <h2 className="font-display text-2xl font-bold text-foreground">
              {profile.display_name}, {age}
            </h2>
            {profile.is_verified && (
              <div className="verified-badge">
                <CheckCircle2 className="h-3 w-3" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 text-muted-foreground mb-4">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{profile.location_city || "Location not set"}</span>
          </div>

          {/* Stats Row */}
          <div className="stats-row w-full max-w-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">72%</p>
              <p className="text-xs text-muted-foreground">Complete</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">124</p>
              <p className="text-xs text-muted-foreground">Views</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{profile.daily_swipes_remaining}</p>
              <p className="text-xs text-muted-foreground">Likes left</p>
            </div>
          </div>
        </section>

        {/* Action Cards */}
        <section className="px-4 mb-6 space-y-3">
          {/* Boost Card */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/premium")}
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/20 flex items-center gap-4 text-left"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-secondary to-primary flex items-center justify-center">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Boost your profile</h3>
              <p className="text-sm text-muted-foreground">Get 10x more views</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </motion.button>

          {/* Verification Card */}
          {!profile.is_verified && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/verification")}
              className="w-full p-4 rounded-2xl bg-muted/50 border border-border flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 rounded-2xl bg-tertiary/20 flex items-center justify-center">
                <Shield className="h-6 w-6 text-tertiary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Get verified</h3>
                <p className="text-sm text-muted-foreground">Increase matches by 30%</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </motion.button>
          )}

          {/* Premium Status */}
          {profile.subscription_tier !== "free" && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-gold/10 to-gold/5 border border-gold/20 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-gold to-gold-glow flex items-center justify-center">
                <Crown className="h-6 w-6 text-gold-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground capitalize">{profile.subscription_tier} Member</h3>
                <p className="text-sm text-muted-foreground">All premium features unlocked</p>
              </div>
            </div>
          )}
        </section>

        {/* Photos Section */}
        <section className="px-4 mb-6">
          <div className="section-header">
            <h2 className="section-title">My Photos</h2>
            <Button variant="ghost" size="sm" className="text-primary">
              <Edit3 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          </div>
          <PhotoUploader photos={photos || []} maxPhotos={6} />
        </section>

        {/* About Me */}
        <section className="px-4 mb-6">
          <div className="section-header">
            <h2 className="section-title">About Me</h2>
            <Button variant="ghost" size="sm" className="text-primary">
              <Edit3 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          </div>
          <div className="p-4 rounded-2xl bg-muted/50 border border-border">
            <p className="text-foreground">
              {profile.bio || "Tell people about yourself..."}
            </p>
          </div>
        </section>

        {/* Basics */}
        <section className="px-4 mb-6">
          <h2 className="section-title mb-4">My Basics</h2>
          <div className="space-y-3">
            {profile.occupation && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/50 border border-border">
                <Briefcase className="h-5 w-5 text-muted-foreground" />
                <span className="text-foreground">{profile.occupation}</span>
              </div>
            )}
            {profile.education && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/50 border border-border">
                <GraduationCap className="h-5 w-5 text-muted-foreground" />
                <span className="text-foreground">{profile.education}</span>
              </div>
            )}
          </div>
        </section>

        {/* Interests */}
        <section className="px-4 mb-6">
          <div className="section-header">
            <h2 className="section-title">My Interests</h2>
            <Button variant="ghost" size="sm" className="text-primary">
              + Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {userInterestNames.map((interest: any) => (
              <span key={interest.id} className="interest-tag">
                {interest.icon && <span className="mr-1">{interest.icon}</span>}
                {interest.name}
              </span>
            ))}
            {userInterestNames.length === 0 && (
              <p className="text-sm text-muted-foreground">Add interests to help find better matches</p>
            )}
          </div>
        </section>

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
