import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Heart, Search, Eye, Radio, BadgeCheck } from "lucide-react";
import { useNearbyUsers, useInterestCategories } from "@/hooks/useExploreData";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { formatLastSeen, isOnline } from "@/hooks/useLastSeen";

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: nearbyUsers, isLoading: nearbyLoading } = useNearbyUsers(20);
  const { data: categories, isLoading: categoriesLoading } = useInterestCategories();
  const { streams } = useLiveStreams();

  const loading = nearbyLoading || categoriesLoading;

  // Separate online users for stories-style row
  const onlineUsers = useMemo(() => (nearbyUsers || []).filter(u => u.is_online), [nearbyUsers]);
  const allUsers = useMemo(() => {
    if (!nearbyUsers) return [];
    if (!searchQuery) return nearbyUsers;
    return nearbyUsers.filter(u => u.display_name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [nearbyUsers, searchQuery]);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-xl">
        <div className="px-5 pt-safe">
          <div className="flex items-center justify-between h-14">
            <h1 className="text-2xl font-bold text-foreground">Explore</h1>
          </div>
          {/* Search */}
          <div className="relative pb-3">
            <Search className="absolute left-3.5 top-[11px] h-4 w-4 text-muted-foreground/40" strokeWidth={1.5} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search people nearby..."
              className="w-full rounded-full pl-10 pr-4 py-2.5 text-sm bg-muted/40 text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
            />
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 rounded-full border-2 border-muted border-t-primary animate-spin" />
        </div>
      ) : (
        <div className="overflow-y-auto">
          {/* Online Now — Instagram Stories style */}
          {onlineUsers.length > 0 && (
            <section className="px-5 pb-4">
              <p className="text-xs font-semibold text-primary mb-3 uppercase tracking-wider">Online Now</p>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
                {onlineUsers.slice(0, 12).map((u, i) => (
                  <motion.button
                    key={u.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-primary to-secondary">
                        <img
                          src={u.photo_url || "/placeholder.svg"}
                          alt={u.display_name}
                          className="w-full h-full rounded-full object-cover border-2 border-background"
                        />
                      </div>
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-success border-2 border-background" />
                    </div>
                    <span className="text-[11px] font-medium text-foreground/70 truncate w-16 text-center">
                      {u.display_name.split(" ")[0]}
                    </span>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Live Streams */}
          {streams.length > 0 && (
            <section className="px-5 pb-4">
              <div className="flex items-center gap-2 mb-3">
                <Radio className="w-3.5 h-3.5 text-destructive" />
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider">Live</p>
                <span className="px-1.5 py-0.5 rounded-full bg-destructive/15 text-destructive text-[9px] font-bold">{streams.length}</span>
              </div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {streams.slice(0, 5).map((s, i) => (
                  <motion.button key={s.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => navigate("/live")}
                    className="relative w-28 aspect-[3/4] rounded-2xl overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-destructive text-white text-[8px] font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/40 rounded px-1.5 py-0.5">
                      <Eye className="w-2.5 h-2.5 text-white/70" />
                      <span className="text-white text-[9px] font-semibold">{s.viewer_count}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-2">
                      <p className="text-white text-xs font-semibold truncate">{(s as any).hostProfile?.display_name || "Live"}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Divider */}
          {(onlineUsers.length > 0 || streams.length > 0) && allUsers.length > 0 && (
            <div className="mx-5 mb-3 border-t border-border/15" />
          )}

          {/* People Nearby — Large full-width cards (Badoo style) */}
          <section className="px-4 pb-6">
            <p className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider px-1">People Nearby</p>

            {allUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-8">
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mb-6 opacity-40">
                  <circle cx="60" cy="55" r="35" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
                  <circle cx="50" cy="50" r="4" fill="hsl(var(--muted-foreground) / 0.3)" />
                  <circle cx="70" cy="50" r="4" fill="hsl(var(--muted-foreground) / 0.3)" />
                  <path d="M48 65c4 4 20 4 24 0" stroke="hsl(var(--muted-foreground) / 0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  <path d="M60 20v-8M60 98v8M20 55h-8M108 55h8" stroke="hsl(var(--muted-foreground) / 0.2)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <h3 className="text-lg font-semibold text-foreground mb-1">No one nearby</h3>
                <p className="text-sm text-muted-foreground text-center leading-relaxed">Try expanding your distance in settings</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allUsers.slice(0, 12).map((u, i) => (
                  <motion.button
                    key={u.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                    className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden active:scale-[0.98] transition-transform"
                  >
                    {/* Full-bleed photo */}
                    <img
                      src={u.photo_url || "/placeholder.svg"}
                      alt={u.display_name}
                      className="w-full h-full object-cover"
                      draggable={false}
                      loading="lazy"
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

                    {/* Online / last seen badge */}
                    {u.is_online ? (
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-success/90 backdrop-blur-sm px-2 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        <span className="text-white text-[10px] font-semibold">Online</span>
                      </div>
                    ) : u.last_active_at && (
                      <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                        <span className="text-white/70 text-[10px] font-medium">{formatLastSeen(u.last_active_at)}</span>
                      </div>
                    )}

                    {/* Bottom info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="text-white text-xl font-bold truncate">{u.display_name}</h3>
                            <span className="text-white/70 text-lg font-light">{u.age}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-white/50 text-xs">
                            <MapPin className="h-3 w-3" strokeWidth={1.5} />
                            <span>{u.distance_km} km away</span>
                          </div>
                        </div>

                        {/* Quick like button */}
                        <div className="w-11 h-11 rounded-full bg-primary/90 flex items-center justify-center shadow-lg"
                          onClick={(e) => { e.stopPropagation(); }}>
                          <Heart className="h-5 w-5 text-white" fill="white" strokeWidth={0} />
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default Explore;
