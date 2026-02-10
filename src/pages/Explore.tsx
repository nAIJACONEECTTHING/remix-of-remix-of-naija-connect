import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Compass, Plane, UtensilsCrossed, Music, Gamepad2, Camera, Book, Dumbbell,
  Palette, Heart, Sparkles, Coffee, Film, Dog, MapPin, Users, TrendingUp, Star,
  Zap, ChevronRight, Search, Moon, Sun, Clock, Wine, Briefcase, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNearbyUsers, useInterestCategories } from "@/hooks/useExploreData";
import { usePremium } from "@/hooks/usePremium";
import { formatLastSeen, isOnline } from "@/hooks/useLastSeen";

// Icon mapping for dynamic icons
const iconMap: Record<string, any> = {
  UtensilsCrossed, Plane, Dumbbell, Music, Gamepad2, Camera, Book, Dog,
  Coffee, Film, Palette, Compass, Heart, Wine, Briefcase,
};

// Gradient mapping for categories
const gradientMap: Record<string, string> = {
  food: "from-orange-500 to-red-500",
  travel: "from-primary to-secondary",
  fitness: "from-green-500 to-emerald-500",
  music: "from-purple-500 to-pink-500",
  gaming: "from-indigo-500 to-purple-500",
  creative: "from-amber-500 to-orange-500",
  reading: "from-teal-500 to-cyan-500",
  pets: "from-yellow-500 to-orange-500",
  lifestyle: "from-rose-500 to-pink-500",
  entertainment: "from-slate-600 to-slate-400",
  default: "from-primary to-secondary",
};

const specialModes = [
  { 
    id: "vibes", 
    name: "Vibes", 
    description: "Match on personality, not looks", 
    icon: Sparkles, 
    gradient: "from-violet-600 via-fuchsia-500 to-pink-500",
    isNew: true,
    isPremium: false
  },
  { 
    id: "hot-takes", 
    name: "Hot Takes", 
    description: "Bond over controversial opinions", 
    icon: Zap, 
    gradient: "from-orange-500 via-red-500 to-rose-500",
    isNew: false,
    isPremium: false
  },
  { 
    id: "speed-date", 
    name: "Speed Date", 
    description: "5 min video dates, unlimited matches", 
    icon: Zap, 
    gradient: "from-amber-400 via-yellow-500 to-orange-500",
    isNew: true,
    isPremium: true
  },
  { 
    id: "night-owl", 
    name: "Night Owl", 
    description: "Find people active late at night", 
    icon: Moon, 
    gradient: "from-indigo-600 via-purple-600 to-violet-600",
    isNew: false,
    isPremium: false
  },
  { 
    id: "early-bird", 
    name: "Early Bird", 
    description: "Connect with morning people", 
    icon: Sun, 
    gradient: "from-yellow-400 via-orange-400 to-red-400",
    isNew: false,
    isPremium: false
  },
  { 
    id: "tonights-vibe", 
    name: "Tonight's Vibe", 
    description: "People looking to meet tonight", 
    icon: Clock, 
    gradient: "from-pink-500 via-rose-500 to-red-500",
    isNew: true,
    isPremium: false
  },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { hasFeature } = usePremium();
  
  const { data: nearbyUsers, isLoading: nearbyLoading } = useNearbyUsers(12);
  const { data: categories, isLoading: categoriesLoading } = useInterestCategories();

  // Group categories by category type
  const groupedCategories = useMemo(() => {
    if (!categories) return {};
    return categories.reduce((acc, cat) => {
      const key = cat.category || "other";
      if (!acc[key]) acc[key] = [];
      acc[key].push(cat);
      return acc;
    }, {} as Record<string, typeof categories>);
  }, [categories]);

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter(cat => 
      cat.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [categories, searchQuery]);

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/encounters?interest=${categoryId}`);
  };

  const handleUserClick = (userId: string) => {
    navigate(`/encounters?user=${userId}`);
  };

  const handleModeClick = (mode: typeof specialModes[0]) => {
    if (mode.isPremium && !hasFeature("unlimited_likes")) {
      navigate("/premium");
      return;
    }
    navigate(`/encounters?mode=${mode.id}`);
  };

  const isLoading = nearbyLoading || categoriesLoading;

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-xl border-b border-border/30 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Explore</h1>
            <p className="text-sm text-muted-foreground">Discover your people</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-muted/50"
            onClick={() => navigate("/discovery-settings")}
          >
            <MapPin className="h-5 w-5 text-primary" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search interests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-muted/50 border-0 rounded-xl h-11"
          />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Special Modes */}
            <section className="px-4 py-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Special Modes</h2>
                <Button variant="ghost" size="sm" className="text-primary text-sm">
                  See all <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              
              <div className="space-y-3">
                {specialModes.map((mode, index) => (
                  <motion.button
                    key={mode.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`w-full relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r ${mode.gradient} text-white text-left`}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleModeClick(mode)}
                  >
                    <div className="relative z-10 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <mode.icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold">{mode.name}</h3>
                          {mode.isNew && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-white/30 rounded-full">NEW</span>
                          )}
                          {mode.isPremium && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-yellow-500/50 rounded-full flex items-center gap-1">
                              <Star className="w-3 h-3" /> PREMIUM
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-white/80">{mode.description}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-white/60" />
                    </div>
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                  </motion.button>
                ))}
              </div>
            </section>

            {/* Nearby - Location-Based Discovery Grid */}
            <section className="px-4 py-6 bg-muted/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Nearby</h2>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-primary text-sm"
                  onClick={() => navigate("/nearby")}
                >
                  View all <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              
              {(nearbyUsers || []).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No one nearby yet</p>
                  <p className="text-sm">Check back soon!</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {(nearbyUsers || []).map((user, index) => (
                    <motion.button
                      key={user.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => handleUserClick(user.user_id)}
                      className="relative aspect-[3/4] rounded-xl overflow-hidden group"
                      whileTap={{ scale: 0.95 }}
                    >
                      <img
                        src={user.photo_url || "/placeholder.svg"}
                        alt={user.display_name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      
                      {/* Online indicator */}
                      {user.is_online ? (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-success rounded-full border-2 border-white" />
                      ) : (
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 rounded text-[8px] text-white/80">
                          {formatLastSeen(user.last_active_at)}
                        </div>
                      )}
                      
                      {/* Info overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-white font-semibold text-sm truncate">
                          {user.display_name}, {user.age}
                        </p>
                        <p className="text-white/70 text-xs flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {user.distance_km} km
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </section>

            {/* Interest Categories Grid */}
            <section className="px-4 py-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Browse by Interest</h2>
                <span className="text-sm text-muted-foreground">{filteredCategories.length} categories</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {filteredCategories.slice(0, 12).map((category, index) => {
                  const IconComponent = iconMap[category.icon || "Heart"] || Heart;
                  const gradient = gradientMap[category.category] || gradientMap.default;
                  
                  return (
                    <motion.button
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      onClick={() => handleCategoryClick(category.id)}
                      className="relative overflow-hidden rounded-2xl p-4 bg-card border border-border/50 text-left hover:border-primary/30 transition-all group"
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-foreground text-sm truncate">{category.name}</h3>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Users className="h-3 w-3" />
                            {category.count.toLocaleString()} people
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Trending Tags */}
            <section className="px-4 py-6 pb-8">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Trending Now
              </h2>
              <div className="flex gap-2 flex-wrap">
                {["Night Owls 🦉", "Wine Lovers 🍷", "Tech Bros 💻", "Yoga Vibes 🧘", "Foodies 🍕", "Adventure Seekers 🌄", "Dog Parents 🐶", "Plant Parents 🌱"].map((trend, index) => (
                  <motion.button
                    key={trend}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleCategoryClick(trend.split(" ")[0].toLowerCase())}
                    className="px-4 py-2 rounded-full bg-muted/80 border border-border/50 text-sm font-medium text-foreground hover:bg-primary/10 hover:border-primary/30 transition-all"
                    whileTap={{ scale: 0.95 }}
                  >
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
