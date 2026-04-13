import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Compass, MapPin, Users, Heart,
  Search, ChevronRight, Loader2, Eye, Radio, Zap, Flame, BadgeCheck
} from "lucide-react";
import { useNearbyUsers, useInterestCategories } from "@/hooks/useExploreData";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { formatLastSeen } from "@/hooks/useLastSeen";

const intentFilters = [
  { id: "all", label: "All", icon: Compass },
  { id: "casual", label: "Casual", icon: Flame },
  { id: "relationship", label: "Serious", icon: Heart },
  { id: "hookup", label: "Hookup", icon: Zap },
  { id: "friendship", label: "Friends", icon: Users },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIntent, setActiveIntent] = useState("all");

  const { data: nearbyUsers, isLoading: nearbyLoading } = useNearbyUsers(20);
  const { data: categories, isLoading: categoriesLoading } = useInterestCategories();
  const { streams } = useLiveStreams();

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [categories, searchQuery]);

  const isLoading = nearbyLoading || categoriesLoading;

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-2xl border-b border-border/10">
        <div className="px-5 py-3">
          <h1 className="text-xl font-bold text-foreground tracking-tight mb-3">Explore</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search people, interests..."
              className="w-full rounded-xl pl-9 pr-4 py-2.5 text-sm bg-muted/30 border border-border/10 outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/30 transition-all" />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="dots-loader flex gap-2">
              <span /><span /><span />
            </div>
          </div>
        ) : (
          <>
            {/* Intent Filters */}
            <div className="flex gap-1.5 overflow-x-auto px-5 pt-3 pb-2 scrollbar-hide">
              {intentFilters.map(f => (
                <button key={f.id} onClick={() => setActiveIntent(f.id)}
                  className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                    activeIntent === f.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/30 text-muted-foreground hover:text-foreground border border-border/10"
                  }`}>
                  <f.icon className="h-3 w-3" />
                  {f.label}
                </button>
              ))}
            </div>

            {/* Live Now */}
            {streams.length > 0 && (
              <section className="px-5 pt-3 pb-1">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Radio className="w-3 h-3 text-live" />
                    Live Now
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-live/15 text-live text-[8px] font-bold">
                      {streams.length}
                    </span>
                  </h2>
                  <button onClick={() => navigate("/live")} className="text-[10px] text-primary font-medium flex items-center gap-0.5">
                    See all <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
                  {streams.slice(0, 5).map((s, i) => (
                    <motion.button key={s.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.96 }}
                      onClick={() => navigate("/live")}
                      className="relative w-24 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 bg-card border border-border/10">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute top-1.5 left-1.5 badge-live text-[7px] px-1 py-0.5">LIVE</div>
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 glass-light rounded px-1 py-0.5">
                        <Eye className="w-2 h-2 text-white/70" />
                        <span className="text-white text-[7px] font-bold">{s.viewer_count}</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-1.5">
                        <p className="text-white text-[9px] font-semibold truncate">{(s as any).hostProfile?.display_name || "Live"}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            {/* People Nearby — Masonry Grid */}
            <section className="px-5 py-3">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-semibold text-foreground">Trending Near You</h2>
                <button onClick={() => navigate("/nearby")} className="text-[10px] text-primary font-medium flex items-center gap-0.5">
                  View all <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {(nearbyUsers || []).length === 0 ? (
                <div className="text-center py-16 rounded-2xl bg-card/30 border border-border/10">
                  <div className="w-14 h-14 rounded-2xl bg-muted/20 flex items-center justify-center mx-auto mb-3">
                    <Users className="h-6 w-6 text-muted-foreground/20" />
                  </div>
                  <p className="text-sm font-medium text-foreground">No one nearby yet</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Try expanding your distance</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {(nearbyUsers || []).slice(0, 8).map((u, i) => (
                    <motion.button key={u.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                      className={`relative rounded-2xl overflow-hidden group ${
                        i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"
                      }`}>
                      <img src={u.photo_url || "/placeholder.svg"} alt={u.display_name}
                        className="w-full h-full object-cover" draggable={false} loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                      {u.is_online && (
                        <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-success rounded-full border-[1.5px] border-black/30" />
                      )}

                      {!u.is_online && u.last_active_at && (
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-black/40 text-[7px] text-white/60 font-medium">
                          {formatLastSeen(u.last_active_at)}
                        </div>
                      )}

                      <div className="absolute bottom-0 left-0 right-0 p-2.5">
                        <div className="flex items-center gap-1">
                          <p className="text-white font-semibold text-sm truncate">{u.display_name}</p>
                          <span className="text-white/60 text-xs">{u.age}</span>
                        </div>
                        <p className="text-white/35 text-[9px] flex items-center gap-0.5 mt-0.5">
                          <MapPin className="h-2 w-2" />{u.distance_km}km
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </section>

            {/* Browse Interests */}
            <section className="px-5 py-3 pb-6">
              <h2 className="text-xs font-semibold text-foreground mb-2.5">Browse by Interest</h2>
              <div className="flex flex-wrap gap-1.5">
                {filteredCategories.slice(0, 14).map((cat, i) => (
                  <motion.button key={cat.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.02 }} whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/encounters?interest=${cat.id}`)}
                    className="px-3 py-1.5 rounded-full bg-muted/20 border border-border/10 text-xs font-medium text-foreground/80 hover:bg-primary/8 hover:text-foreground transition-all">
                    {cat.name}
                  </motion.button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default Explore;
