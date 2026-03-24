import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart, Sparkles, Crown, Coins,
  ChevronRight, Eye, TrendingUp, Users,
  Compass, Zap, Radio, Star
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
            <div className="w-12 h-12 rounded-full p-[2.5px] bg-gradient-primary animate-pulse-glow">
              <img
                src={primaryPhoto?.photo_url || "/placeholder.svg"}
                alt=""
                className="w-full h-full rounded-full object-cover border-2 border-background"
              />
            </div>
          </motion.button>
          <h1 className="text-xl font-bold text-gradient-primary">
            Meet<span className="text-foreground">&</span>Fvck
          </h1>
          <div className="flex items-center gap-2">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/buy-coins")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass border border-gold/20">
              <Coins className="h-3.5 w-3.5 text-gold" />
              <span className="text-xs font-bold text-gold">{coinBalance}</span>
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
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/encounters")}
            className="relative w-full aspect-[3/4] max-h-[55vh] rounded-3xl overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-secondary/20 to-tertiary/30 animate-gradient" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            {/* Floating particles */}
            <div className="absolute top-8 right-8 w-3 h-3 rounded-full bg-primary/40 animate-float" />
            <div className="absolute top-20 left-12 w-2 h-2 rounded-full bg-secondary/50 animate-float" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-32 right-16 w-2.5 h-2.5 rounded-full bg-tertiary/40 animate-float" style={{ animationDelay: '2s' }} />
            
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1.5 rounded-full text-xs font-bold text-white flex items-center gap-1.5 glass-light">
                <Sparkles className="h-3 w-3" /> For You
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="text-3xl font-bold text-white mb-1 tracking-tight">Start Swiping</h3>
              <p className="text-white/50 text-sm mb-5">Discover people who match your vibe</p>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full flex items-center justify-center bg-gradient-primary glow-primary transition-transform group-hover:scale-110">
                  <Heart className="h-7 w-7 text-white" />
                </div>
                <span className="text-white/70 text-sm font-medium">Tap to explore →</span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Quick Stats - Glass Cards */}
        <div className="px-5 mb-5">
          <div className="flex gap-2.5">
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/messages")}
              className="flex-1 p-4 rounded-2xl glass border border-border/20 text-center card-hover">
              <span className="text-2xl font-bold text-foreground block">{matchCount}</span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Matches</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/likes")}
              className="flex-1 p-4 rounded-2xl glass border border-secondary/20 text-center card-hover">
              <span className="text-2xl font-bold text-secondary block">{likesCount}</span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Likes</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/buy-coins")}
              className="flex-1 p-4 rounded-2xl glass border border-gold/20 text-center card-hover">
              <span className="text-2xl font-bold text-gold block">{coinBalance}</span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Coins</span>
            </motion.button>
          </div>
        </div>

        {/* New Matches */}
        {(matches || []).length > 0 && (
          <section className="mb-5">
            <div className="flex items-center justify-between px-5 mb-3">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Star className="h-4 w-4 text-gold" />
                New Matches
              </h2>
              <button onClick={() => navigate("/messages")} className="text-xs text-primary font-medium">See all</button>
            </div>
            <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide">
              {(matches || []).slice(0, 10).map((match: any, i: number) => (
                <motion.button
                  key={match.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => navigate("/messages")}
                  className="flex-shrink-0 text-center"
                >
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full p-[2.5px] bg-gradient-primary">
                      <img src={match.photo || "/placeholder.svg"} alt={match.display_name}
                        className="w-full h-full rounded-full object-cover border-2 border-background" />
                    </div>
                    {new Date(match.matched_at).getTime() > Date.now() - 86400000 && (
                      <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-gradient-primary flex items-center justify-center shadow-lg">
                        <Sparkles className="h-3 w-3 text-white" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-foreground mt-2 truncate w-20 font-medium">{match.display_name?.split(" ")[0]}</p>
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
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Radio className="h-4 w-4 text-live" />
                  Live Now
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-live/20 text-live text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-live animate-pulse" />
                  {streams.length}
                </span>
              </div>
              <button onClick={() => navigate("/live")} className="text-xs text-primary font-medium">View all</button>
            </div>
            <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide">
              {streams.slice(0, 4).map((stream: any) => (
                <motion.button key={stream.id} whileTap={{ scale: 0.95 }} onClick={() => navigate("/live")}
                  className="flex-shrink-0 relative w-32 aspect-[3/4] rounded-2xl overflow-hidden bg-card border border-border/20 card-hover">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-muted to-secondary/20" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-2.5 left-2.5 badge-live text-[8px] px-1.5 py-0.5">
                    LIVE
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <p className="text-white text-xs font-semibold truncate">{stream.title || "Live Stream"}</p>
                    <p className="text-white/50 text-[10px] flex items-center gap-0.5 mt-0.5">
                      <Eye className="h-3 w-3" /> {stream.viewer_count || 0}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Earn Coins Banner */}
        <div className="px-5 mb-5">
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/messages")}
            className="w-full rounded-2xl p-4 text-left flex items-center gap-3 glass border border-gold/15 card-hover">
            <div className="w-12 h-12 rounded-xl bg-gradient-gold flex items-center justify-center shadow-lg glow-gold">
              <TrendingUp className="h-5 w-5 text-background" />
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
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/explore")}
            className="w-full rounded-2xl p-4 glass border border-border/20 text-left flex items-center gap-3 card-hover">
            <div className="w-12 h-12 rounded-xl bg-tertiary/15 flex items-center justify-center">
              <Users className="h-5 w-5 text-tertiary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">Explore Interests</h3>
              <p className="text-xs text-muted-foreground">Find people by what they love</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </motion.button>

          <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/premium")}
            className="w-full rounded-2xl p-4 glass border border-secondary/25 text-left flex items-center gap-3 card-hover overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-secondary/5 to-primary/5" />
            <div className="relative w-12 h-12 rounded-xl bg-secondary/15 flex items-center justify-center">
              <Crown className="h-5 w-5 text-secondary" />
            </div>
            <div className="relative flex-1">
              <h3 className="font-semibold text-foreground text-sm">Go Premium</h3>
              <p className="text-xs text-muted-foreground">Unlimited likes, see who likes you</p>
            </div>
            <span className="relative text-xs font-bold text-secondary bg-secondary/15 px-3 py-1.5 rounded-full border border-secondary/20">Upgrade</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Discovery;
