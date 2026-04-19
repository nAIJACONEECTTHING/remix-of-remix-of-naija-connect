import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Bell, MapPin, MessageCircle, Heart, Star, Flame, Users, Zap } from "lucide-react";
import { useNearbyUsers } from "@/hooks/useExploreData";

const intentFilters = [
  { id: "all", label: "All", icon: Flame },
  { id: "casual", label: "Casual", icon: Zap },
  { id: "relationship", label: "Serious", icon: Heart },
  { id: "friendship", label: "Friends", icon: Users },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIntent, setActiveIntent] = useState("all");

  const { data: nearbyUsers, isLoading } = useNearbyUsers(20);

  const onlineUsers = (nearbyUsers || []).filter(u => u.is_online).slice(0, 12);
  const allUsers = (nearbyUsers || []).filter(u =>
    u.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 35% 7%) 40%, hsl(260 30% 4%) 100%)",
      }}
    >
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-background/40 border-b border-white/5">
        <div className="px-5 pt-safe">
          <div className="flex items-center justify-between h-14">
            <h1 className="text-[22px] font-bold text-white tracking-tight">Explore</h1>
            <button className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
              <Bell className="h-[18px] w-[18px] text-white/80" strokeWidth={2} />
            </button>
          </div>

          {/* Search */}
          <div className="pb-3">
            <div className="relative h-11 rounded-full bg-white/8 backdrop-blur-xl border border-white/10 flex items-center">
              <Search className="absolute left-4 h-4 w-4 text-white/50" strokeWidth={2} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full h-full pl-11 pr-4 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-9 h-9 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
        </div>
      ) : (
        <>
          {/* Online Now — stories style */}
          {onlineUsers.length > 0 && (
            <section className="pt-4 pb-4">
              <div className="px-5 mb-3 flex items-center justify-between">
                <h2 className="text-[13px] font-bold text-white uppercase tracking-wider">Online Now</h2>
                <span className="text-[11px] text-white/50 font-medium">{onlineUsers.length} active</span>
              </div>
              <div className="flex gap-3.5 overflow-x-auto scrollbar-hide px-5">
                {onlineUsers.map((u, i) => (
                  <motion.button
                    key={u.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                    className="flex flex-col items-center gap-2 shrink-0"
                  >
                    <div className="relative">
                      {/* Animated gradient ring */}
                      <div className="w-[64px] h-[64px] rounded-full p-[2.5px] ring-animated">
                        <div className="w-full h-full rounded-full p-[2.5px] bg-background">
                          <img
                            src={u.photo_url || "/placeholder.svg"}
                            alt={u.display_name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>
                      </div>
                      {/* Pulsing online dot */}
                      <span className="absolute bottom-0.5 right-0.5 flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-70 animate-ping" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-success border-2 border-background" />
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-white/85 max-w-[68px] truncate">
                      {u.display_name.split(" ")[0]}
                    </span>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Intent filter chips */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide px-5 pt-1 pb-4">
            {intentFilters.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveIntent(f.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeIntent === f.id
                    ? "text-white shadow-lg"
                    : "bg-white/8 text-white/70 border border-white/10"
                }`}
                style={activeIntent === f.id ? {
                  background: "var(--gradient-primary)",
                  boxShadow: "0 6px 20px hsl(var(--primary) / 0.4)",
                } : undefined}
              >
                <f.icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                {f.label}
              </button>
            ))}
          </div>

          {/* Vertical photo cards — Badoo style */}
          <section className="px-4 space-y-4 pb-8">
            {allUsers.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-7 w-7 text-white/30" strokeWidth={1.5} />
                </div>
                <p className="text-base font-semibold text-white">No one nearby yet</p>
                <p className="text-sm text-white/50 mt-1">Try expanding your distance</p>
              </div>
            ) : (
              allUsers.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden bg-card shadow-2xl"
                  style={{ boxShadow: "0 20px 50px hsla(260, 40%, 2%, 0.6)" }}
                >
                  <img
                    src={u.photo_url || "/placeholder.svg"}
                    alt={u.display_name}
                    className="absolute inset-0 w-full h-full object-cover"
                    draggable={false}
                    loading="lazy"
                  />

                  {/* Photo tap overlay → profile */}
                  <button
                    onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                    className="absolute inset-0 z-10"
                    aria-label={`View ${u.display_name}`}
                  />

                  {/* Bottom dark gradient overlay */}
                  <div className="absolute bottom-0 left-0 right-0 h-2/5 bg-gradient-to-t from-black via-black/70 to-transparent pointer-events-none" />

                  {/* Online badge top-left */}
                  {u.is_online && (
                    <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-success" style={{ boxShadow: "0 0 8px hsl(var(--success))" }} />
                      <span className="text-[11px] font-semibold text-white">Online</span>
                    </div>
                  )}

                  {/* Distance badge top-right */}
                  {u.distance_km > 0 && (
                    <div className="absolute top-4 right-4 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
                      <MapPin className="h-3 w-3 text-white/80" strokeWidth={2.2} />
                      <span className="text-[11px] font-semibold text-white">{u.distance_km}km</span>
                    </div>
                  )}

                  {/* Bottom info */}
                  <div className="absolute bottom-0 left-0 right-0 z-20 p-5 flex items-end justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-[22px] font-bold text-white truncate" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>
                          {u.display_name}
                        </h3>
                        <span className="text-lg font-medium text-white/90">{u.age}</span>
                      </div>
                    </div>

                    {/* 3 mini action buttons */}
                    <div className="flex items-center gap-2 shrink-0 relative z-30">
                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={(e) => { e.stopPropagation(); navigate(`/messages`); }}
                        className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xl border border-white/20 flex items-center justify-center"
                      >
                        <MessageCircle className="h-[18px] w-[18px] text-white" strokeWidth={2} />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={(e) => { e.stopPropagation(); navigate(`/encounters?user=${u.user_id}`); }}
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 20px hsl(var(--primary) / 0.5)" }}
                      >
                        <Heart className="h-5 w-5 text-white fill-white" strokeWidth={2} />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={(e) => { e.stopPropagation(); navigate(`/encounters?user=${u.user_id}`); }}
                        className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xl border border-white/20 flex items-center justify-center"
                      >
                        <Star className="h-[18px] w-[18px] text-tertiary fill-tertiary" strokeWidth={2} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default Explore;
