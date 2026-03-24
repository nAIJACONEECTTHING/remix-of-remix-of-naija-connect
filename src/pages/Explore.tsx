import { useState, useMemo } from "react";
import { AdBanner } from "@/components/AdBanner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Compass, MapPin, Users, TrendingUp, Heart, Star, Sparkles,
  Search, ChevronRight, Loader2, Eye, Radio, Zap, Flame, BadgeCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNearbyUsers, useInterestCategories } from "@/hooks/useExploreData";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { usePremium } from "@/hooks/usePremium";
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
      <header className="sticky top-0 z-20 glass-heavy border-b border-border/10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">Explore</h1>
              <p className="text-[10px] text-muted-foreground font-medium">Discover your people</p>
            </div>
            <Button variant="ghost" size="icon" className="rounded-xl w-9 h-9 glass" onClick={() => navigate("/discovery-settings")}>
              <MapPin className="h-4 w-4 text-primary" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search interests, people..."
              className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm bg-muted/30 border border-border/15 outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40 transition-all" />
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
            {/* Intent Filter Chips */}
            <div className="flex gap-2 overflow-x-auto px-4 pt-4 pb-2 scrollbar-hide">
              {intentFilters.map(f => (
                <button key={f.id} onClick={() => setActiveIntent(f.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    activeIntent === f.id
                      ? "bg-gradient-primary text-white shadow-lg glow-primary"
                      : "glass border border-border/20 text-muted-foreground hover:text-foreground"
                  }`}>
                  <f.icon className="h-3 w-3" />
                  {f.label}
                </button>
              ))}
            </div>

            {/* Live Now */}
            {streams.length > 0 && (
              <section className="px-4 pt-3 pb-2">
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-live" />
                    Live Now
                    <span className="ml-1 px-1.5 py-0.5 rounded-full bg-live/20 text-live text-[8px] font-bold">
                      {streams.length}
                    </span>
                  </h2>
                  <Button variant="ghost" size="sm" className="text-primary text-[11px] h-6 px-2" onClick={() => navigate("/live")}>
                    See all <ChevronRight className="w-3 h-3 ml-0.5" />
                  </Button>
                </div>
                <div className="flex gap-2.5 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
                  {streams.slice(0, 6).map((s, i) => (
                    <motion.button key={s.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.04 }} whileTap={{ scale: 0.95 }}
                      onClick={() => navigate("/live")}
                      className="relative w-28 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 glass border border-border/10 card-hover">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-muted/40 to-secondary/15" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-2 left-2 badge-live text-[7px] px-1.5 py-0.5">LIVE</div>
                      <div className="absolute top-2 right-2 flex items-center gap-0.5 glass-light rounded px-1 py-0.5">
                        <Eye className="w-2.5 h-2.5 text-white/80" />
                        <span className="text-white text-[8px] font-bold">{s.viewer_count}</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-white text-[10px] font-semibold truncate">{(s as any).hostProfile?.display_name || "Live"}</p>
                        <p className="text-white/30 text-[8px] truncate">{s.title}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            {/* People Nearby - Masonry Grid */}
            <section className="px-4 py-3">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  Trending Near You
                </h2>
                <Button variant="ghost" size="sm" className="text-primary text-[11px] h-6 px-2" onClick={() => navigate("/nearby")}>
                  View all <ChevronRight className="w-3 h-3 ml-0.5" />
                </Button>
              </div>

              {(nearbyUsers || []).length === 0 ? (
                <div className="text-center py-12 rounded-2xl glass border border-border/10">
                  <div className="w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center mx-auto mb-3">
                    <Users className="h-7 w-7 text-muted-foreground/30" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">No one nearby yet</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Try expanding your distance</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {(nearbyUsers || []).slice(0, 8).map((u, i) => (
                    <motion.button key={u.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }} whileTap={{ scale: 0.97 }}
                      onClick={() => navigate(`/encounters?user=${u.user_id}`)}
                      className={`relative rounded-2xl overflow-hidden group bg-card border border-border/10 card-hover ${
                        i % 3 === 0 ? "aspect-[3/4]" : "aspect-[3/3.5]"
                      }`}>
                      <img src={u.photo_url || "/placeholder.svg"} alt={u.display_name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                      {u.is_online && (
                        <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-success rounded-full border-2 border-white/40 shadow-lg" 
                          style={{ boxShadow: '0 0 8px hsl(160 70% 50%)' }} />
                      )}

                      {!u.is_online && u.last_active_at && (
                        <div className="absolute top-2.5 right-2.5 px-1.5 py-0.5 glass-light rounded-full text-[7px] text-white/70 font-medium">
                          {formatLastSeen(u.last_active_at)}
                        </div>
                      )}

                      <div className="absolute bottom-0 left-0 right-0 p-2.5">
                        <div className="flex items-center gap-1">
                          <p className="text-white font-bold text-sm truncate">{u.display_name}</p>
                          <span className="text-white/70 text-sm">{u.age}</span>
                        </div>
                        <p className="text-white/40 text-[10px] flex items-center gap-0.5 mt-0.5">
                          <MapPin className="h-2.5 w-2.5" />{u.distance_km}km
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </section>

            {/* Browse by Interest */}
            <section className="px-4 py-3 pb-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold text-foreground">Browse by Interest</h2>
                <span className="text-[10px] text-muted-foreground">{filteredCategories.length} categories</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {filteredCategories.slice(0, 16).map((cat, i) => (
                  <motion.button key={cat.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.02 }} whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/encounters?interest=${cat.id}`)}
                    className="px-3.5 py-2 rounded-xl glass border border-border/15 text-sm font-medium text-foreground hover:bg-primary/10 hover:border-primary/20 transition-all flex items-center gap-1.5">
                    {cat.name}
                    <span className="text-[9px] text-muted-foreground/60 ml-0.5">{cat.count > 999 ? `${(cat.count / 1000).toFixed(1)}k` : cat.count}</span>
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
              <h2 className="text-xs font-bold text-foreground mb-2.5 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-primary" />
                Trending Now
              </h2>
              <div className="flex gap-2 flex-wrap">
                {["Night Owls", "Wine Lovers", "Tech", "Yoga", "Foodies", "Adventure", "Dog Parents"].map((trend, i) => (
                  <motion.button key={trend} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.95 }}
                    className="px-3 py-1.5 rounded-xl glass border border-border/10 text-[11px] font-medium text-foreground hover:bg-primary/10 hover:border-primary/20 transition-all">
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
