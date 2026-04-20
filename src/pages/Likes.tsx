import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Heart, Crown, Loader2, Sparkles, CheckCircle2, MapPin, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLikes, useSwipe } from "@/hooks/useDiscovery";

const Likes = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: likesData, isLoading, refetch } = useLikes();
  const swipeMutation = useSwipe();
  const [activeTab, setActiveTab] = useState<"likes" | "topPicks">("likes");

  const handleLikeBack = async (userId: string, displayName: string) => {
    try {
      const result = await swipeMutation.mutateAsync({
        targetUserId: userId,
        action: "like",
      });

      if (result.isMatch) {
        toast({
          title: "It's a Match! 🎉",
          description: `You and ${displayName} can now chat!`,
        });
        refetch();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="page-container items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading likes...</p>
      </div>
    );
  }

  const canSee = likesData?.canSee ?? false;
  const likes = likesData?.likes ?? [];
  const count = (likesData as any)?.count ?? likes.length;

  // Mock blurred profiles for the preview
  const blurredProfiles = [
    { id: 1, name: "Sarah", age: 24, verified: true, active: true, education: "University of Lagos" },
    { id: 2, name: "Amina", age: 26, verified: false, active: true, education: null },
    { id: 3, name: "Grace", age: 23, verified: true, active: false, education: "Covenant University" },
    { id: 4, name: "Chioma", age: 25, verified: false, active: true, education: null },
  ];

  return (
    <div className="page-container" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      {/* Header */}
      <header className="px-4 py-4">
        <div className="flex items-center justify-center">
          <div className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 0 20px hsl(var(--primary) / 0.5)" }}>
            <Heart className="h-4 w-4 text-white fill-white" />
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-4 border-b border-border">
          <button
            onClick={() => setActiveTab("likes")}
            className={`pb-3 px-1 text-sm font-semibold transition-colors relative ${
              activeTab === "likes" 
                ? "text-foreground" 
                : "text-muted-foreground"
            }`}
          >
            {count} likes
            {activeTab === "likes" && (
              <motion.div 
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
              />
            )}
          </button>
          <button
            onClick={() => setActiveTab("topPicks")}
            className={`pb-3 px-1 text-sm font-semibold transition-colors relative flex items-center gap-1 ${
              activeTab === "topPicks" 
                ? "text-foreground" 
                : "text-muted-foreground"
            }`}
          >
            Top Picks
            <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
            {activeTab === "topPicks" && (
              <motion.div 
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
              />
            )}
          </button>
        </div>
      </div>

      {activeTab === "likes" ? (
        <>
          {/* Subheader */}
          <div className="px-4 mb-4">
            <p className="text-sm text-muted-foreground">
              {canSee 
                ? "People who liked your profile" 
                : "Upgrade to Gold to see people who have already liked you."
              }
            </p>
          </div>

          {!canSee ? (
            <div className="flex-1 px-4">
              {/* Blurred Grid - Tinder Style */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {blurredProfiles.slice(0, Math.min(count || 4, 4)).map((profile, i) => (
                  <motion.div
                    key={profile.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted"
                  >
                    {/* Blurred background gradient */}
                    <div 
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(135deg, 
                          hsl(${338 + i * 20} 60% 70%) 0%, 
                          hsl(${280 + i * 15} 50% 65%) 100%)`,
                        filter: "blur(20px)",
                      }}
                    />
                    
                    {/* Blur overlay */}
                    <div className="absolute inset-0 backdrop-blur-xl bg-white/10" />
                    
                    {/* Verified badge */}
                    {profile.verified && (
                      <div className="absolute top-3 left-3 z-10">
                        <CheckCircle2 className="h-5 w-5 text-tertiary fill-white" />
                      </div>
                    )}

                    {/* Recently active indicator */}
                    {profile.active && (
                      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-black/40 backdrop-blur-sm">
                        <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                        <span className="text-[10px] text-white font-medium">Recently active</span>
                      </div>
                    )}

                    {/* Profile info at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-white font-semibold text-lg blur-[3px]">{profile.name}</span>
                        <span className="text-white/80 text-lg">{profile.age}</span>
                      </div>
                      {profile.education && (
                        <div className="flex items-center gap-1 text-white/60 text-xs">
                          <GraduationCap className="h-3 w-3" />
                          <span className="blur-[2px]">{profile.education}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTA Button - Magenta gradient */}
              <Button 
                className="w-full rounded-full py-6 text-lg font-bold text-white border-0 hover:opacity-95"
                style={{ background: "var(--gradient-primary)", boxShadow: "0 0 32px hsl(var(--primary) / 0.55), 0 8px 24px hsl(var(--primary) / 0.4)" }}
                onClick={() => navigate("/premium")}
              >
                <Crown className="h-5 w-5 mr-2" />
                SEE WHO LIKES YOU
              </Button>
            </div>
          ) : likes.length === 0 ? (
            <div className="flex-1 px-4 flex flex-col items-center justify-center text-center">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="empty-state-icon"
              >
                <Sparkles className="h-10 w-10 text-muted-foreground" />
              </motion.div>
              <h2 className="font-display text-xl font-bold text-foreground mb-2">
                No likes yet
              </h2>
              <p className="text-muted-foreground max-w-xs">
                Keep swiping and improving your profile. The likes will come!
              </p>
            </div>
          ) : (
            <div className="flex-1 px-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                {likes.map((like: any, index: number) => (
                  <motion.div
                    key={like.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden group"
                  >
                    <img
                      src={like.swiper?.photo_url || "/placeholder.svg"}
                      alt={like.swiper?.display_name}
                      className="h-full w-full object-cover"
                    />

                    {/* Super Like Badge */}
                    {like.action === "super_like" && (
                      <div className="absolute top-3 right-3 px-2 py-1 rounded-md bg-tertiary text-tertiary-foreground text-xs font-medium flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Super
                      </div>
                    )}

                    {/* Info Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                      <h3 className="font-semibold text-white text-lg">
                        {like.swiper?.display_name}
                      </h3>
                      <p className="text-xs text-white/70">
                        Tap to like back
                      </p>
                    </div>

                    {/* Like Back Button */}
                    <button
                      onClick={() => handleLikeBack(like.swiper_id, like.swiper?.display_name)}
                      disabled={swipeMutation.isPending}
                      className="absolute inset-0 flex items-center justify-center bg-primary/0 hover:bg-primary/20 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <div className="w-14 h-14 rounded-full bg-success flex items-center justify-center shadow-lg">
                        <Heart className="h-7 w-7 text-white fill-current" />
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Top Picks Tab */
        <div className="flex-1 px-4 flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 rounded-full p-[3px] mb-5"
            style={{ background: "var(--gradient-ring)", boxShadow: "0 0 32px hsl(var(--primary) / 0.45)" }}
          >
            <div className="w-full h-full rounded-full bg-background/50 flex items-center justify-center">
              <Crown className="h-10 w-10" style={{ color: "hsl(var(--primary-glow))" }} />
            </div>
          </motion.div>
          <h2 className="font-display text-xl font-bold text-foreground mb-2">
            Top Picks
          </h2>
          <p className="text-muted-foreground max-w-xs mb-6">
            Get curated profiles selected just for you every day with Premium.
          </p>
          <Button 
            className="rounded-full px-8 text-white border-0 hover:opacity-95"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 0 24px hsl(var(--primary) / 0.5)" }}
            onClick={() => navigate("/premium")}
          >
            Unlock Top Picks
          </Button>
        </div>
      )}
    </div>
  );
};

export default Likes;