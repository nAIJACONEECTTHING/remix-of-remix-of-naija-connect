import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Sliders, Heart, X, MapPin, CheckCircle2, MessageCircle, Coins, Sparkles, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useDiscoveryProfiles, useSwipe, DiscoveryProfile } from "@/hooks/useDiscovery";
import { useProfile } from "@/hooks/useProfile";

const Discover = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const interestFilter = searchParams.get("interest");
  
  const { data: profiles, isLoading, refetch } = useDiscoveryProfiles();
  const { data: myProfile } = useProfile();
  const swipeMutation = useSwipe();
  
  const [swipedIds, setSwipedIds] = useState<string[]>([]);

  // Filter profiles by interest if filter is active
  const filteredProfiles = useMemo(() => {
    let result = (profiles || []).filter((p) => !swipedIds.includes(p.user_id));
    
    if (interestFilter) {
      result = result.filter(profile => 
        profile.interests?.some(interest => 
          interest.name.toLowerCase().replace(/\s+/g, '-').includes(interestFilter.toLowerCase())
        )
      );
    }
    
    return result;
  }, [profiles, swipedIds, interestFilter]);

  const suggestedProfiles = filteredProfiles.slice(0, 6);
  const everyoneProfiles = filteredProfiles.slice(0, 8);

  const handleLike = async (profile: DiscoveryProfile) => {
    setSwipedIds((prev) => [...prev, profile.user_id]);

    try {
      const result = await swipeMutation.mutateAsync({
        targetUserId: profile.user_id,
        action: "like",
      });

      if (result.isMatch) {
        toast({
          title: "It's a Match! 🎉",
          description: `You and ${profile.display_name} liked each other!`,
        });
      }
    } catch (error: any) {
      setSwipedIds((prev) => prev.filter(id => id !== profile.user_id));
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const clearFilter = () => {
    setSearchParams({});
  };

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

  if (isLoading) {
    return (
      <div className="page-container items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Finding people near you...</p>
      </div>
    );
  }

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Discover
        </h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate("/discovery-settings")}>
            <Sliders className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Interest Filter Active */}
      {interestFilter && (
        <div className="px-4 mb-4">
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-primary/10 border border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm text-foreground flex-1">
              Showing: <span className="font-medium capitalize">{interestFilter.replace(/-/g, ' ')}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={clearFilter} className="text-primary">
              Clear
            </Button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* Suggested Section */}
        <section className="mb-8">
          <div className="px-4 mb-4">
            <h2 className="section-title">Suggested for you today</h2>
            <p className="section-subtitle">
              Vibe with a new bunch of people every day, picked just for you
            </p>
          </div>

          {suggestedProfiles.length === 0 ? (
            <div className="px-4">
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Heart className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">No profiles yet</h3>
                <p className="text-sm text-muted-foreground">
                  {interestFilter 
                    ? "No profiles match this interest. Try another category!"
                    : "Check back later for new suggestions"
                  }
                </p>
              </div>
            </div>
          ) : (
            <div className="scroll-horizontal">
              {suggestedProfiles.map((profile, index) => {
                const primaryPhoto = profile.photos?.find(p => p.is_primary) || profile.photos?.[0];
                const photoUrl = primaryPhoto?.photo_url || "/placeholder.svg";
                const age = calculateAge(profile.date_of_birth);

                return (
                  <motion.div
                    key={profile.user_id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="profile-card-horizontal flex-shrink-0 w-72"
                  >
                    {/* Photo */}
                    <div className="relative h-80 overflow-hidden rounded-t-3xl">
                      <img
                        src={photoUrl}
                        alt={profile.display_name}
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Like Button */}
                      <button 
                        onClick={() => handleLike(profile)}
                        className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg haptic hover:bg-white transition-colors"
                      >
                        <Heart className="h-5 w-5 text-primary" />
                      </button>

                      {/* Location Tag */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs font-medium text-foreground">
                          {profile.location_city || "Nearby"}
                        </span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      {/* Name and Age */}
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg text-foreground">
                          {profile.display_name}, {age}
                        </h3>
                        {profile.is_verified && (
                          <div className="verified-badge">
                            <CheckCircle2 className="h-3 w-3" />
                          </div>
                        )}
                      </div>

                      {/* Interests */}
                      {profile.interests && profile.interests.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {profile.interests.slice(0, 2).map((interest) => (
                            <span key={interest.id} className="interest-tag-secondary">
                              {interest.icon && <span className="mr-1">{interest.icon}</span>}
                              {interest.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Looking For Tag */}
                      {profile.looking_for && profile.looking_for.length > 0 && (
                        <div className="looking-for-tag inline-flex items-center gap-1 mb-3">
                          <span>💬</span>
                          <span className="capitalize">{profile.looking_for[0].replace('_', ' ')}</span>
                        </div>
                      )}

                      {/* Message Input */}
                      <div className="relative">
                        <Input
                          placeholder="Send them a message..."
                          className="pr-20 rounded-full bg-muted border-0 text-sm"
                          readOnly
                          onClick={() => navigate(`/messages`)}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Coins className="h-3 w-3" />
                          <span>1</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Everyone Section */}
        <section className="px-4 mb-8">
          <div className="section-header">
            <div>
              <h2 className="section-title">Everyone</h2>
              <p className="section-subtitle">Connect instantly</p>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">
              See all
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {everyoneProfiles.map((profile, index) => {
              const primaryPhoto = profile.photos?.find(p => p.is_primary) || profile.photos?.[0];
              const photoUrl = primaryPhoto?.photo_url || "/placeholder.svg";

              return (
                <motion.button
                  key={profile.user_id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleLike(profile)}
                  className="flex flex-col items-center gap-2 haptic"
                >
                  <div className="avatar-ring-online">
                    <div className="w-16 h-16 rounded-full overflow-hidden">
                      <img
                        src={photoUrl}
                        alt={profile.display_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-foreground truncate max-w-[64px]">
                    {profile.display_name.split(' ')[0]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Moods Button */}
      <button 
        onClick={() => navigate("/explore")}
        className="moods-button"
      >
        <Sparkles className="h-5 w-5" />
        Moods
      </button>
    </div>
  );
};

export default Discover;
