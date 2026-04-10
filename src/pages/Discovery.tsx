import { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart, Sparkles, Crown, Coins,
  ChevronRight, Users, Star, ArrowRight,
  Zap, MapPin
} from "lucide-react";
import { useMatches, useLikes } from "@/hooks/useDiscovery";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";
import { useCredits } from "@/hooks/useCredits";

const Discovery = () => {
  const navigate = useNavigate();
  const { data: matches } = useMatches();
  const { data: likesData } = useLikes();
  const { streams } = useLiveStreams();
  const { data: profile } = useProfile();
  const { data: photos } = useUserPhotos();
  const { balance: coinBalance } = useCredits();
  const [refreshing, setRefreshing] = useState(false);

  const likesCount = likesData?.count || 0;
  const matchCount = matches?.length || 0;
  const primaryPhoto = photos?.find(p => p.is_primary) || photos?.[0];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = profile?.display_name?.split(" ")[0] || "there";

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Header — Minimal */}
        <div className="px-5 pt-5 pb-2 flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/profile")} className="shrink-0">
            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-primary/30">
              <img
                src={primaryPhoto?.photo_url || "/placeholder.svg"}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          </motion.button>

          <h1 className="text-lg font-bold text-gradient-primary tracking-tight">
            Meet&Fvck
          </h1>

          <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/buy-coins")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50 border border-border/20">
            <Coins className="h-3.5 w-3.5 text-gold" />
            <span className="text-xs font-semibold text-gold">{coinBalance}</span>
          </motion.button>
        </div>

        {/* Greeting */}
        <div className="px-5 pb-5 pt-1">
          <p className="text-xs text-muted-foreground font-medium">{greeting},</p>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">{firstName} ✨</h2>
        </div>

        {/* Hero CTA — Start Swiping */}
        <div className="px-5 mb-6">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/encounters")}
            className="relative w-full aspect-[4/5] max-h-[50vh] rounded-3xl overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-secondary/15 to-tertiary/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            {/* Floating elements */}
            <div className="absolute top-8 right-10 w-2 h-2 rounded-full bg-primary/40 animate-float" />
            <div className="absolute top-24 left-8 w-1.5 h-1.5 rounded-full bg-secondary/50 animate-float" style={{ animationDelay: '1s' }} />

            <div className="absolute top-4 left-4">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-white/90 glass-light flex items-center gap-1">
                <Sparkles className="h-2.5 w-2.5" /> For You
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="text-2xl font-bold text-white mb-0.5">Start Swiping</h3>
              <p className="text-white/40 text-xs mb-4">Discover people who match your vibe</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-primary transition-transform group-hover:scale-110"
                  style={{ boxShadow: '0 4px 20px hsla(350, 80%, 60%, 0.3)' }}>
                  <Heart className="h-6 w-6 text-white" />
                </div>
                <span className="text-white/50 text-xs font-medium flex items-center gap-1">
                  Tap to explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Quick Stats */}
        <div className="px-5 mb-6">
          <div className="flex gap-2">
            {[
              { label: "Matches", value: matchCount, color: "text-foreground", path: "/messages" },
              { label: "Likes", value: likesCount, color: "text-primary", path: "/likes" },
              { label: "Coins", value: coinBalance, color: "text-gold", path: "/buy-coins" },
            ].map((stat) => (
              <motion.button key={stat.label} whileTap={{ scale: 0.96 }} onClick={() => navigate(stat.path)}
                className="flex-1 p-3.5 rounded-2xl bg-card/50 border border-border/20 text-center">
                <span className={`text-xl font-bold ${stat.color} block leading-none`}>{stat.value}</span>
                <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider mt-1 block">{stat.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* New Matches */}
        {(matches || []).length > 0 && (
          <section className="mb-5">
            <div className="flex items-center justify-between px-5 mb-2.5">
              <h2 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 text-gold" />
                New Matches
              </h2>
              <button onClick={() => navigate("/messages")} className="text-[10px] text-primary font-medium">See all</button>
            </div>
            <div className="flex gap-2.5 overflow-x-auto px-5 pb-1 scrollbar-hide">
              {(matches || []).slice(0, 10).map((match: any, i: number) => (
                <motion.button
                  key={match.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => navigate("/messages")}
                  className="flex-shrink-0 text-center"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-primary">
                      <img src={match.photo || "/placeholder.svg"} alt={match.display_name}
                        className="w-full h-full rounded-full object-cover border-2 border-background" />
                    </div>
                    {new Date(match.matched_at).getTime() > Date.now() - 86400000 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <Sparkles className="h-2.5 w-2.5 text-white" />
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-foreground mt-1.5 truncate w-16 font-medium">{match.display_name?.split(" ")[0]}</p>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Quick Actions */}
        <div className="px-5 space-y-2 pb-8">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/explore")}
            className="w-full rounded-2xl p-3.5 bg-card/40 border border-border/15 text-left flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary/10 flex items-center justify-center">
              <Users className="h-4.5 w-4.5 text-tertiary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground text-sm">Explore People</h3>
              <p className="text-[11px] text-muted-foreground">Find people by interests</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/nearby")}
            className="w-full rounded-2xl p-3.5 bg-card/40 border border-border/15 text-left flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <MapPin className="h-4.5 w-4.5 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground text-sm">Nearby</h3>
              <p className="text-[11px] text-muted-foreground">See who's around you</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/premium")}
            className="w-full rounded-2xl p-3.5 bg-card/40 border border-primary/10 text-left flex items-center gap-3 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/3 to-secondary/3" />
            <div className="relative w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Crown className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="relative flex-1 min-w-0">
              <h3 className="font-semibold text-foreground text-sm">Go Premium</h3>
              <p className="text-[11px] text-muted-foreground">Unlimited likes & more</p>
            </div>
            <span className="relative text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">Upgrade</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Discovery;
