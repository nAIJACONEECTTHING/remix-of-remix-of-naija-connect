import { useState, useMemo } from "react";
import { AdBanner } from "@/components/AdBanner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Compass, MapPin, Users, TrendingUp, Heart, Star, Sparkles,
  Search, ChevronRight, Loader2, Eye, Radio, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNearbyUsers, useInterestCategories } from "@/hooks/useExploreData";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { usePremium } from "@/hooks/usePremium";
import { formatLastSeen } from "@/hooks/useLastSeen";

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { hasFeature } = usePremium();

  const { data: nearbyUsers, isLoading: nearbyLoading } = useNearbyUsers(20);
  const { data: categories, isLoading: categoriesLoading } = useInterestCategories();
  const { streams } = useLiveStreams();

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [categories, searchQuery]);

  const isLoading = nearbyLoading || categoriesLoading;

  return (
    <div className="min-h-screen pb-24 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/60 backdrop-blur-2xl border-b border-border/10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">Explore</h1>
              <p className="text-[10px] text-muted-foreground font-medium">Discover your people</p>
            </div>
            <Button variant="ghost" size="icon" className="rounded-xl w-9 h-9 bg-muted/30" onClick={() => navigate("/discovery-settings")}>
              <MapPin className="h-4 w-4 text-primary" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search interests, people..."
              className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm bg-muted/20 border border-border/15 outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40 transition-all" />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Live Now */}
            {streams.length > 0 && (
              <section className="px-4 pt-4 pb-2">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-live/15 flex items-center justify-center">
                      <Radio className="w-3 h-3 text-live" />
                    </div>
                    Live Now
                  </h2>
                  <Button variant="ghost" size="sm" className="text-primary text-[11px] h-6 px-2" onClick={() => navigate("/live")}>
                    See all <ChevronRight className="w-3 h-3 ml-0.5" />
                  </Button>
                </div>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                  {streams.slice(0, 6).map((s, i) => (
                    <motion.button key={s.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.04 }} whileTap={{ scale: 0.95 }}
                      onClick={() => navigate("/live")}
                      className="relative w-24 aspect-[3/4] rounded-xl overflow-hidden shrink-0 bg-card border border-border/10">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-muted/40 to-secondary/10" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute top-1.5 left-1.5">
                        <span className="px-1 py-0.5 rounded bg-live/90 text-white text-[6px] font-bold flex items-center gap-0.5">
                          <span className="w-1 h-1 rounded-full bg-white animate-pulse" />LIVE
                        </span>
                      </div>
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 bg-black/50 rounded px-1 py-0.5">
                        <Eye className="w-2 h-2 text-white/80" />
                        <span className="text-white text-[7px] font-bold">{s.viewer_count}</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-1.5">
                        <p className="text-white text-[9px] font-semibold truncate">{(s as any).hostProfile?.display_name || "Live"}</p>
                        <p className="text-white/30 text-[7px] truncate">{s.title}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            {/* Trending Near You */}
            <section className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-md bg-gold/15 flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-gold" />
                  </div>
                  Trending Near You
                </h2>
                <Button variant="ghost" size="sm" className="text-primary text-[11px] h-6 px-2" onClick={() => navigate("/nearby")}>
                  View all <ChevronRight className="w-3 h-3 ml-0.5" />
                </Button>
              </div>

              {(nearbyUsers || []).length === 0 ? (
                <div className="text-center py-10 rounded-xl bg-card/20 border border-border/10">
                  <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground/25" />
                  <p className="text-sm font-medium text-foreground">No one nearby yet</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Try expanding your distance</p>
                </div>
              ) : (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                  {(nearbyUsers || []).slice(0, 12).map((u, i) => (
                    <motion.button key={u.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.95 }}
                      onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                      className="relative w-[110px] aspect-[3/4] rounded-xl overflow-hidden shrink-0 group bg-card border border-border/10">
                      <img src={u.photo_url || "/placeholder.svg"} alt={u.display_name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

                      {u.is_online ? (
                        <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-success rounded-full border-2 border-white/50" />
                      ) : (
                        <div className="absolute top-2 right-2 px-1 py-0.5 bg-black/50 rounded text-[6px] text-white/60">
                          {formatLastSeen(u.last_active_at)}
                        </div>
                      )}

                      <div className="absolute bottom-0 left-0 right-0 p-1.5">
                        <p className="text-white font-semibold text-[11px] truncate">{u.display_name}, {u.age}</p>
                        <p className="text-white/40 text-[9px] flex items-center gap-0.5">
                          <MapPin className="h-2 w-2" />{u.distance_km}km
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </section>

            {/* People Nearby list */}
            {(nearbyUsers || []).length > 0 && (
              <section className="px-4 py-2">
                <h2 className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-md bg-primary/15 flex items-center justify-center">
                    <MapPin className="w-3 h-3 text-primary" />
                  </div>
                  People Nearby
                </h2>
                <div className="space-y-1.5">
                  {(nearbyUsers || []).slice(0, 8).map((u, i) => (
                    <motion.button key={u.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-card/30 border border-border/10 text-left hover:bg-card/50 transition-colors">
                      <div className="relative">
                        <img src={u.photo_url || "/placeholder.svg"} alt={u.display_name}
                          className="w-12 h-12 rounded-lg object-cover" />
                        {u.is_online && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success rounded-full border-2 border-card" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{u.display_name}, {u.age}</p>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-2.5 w-2.5" />{u.distance_km}km away
                          {u.is_online && <span className="text-success ml-1">● Online</span>}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Heart className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                          <Star className="w-3.5 h-3.5 text-secondary" />
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            {/* Browse by Interest */}
            <section className="px-4 py-3 pb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold text-foreground">Browse by Interest</h2>
                <span className="text-[10px] text-muted-foreground">{filteredCategories.length} categories</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {filteredCategories.slice(0, 16).map((cat, i) => (
                  <motion.button key={cat.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.02 }} whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/encounters?interest=${cat.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-muted/30 border border-border/15 text-sm font-medium text-foreground hover:bg-primary/10 hover:border-primary/20 transition-all flex items-center gap-1">
                    {/* icons removed - text only */}
                    {cat.name}
                    <span className="text-[9px] text-muted-foreground ml-0.5">{cat.count > 999 ? `${(cat.count / 1000).toFixed(1)}k` : cat.count}</span>
                  </motion.button>
                ))}
              </div>
            </section>

            {/* Ad Space */}
            <section className="px-4 py-2">
              <AdBanner slotId="explore-mid" variant="native" />
            </section>

            {/* Trending */}
            <section className="px-4 pb-8">
              <h2 className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-primary/15 flex items-center justify-center">
                  <TrendingUp className="w-3 h-3 text-primary" />
                </div>
                Trending Now
              </h2>
              <div className="flex gap-1.5 flex-wrap">
                {["Night Owls", "Wine Lovers", "Tech", "Yoga", "Foodies", "Adventure", "Dog Parents"].map((trend, i) => (
                  <motion.button key={trend} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.95 }}
                    className="px-2.5 py-1 rounded-lg bg-muted/20 border border-border/10 text-[11px] font-medium text-foreground hover:bg-primary/10 transition-all">
                    {trend}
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
