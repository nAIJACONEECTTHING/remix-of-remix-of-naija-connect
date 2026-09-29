import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart, Sparkles, Crown, Coins, Bell, Search,
  ChevronRight, Users, Radar, Radio, Flame, MessageCircle,
} from "lucide-react";
import { useMatches, useLikes } from "@/hooks/useDiscovery";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";
import { useCredits } from "@/hooks/useCredits";
import { useNearbyUsers } from "@/hooks/useExploreData";

const Discovery = () => {
  const navigate = useNavigate();
  const { data: matches } = useMatches();
  const { data: likesData } = useLikes();
  const { data: profile } = useProfile();
  const { data: photos } = useUserPhotos();
  const { balance: coinBalance } = useCredits();
  const { data: nearby } = useNearbyUsers(12);

  const likesCount = likesData?.count || 0;
  const matchCount = matches?.length || 0;
  const primaryPhoto = photos?.find((p) => p.is_primary) || photos?.[0];
  const people = nearby || [];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = profile?.display_name?.split(" ")[0] || "there";

  return (
    <div className="min-h-screen pb-28 bg-background">
      <div style={{ height: "calc(env(safe-area-inset-top) + 10px)" }} />

      {/* Header — welcome back row */}
      <header className="px-5 pt-2 pb-5 flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.94 }} onClick={() => navigate("/profile")} className="shrink-0">
          <div className="w-12 h-12 rounded-full p-[2px]" style={{ background: "var(--gradient-ring)" }}>
            <img
              src={primaryPhoto?.photo_url || "/placeholder.svg"}
              alt="Your profile"
              className="w-full h-full rounded-full object-cover border-2 border-background"
            />
          </div>
        </motion.button>

        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{greeting}</p>
          <h1 className="text-[19px] font-extrabold text-foreground truncate">{firstName}</h1>
        </div>

        <button
          onClick={() => navigate("/explore")}
          aria-label="Search people"
          className="disc-btn w-11 h-11"
        >
          <Search className="h-[18px] w-[18px] text-foreground/80" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => navigate("/likes")}
          aria-label="Notifications"
          className="disc-btn w-11 h-11 relative"
        >
          <Bell className="h-[18px] w-[18px] text-foreground/80" strokeWidth={1.5} />
          {likesCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold flex items-center justify-center">
              {likesCount > 99 ? "99+" : likesCount}
            </span>
          )}
        </button>
      </header>

      {/* Story rail — people online now */}
      {people.length > 0 && (
        <section className="pb-6">
          <div className="flex gap-4 overflow-x-auto scrollbar-hide px-5">
            {people.slice(0, 12).map((u, i) => (
              <motion.button
                key={u.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                className="flex flex-col items-center gap-2 shrink-0"
              >
                <div className="relative">
                  <div
                    className="w-[68px] h-[68px] rounded-full p-[2.5px]"
                    style={{ background: u.is_online ? "var(--gradient-ring)" : "hsl(0 0% 100% / 0.12)" }}
                  >
                    <img
                      src={u.photo_url || "/placeholder.svg"}
                      alt={u.display_name}
                      className="w-full h-full rounded-full object-cover border-2 border-background"
                    />
                  </div>
                  {u.is_online && (
                    <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[hsl(var(--online))] border-2 border-background" />
                  )}
                </div>
                <span className="text-[11px] font-semibold text-foreground/80 max-w-[70px] truncate">
                  {u.display_name.split(" ")[0]}
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Hero — start swiping */}
      <div className="px-5 mb-6">
        <motion.button
          whileTap={{ scale: 0.985 }}
          onClick={() => navigate("/encounters")}
          className="relative w-full overflow-hidden rounded-[30px] text-left"
          style={{ background: "var(--gradient-primary)", boxShadow: "0 26px 60px -20px hsl(var(--primary) / 0.65)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/10 to-transparent" />
          <div className="relative p-6 pt-14">
            <span className="chip chip-active mb-4">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> For you
            </span>
            <h2 className="heading-xl text-primary-foreground mb-2">Start swiping</h2>
            <p className="text-[13px] text-primary-foreground/80 mb-6 max-w-[240px]">
              Meet people who match your energy tonight.
            </p>
            <span
              className="inline-flex items-center gap-2 px-5 h-12 rounded-full bg-foreground text-background text-[13px] font-bold"
            >
              <Heart className="h-4 w-4" strokeWidth={1.5} /> Find matches
            </span>
          </div>
        </motion.button>
      </div>

      {/* Stat row */}
      <div className="px-5 mb-7 grid grid-cols-3 gap-2.5">
        {[
          { label: "Matches", value: matchCount, icon: Users, path: "/messages" },
          { label: "Likes", value: likesCount, icon: Heart, path: "/likes" },
          { label: "Coins", value: coinBalance, icon: Coins, path: "/buy-coins" },
        ].map((s) => (
          <motion.button
            key={s.label}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate(s.path)}
            className="surface-row p-4 text-left"
          >
            <s.icon className="h-4 w-4 text-primary mb-3" strokeWidth={1.5} />
            <span className="block text-[22px] font-extrabold text-foreground leading-none">{s.value}</span>
            <span className="block mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {s.label}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Quick destinations */}
      <div className="px-5 space-y-2.5">
        {[
          { icon: Radar, label: "Nearby radar", desc: "See who is close to you right now", path: "/nearby" },
          { icon: Radio, label: "Live rooms", desc: "Watch and join live hosts", path: "/live" },
          { icon: MessageCircle, label: "Chats", desc: "Continue your conversations", path: "/messages" },
          { icon: Flame, label: "Explore", desc: "Browse people by vibe and interest", path: "/explore" },
        ].map((a) => (
          <motion.button
            key={a.label}
            whileTap={{ scale: 0.985 }}
            onClick={() => navigate(a.path)}
            className="surface-row w-full p-4 flex items-center gap-4 text-left"
          >
            <span className="w-11 h-11 rounded-2xl flex items-center justify-center bg-primary/12 border border-primary/20">
              <a.icon className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-bold text-foreground">{a.label}</span>
              <span className="block text-[12px] text-muted-foreground truncate">{a.desc}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
          </motion.button>
        ))}

        <motion.button
          whileTap={{ scale: 0.985 }}
          onClick={() => navigate("/premium")}
          className="w-full p-4 rounded-[22px] flex items-center gap-4 text-left border border-primary/25"
          style={{ background: "linear-gradient(135deg, hsl(var(--primary) / 0.18), hsl(var(--secondary) / 0.14))" }}
        >
          <span
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Crown className="h-[18px] w-[18px] text-primary-foreground" strokeWidth={1.5} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[14px] font-bold text-foreground">Go Platinum</span>
            <span className="block text-[12px] text-muted-foreground">Priority likes and unlimited boosts</span>
          </span>
          <span
            className="text-[10px] font-extrabold uppercase tracking-wide px-3 py-1.5 rounded-full text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            Upgrade
          </span>
        </motion.button>
      </div>
    </div>
  );
};

export default Discovery;
