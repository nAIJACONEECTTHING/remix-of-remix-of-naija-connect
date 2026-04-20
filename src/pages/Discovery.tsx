import { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart, Sparkles, Crown, Coins,
  ChevronRight, Users, Star, ArrowRight,
  Flame, MapPin, Zap,
} from "lucide-react";
import { useMatches, useLikes } from "@/hooks/useDiscovery";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";
import { useCredits } from "@/hooks/useCredits";

const Discovery = () => {
  const navigate = useNavigate();
  const { data: matches } = useMatches();
  const { data: likesData } = useLikes();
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
    <div className="min-h-screen pb-28 relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 45%, hsl(260 30% 4%) 100%)" }}>

      {/* Ambient glow blobs */}
      <div className="pointer-events-none absolute -top-32 -left-20 w-72 h-72 rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(320 85% 62% / 0.5), transparent 70%)" }} />
      <div className="pointer-events-none absolute top-40 -right-20 w-72 h-72 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(275 80% 60% / 0.5), transparent 70%)" }} />

      {/* Header */}
      <header className="relative px-5 pt-3 pb-2 flex items-center justify-between"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/profile")} className="shrink-0">
          <div className="w-11 h-11 rounded-full p-[2px]" style={{ background: "var(--gradient-ring)" }}>
            <div className="w-full h-full rounded-full overflow-hidden bg-background">
              <img src={primaryPhoto?.photo_url || "/placeholder.svg"} alt=""
                className="w-full h-full object-cover" />
            </div>
          </div>
        </motion.button>

        <h1 className="text-[18px] font-extrabold tracking-tight text-white">
          meet<span className="text-primary">&</span>fvck
        </h1>

        <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate("/buy-coins")}
          className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-white/8 backdrop-blur-xl border border-white/10">
          <Coins className="h-3.5 w-3.5 text-gold" strokeWidth={2.5} />
          <span className="text-[12px] font-bold text-white">{coinBalance}</span>
        </motion.button>
      </header>

      {/* Greeting */}
      <div className="relative px-5 pb-5 pt-2">
        <p className="text-[11px] text-white/50 font-medium uppercase tracking-widest">{greeting}</p>
        <h2 className="text-[26px] font-bold text-white tracking-tight mt-1">
          {firstName} <span className="text-primary">🔥</span>
        </h2>
      </div>

      {/* HERO CARD — Start Swiping */}
      <div className="relative px-5 mb-6">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/encounters")}
          className="relative w-full aspect-[4/5] max-h-[55vh] rounded-[32px] overflow-hidden group"
          style={{ boxShadow: "0 24px 60px -12px hsl(var(--primary) / 0.45)" }}
        >
          {/* Background gradient + image */}
          <div className="absolute inset-0" style={{ background: "var(--gradient-primary)" }} />
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(15_90%_60%/0.4)] via-transparent to-[hsl(275_80%_60%/0.6)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

          {/* Animated glow */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-3xl"
            style={{ background: "hsl(15 90% 60% / 0.6)" }}
          />

          {/* Top badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full text-[10px] font-bold text-white bg-white/15 backdrop-blur-xl border border-white/20 flex items-center gap-1">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} /> FOR YOU
            </span>
          </div>
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1.5 rounded-full text-[10px] font-bold text-white bg-black/30 backdrop-blur-xl border border-white/10 flex items-center gap-1">
              <Flame className="h-3 w-3 text-tertiary" strokeWidth={2.5} /> HOT
            </span>
          </div>

          {/* Bottom content */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h3 className="text-[32px] font-extrabold text-white leading-none mb-1.5 tracking-tight">Start Swiping</h3>
            <p className="text-white/70 text-[13px] mb-5">Discover people who match your vibe</p>
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-white"
                style={{ boxShadow: "0 8px 24px hsl(var(--primary) / 0.6)" }}
              >
                <Heart className="h-7 w-7" strokeWidth={2.5} style={{ color: "hsl(var(--primary))", fill: "hsl(var(--primary))" }} />
              </motion.div>
              <span className="text-white text-[13px] font-semibold flex items-center gap-1">
                Tap to explore <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Gradient stat tiles */}
      <div className="relative px-5 mb-6">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Matches", value: matchCount, icon: Users, gradient: "linear-gradient(135deg, hsl(320 85% 62%), hsl(275 80% 60%))", path: "/messages" },
            { label: "Likes", value: likesCount, icon: Heart, gradient: "linear-gradient(135deg, hsl(15 90% 60%), hsl(320 85% 62%))", path: "/likes" },
            { label: "Coins", value: coinBalance, icon: Coins, gradient: "linear-gradient(135deg, hsl(45 95% 55%), hsl(15 90% 60%))", path: "/buy-coins" },
          ].map((s) => (
            <motion.button
              key={s.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(s.path)}
              className="relative p-3.5 rounded-2xl overflow-hidden text-left"
              style={{ background: s.gradient, boxShadow: "0 8px 24px hsl(var(--primary) / 0.2)" }}
            >
              <div className="absolute top-2 right-2 opacity-30">
                <s.icon className="h-5 w-5 text-white" strokeWidth={2} />
              </div>
              <span className="text-[22px] font-extrabold text-white block leading-none">{s.value}</span>
              <span className="text-[10px] text-white/85 font-semibold uppercase tracking-wider mt-2 block">{s.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* New Matches */}
      {(matches || []).length > 0 && (
        <section className="relative mb-6">
          <div className="flex items-center justify-between px-5 mb-3">
            <h2 className="text-[12px] font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              <Star className="h-3.5 w-3.5 text-tertiary" strokeWidth={2.5} />
              New Matches
            </h2>
            <button onClick={() => navigate("/messages")} className="text-[11px] text-primary font-bold uppercase tracking-wider">
              See all
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto px-5 pb-1 scrollbar-hide">
            {(matches || []).slice(0, 10).map((match: any, i: number) => (
              <motion.button
                key={match.id}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => navigate("/messages")}
                className="flex-shrink-0 text-center"
              >
                <div className="relative">
                  <div className="w-[68px] h-[68px] rounded-full p-[2.5px]" style={{ background: "var(--gradient-ring)" }}>
                    <img src={match.photo || "/placeholder.svg"} alt={match.display_name}
                      className="w-full h-full rounded-full object-cover border-2 border-background" />
                  </div>
                  {new Date(match.matched_at).getTime() > Date.now() - 86400000 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: "var(--gradient-primary)", boxShadow: "0 2px 8px hsl(var(--primary) / 0.6)" }}>
                      <Sparkles className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-white mt-1.5 truncate w-[68px] font-semibold">
                  {match.display_name?.split(" ")[0]}
                </p>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <div className="relative px-5 space-y-2">
        {[
          { icon: Users, label: "Explore People", desc: "Find people by interests", color: "tertiary", path: "/explore" },
          { icon: MapPin, label: "Nearby", desc: "See who's around you", color: "success", path: "/nearby" },
          { icon: Zap, label: "Live Now", desc: "Watch live streamers", color: "secondary", path: "/live" },
        ].map((a) => (
          <motion.button
            key={a.label}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(a.path)}
            className="w-full rounded-2xl p-4 bg-white/[0.04] backdrop-blur-xl border border-white/8 text-left flex items-center gap-3.5"
          >
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: `hsl(var(--${a.color}) / 0.15)` }}>
              <a.icon className="h-5 w-5" strokeWidth={2} style={{ color: `hsl(var(--${a.color}))` }} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white text-[14px]">{a.label}</h3>
              <p className="text-[11px] text-white/50">{a.desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/30" strokeWidth={2} />
          </motion.button>
        ))}

        {/* Premium */}
        <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/premium")}
          className="w-full rounded-2xl p-4 text-left flex items-center gap-3.5 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, hsl(320 85% 62% / 0.18), hsl(275 80% 60% / 0.18))", border: "1px solid hsl(var(--primary) / 0.25)" }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 4px 16px hsl(var(--primary) / 0.4)" }}>
            <Crown className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-[14px]">Go Premium</h3>
            <p className="text-[11px] text-white/60">Unlimited likes & superpowers</p>
          </div>
          <span className="text-[10px] font-extrabold text-white px-3 py-1.5 rounded-full"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 2px 12px hsl(var(--primary) / 0.5)" }}>
            UPGRADE
          </span>
        </motion.button>
      </div>
    </div>
  );
};

export default Discovery;
