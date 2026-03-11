import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart, Sparkles, Crown, Coins, Bot, Radio,
  ChevronRight, Eye, TrendingUp, Users, Flame,
  Compass, MessageCircle, Zap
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

  return (
    <div className="page-container bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/profile")} className="shrink-0">
            <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-br from-primary to-secondary">
              <img
                src={primaryPhoto?.photo_url || "/placeholder.svg"}
                alt=""
                className="w-full h-full rounded-full object-cover border-2 border-background"
              />
            </div>
          </motion.button>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Meet<span className="text-foreground">&</span>Fvck
          </h1>
          <div className="flex items-center gap-2">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/buy-coins")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/25">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-bold text-amber-400">{coinBalance}</span>
            </motion.button>
          </div>
        </div>

        {/* Greeting */}
        <div className="px-5 pb-4">
          <p className="text-sm text-muted-foreground">{greeting},</p>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">{firstName}</h2>
        </div>

        {/* For You Hero Card */}
        <div className="px-5 mb-5">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/encounters")}
            className="relative w-full aspect-[3/4] max-h-[55vh] rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-muted to-secondary/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1.5"
                style={{ background: "var(--gradient-primary)" }}>
                <Sparkles className="h-3 w-3" /> For You
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="text-2xl font-bold text-white mb-1">Start Swiping</h3>
              <p className="text-white/60 text-sm mb-4">Discover people who match your vibe</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
                  <Heart className="h-6 w-6 text-white" />
                </div>
                <span className="text-white/80 text-sm font-medium">Tap to explore →</span>
              </div>
            </div>
          </motion.button>
        </div>


        {/* New Matches */}
        {(matches || []).length > 0 && (
          <section className="mb-5">
            <div className="flex items-center justify-between px-5 mb-3">
              <h2 className="text-sm font-bold text-foreground">New Matches</h2>
              <button onClick={() => navigate("/messages")} className="text-xs text-primary font-medium">See all</button>
            </div>
            <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide">
              {(matches || []).slice(0, 10).map((match: any, i: number) => (
                <motion.button
                  key={match.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/messages")}
                  className="flex-shrink-0 text-center"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-primary to-secondary">
                      <img src={match.photo || "/placeholder.svg"} alt={match.display_name}
                        className="w-full h-full rounded-full object-cover border-2 border-background" />
                    </div>
                    {new Date(match.matched_at).getTime() > Date.now() - 86400000 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <Sparkles className="h-2.5 w-2.5 text-white" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-foreground mt-1.5 truncate w-16 font-medium">{match.display_name?.split(" ")[0]}</p>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Live Now */}
        {streams.length > 0 && (
          <section className="mb-5">
            <div className="flex items-center justify-between px-5 mb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-foreground">Live Now</h2>
                <span className="px-2 py-0.5 rounded-full bg-destructive/20 text-destructive text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
                  {streams.length}
                </span>
              </div>
              <button onClick={() => navigate("/live")} className="text-xs text-primary font-medium">View all</button>
            </div>
            <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide">
              {streams.slice(0, 4).map((stream: any) => (
                <motion.button key={stream.id} whileTap={{ scale: 0.95 }} onClick={() => navigate("/live")}
                  className="flex-shrink-0 relative w-28 aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border/20">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-muted to-secondary/20" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-destructive/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <span className="text-[9px] text-white font-bold">LIVE</span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <p className="text-white text-xs font-medium truncate">{stream.title || "Live Stream"}</p>
                    <p className="text-white/60 text-[10px] flex items-center gap-0.5">
                      <Eye className="h-3 w-3" /> {stream.viewer_count || 0}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Quick Stats */}
        <div className="px-5 mb-5">
          <div className="flex gap-2">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/messages")}
              className="flex-1 p-3.5 rounded-2xl bg-card border border-border/30 text-center">
              <span className="text-xl font-bold text-foreground block">{matchCount}</span>
              <span className="text-[10px] text-muted-foreground">Matches</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/likes")}
              className="flex-1 p-3.5 rounded-2xl bg-card border border-border/30 text-center">
              <span className="text-xl font-bold text-foreground block">{likesCount}</span>
              <span className="text-[10px] text-muted-foreground">Likes</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/buy-coins")}
              className="flex-1 p-3.5 rounded-2xl bg-card border border-border/30 text-center">
              <span className="text-xl font-bold text-amber-400 block">{coinBalance}</span>
              <span className="text-[10px] text-muted-foreground">Coins</span>
            </motion.button>
          </div>
        </div>

        {/* Earn Coins Banner */}
        <div className="px-5 mb-5">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/messages")}
            className="w-full rounded-2xl p-4 text-left flex items-center gap-3 bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border border-amber-500/20">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-foreground text-sm">Earn Coins Chatting</h3>
              <p className="text-xs text-muted-foreground">1 coin every 3 messages</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </motion.button>
        </div>

        {/* Explore & Premium */}
        <div className="px-5 space-y-2.5 pb-8">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/explore")}
            className="w-full rounded-2xl p-4 bg-card border border-border/30 text-left flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-tertiary/15 flex items-center justify-center">
              <Users className="h-5 w-5 text-tertiary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">Explore Interests</h3>
              <p className="text-xs text-muted-foreground">Find people by what they love</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/premium")}
            className="w-full rounded-2xl p-4 bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/20 text-left flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-secondary/15 flex items-center justify-center">
              <Crown className="h-5 w-5 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">Go Premium</h3>
              <p className="text-xs text-muted-foreground">Unlimited likes, see who likes you</p>
            </div>
            <span className="text-xs font-bold text-secondary bg-secondary/15 px-3 py-1 rounded-full">Upgrade</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Discovery;
