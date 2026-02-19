import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Heart, 
  Star, 
  MessageCircle, 
  Sparkles,
  Crown,
  Users,
  Zap,
  ChevronRight,
  Bell,
  Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMatches, useLikes } from "@/hooks/useDiscovery";
import { StoriesBar } from "@/components/stories/StoriesBar";
import { useLiveStreams } from "@/hooks/useLiveStream";

interface QuickMatch {
  id: string;
  name: string;
  photo: string;
  isNew: boolean;
}

const Discovery = () => {
  const navigate = useNavigate();
  const { data: matches } = useMatches();
  const { data: likesData } = useLikes();
  const { streams } = useLiveStreams();
  const [showWelcome, setShowWelcome] = useState(true);

  const likesCount = likesData?.count || 0;
  const matchCount = matches?.length || 0;

  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Convert matches to quick matches format
  const quickMatches: QuickMatch[] = (matches || []).slice(0, 10).map(match => ({
    id: match.id,
    name: match.display_name,
    photo: match.photo || "/placeholder.svg",
    isNew: new Date(match.matched_at).getTime() > Date.now() - 24 * 60 * 60 * 1000
  }));

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: "var(--gradient-primary)" }}
          >
            {/* LinkUp interlocking rings */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-white">
              <circle cx="9" cy="12" r="5" stroke="currentColor" strokeWidth="2.5" fill="none"/>
              <circle cx="15" cy="12" r="5" stroke="currentColor" strokeWidth="2.5" fill="none"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Meet&Fvck</h1>
            <p className="text-xs text-muted-foreground">Discover your match</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            className="relative"
            onClick={() => navigate("/likes")}
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            {likesCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                {likesCount > 99 ? "99+" : likesCount}
              </span>
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate("/premium")}
          >
            <Crown className="h-5 w-5 text-gold" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Stories Bar */}
        <StoriesBar />

        {/* Main Action Cards */}
        <div className="px-4 py-6 space-y-4">
          {/* Start Swiping Card */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full relative overflow-hidden rounded-3xl p-6 text-left"
            style={{ background: "var(--gradient-primary)" }}
            onClick={() => navigate("/encounters")}
            whileTap={{ scale: 0.98 }}
          >
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Heart className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Start Swiping</h3>
                  <p className="text-white/80 text-sm">Find your next connection</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-white/70 text-sm">New profiles nearby</span>
                <ChevronRight className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          </motion.button>

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Likes Card */}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-gold/20 to-amber-500/20 border border-gold/30 text-left"
              onClick={() => navigate("/likes")}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
                  <Heart className="h-5 w-5 text-gold fill-gold" />
                </div>
                <div>
                  <span className="text-2xl font-bold text-foreground">{likesCount}</span>
                  <p className="text-xs text-muted-foreground">Likes you</p>
                </div>
              </div>
              {likesCount > 0 && (
                <p className="text-xs text-gold">See who likes you →</p>
              )}
            </motion.button>

            {/* Matches Card */}
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-success/20 to-emerald-500/20 border border-success/30 text-left"
              onClick={() => navigate("/messages")}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-success/20 flex items-center justify-center">
                  <MessageCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <span className="text-2xl font-bold text-foreground">{matchCount}</span>
                  <p className="text-xs text-muted-foreground">Matches</p>
                </div>
              </div>
              {matchCount > 0 && (
                <p className="text-xs text-success">Start chatting →</p>
              )}
            </motion.button>
          </div>

          {/* Quick Matches */}
          {quickMatches.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl p-4 border border-border/50"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">New Matches</h3>
                <Button variant="ghost" size="sm" className="text-primary text-xs" onClick={() => navigate("/messages")}>
                  View all
                </Button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
                {quickMatches.map((match) => (
                  <button
                    key={match.id}
                    onClick={() => navigate("/messages")}
                    className="flex-shrink-0 text-center group"
                  >
                    <div className="relative">
                      <div className={`w-16 h-16 rounded-full p-0.5 ${match.isNew ? 'bg-gradient-to-br from-primary to-secondary' : 'bg-border'}`}>
                        <img
                          src={match.photo}
                          alt={match.name}
                          className="w-full h-full rounded-full object-cover border-2 border-background"
                        />
                      </div>
                      {match.isNew && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                          <Sparkles className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-foreground mt-2 truncate w-16">{match.name}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Watch Live Streams */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="w-full relative overflow-hidden rounded-2xl p-4 text-left flex items-center gap-4"
            style={{ background: "var(--gradient-live)" }}
            onClick={() => navigate("/live")}
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Video className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-white">Watch Live Streams</h3>
              <p className="text-sm text-white/80">
                {streams.length > 0 ? `${streams.length} people streaming now` : "See who's live"}
              </p>
            </div>
            {streams.length > 0 && (
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                {streams.length} LIVE
              </span>
            )}
            <ChevronRight className="h-5 w-5 text-white/60" />
          </motion.button>

          {/* Explore Card */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full rounded-2xl p-4 bg-card border border-border/50 text-left flex items-center gap-4"
            onClick={() => navigate("/explore")}
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-tertiary/20 to-cyan-500/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-tertiary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Explore Interests</h3>
              <p className="text-sm text-muted-foreground">Find people by what they love</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </motion.button>

          {/* Boost Card */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full rounded-2xl p-4 bg-gradient-to-br from-secondary/10 to-purple-500/10 border border-secondary/30 text-left flex items-center gap-4"
            onClick={() => navigate("/premium")}
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Zap className="h-6 w-6 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Boost Your Profile</h3>
              <p className="text-sm text-muted-foreground">Get 10x more views for 30 min</p>
            </div>
            <span className="text-xs font-semibold text-secondary bg-secondary/20 px-3 py-1 rounded-full">
              Upgrade
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Discovery;
