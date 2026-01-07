import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Compass, 
  Plane, 
  UtensilsCrossed, 
  Music, 
  Gamepad2, 
  Camera, 
  Book, 
  Dumbbell,
  Palette,
  Heart,
  Sparkles,
  Globe,
  Coffee,
  Film,
  Mic2,
  Dog,
  ChevronLeft,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  gradient: string;
  count: number;
}

const categories: Category[] = [
  { id: "90s-kids", name: "90s Kids", icon: <Gamepad2 className="w-6 h-6" />, gradient: "from-purple-500 to-pink-500", count: 1243 },
  { id: "travel-lovers", name: "Travel Lovers", icon: <Plane className="w-6 h-6" />, gradient: "from-primary to-secondary", count: 2891 },
  { id: "foodies", name: "Foodies", icon: <UtensilsCrossed className="w-6 h-6" />, gradient: "from-orange-500 to-red-500", count: 1876 },
  { id: "music-fans", name: "Music Fans", icon: <Music className="w-6 h-6" />, gradient: "from-green-500 to-teal-500", count: 3102 },
  { id: "gamers", name: "Gamers", icon: <Gamepad2 className="w-6 h-6" />, gradient: "from-indigo-500 to-purple-500", count: 987 },
  { id: "photographers", name: "Photographers", icon: <Camera className="w-6 h-6" />, gradient: "from-amber-500 to-orange-500", count: 654 },
  { id: "bookworms", name: "Bookworms", icon: <Book className="w-6 h-6" />, gradient: "from-emerald-500 to-green-500", count: 1432 },
  { id: "fitness", name: "Fitness", icon: <Dumbbell className="w-6 h-6" />, gradient: "from-red-500 to-pink-500", count: 2156 },
  { id: "art-lovers", name: "Art Lovers", icon: <Palette className="w-6 h-6" />, gradient: "from-violet-500 to-purple-500", count: 876 },
  { id: "romantics", name: "Romantics", icon: <Heart className="w-6 h-6" />, gradient: "from-rose-500 to-pink-500", count: 3421 },
  { id: "adventurers", name: "Adventurers", icon: <Compass className="w-6 h-6" />, gradient: "from-cyan-500 to-blue-500", count: 1654 },
  { id: "global-citizens", name: "Global", icon: <Globe className="w-6 h-6" />, gradient: "from-blue-500 to-indigo-500", count: 2098 },
  { id: "coffee-addicts", name: "Coffee Lovers", icon: <Coffee className="w-6 h-6" />, gradient: "from-amber-700 to-yellow-600", count: 1876 },
  { id: "movie-buffs", name: "Movie Buffs", icon: <Film className="w-6 h-6" />, gradient: "from-slate-600 to-slate-400", count: 2341 },
  { id: "karaoke-stars", name: "Karaoke", icon: <Mic2 className="w-6 h-6" />, gradient: "from-fuchsia-500 to-pink-500", count: 543 },
  { id: "pet-parents", name: "Pet Parents", icon: <Dog className="w-6 h-6" />, gradient: "from-yellow-500 to-orange-500", count: 1987 },
];

const specialModes = [
  { 
    id: "blind-date", 
    name: "Blind Date", 
    description: "Match based on vibes, not looks", 
    icon: <Sparkles className="w-6 h-6" />, 
    gradient: "from-primary via-secondary to-tertiary" 
  },
  { 
    id: "hot-takes", 
    name: "Hot Takes", 
    description: "Connect over controversial opinions", 
    icon: <Heart className="w-6 h-6" />, 
    gradient: "from-gold to-amber-500" 
  },
];

const Explore = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/discover?interest=${categoryId}`);
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-lg border-b border-border/50 px-4 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Explore Moods</h1>
            <p className="text-sm text-muted-foreground">Find people by interest</p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
        {/* Special Modes */}
        <section>
          <h2 className="section-title mb-4">Special Modes</h2>
          <div className="space-y-3">
            {specialModes.map((mode, index) => (
              <motion.button
                key={mode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`w-full relative overflow-hidden rounded-2xl p-5 bg-gradient-to-r ${mode.gradient} text-white text-left group haptic`}
                whileTap={{ scale: 0.98 }}
              >
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    {mode.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{mode.name}</h3>
                    <p className="text-sm text-white/80">{mode.description}</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              </motion.button>
            ))}
          </div>
        </section>

        {/* Interest Categories Grid */}
        <section>
          <h2 className="section-title mb-4">Browse by Interest</h2>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => handleCategoryClick(category.id)}
                className="category-card flex items-start gap-3 haptic"
                whileTap={{ scale: 0.98 }}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.gradient} flex items-center justify-center text-white flex-shrink-0`}>
                  {category.icon}
                </div>
                <div className="text-left min-w-0">
                  <h3 className="font-semibold text-foreground text-sm truncate">{category.name}</h3>
                  <p className="text-xs text-muted-foreground">{category.count.toLocaleString()}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Trending */}
        <section className="pb-4">
          <h2 className="section-title mb-4">Trending Now 🔥</h2>
          <div className="flex gap-2 flex-wrap">
            {["Afrobeats", "Tech Bros", "Fitness Goals", "Lagos Nightlife", "Jollof Lovers"].map((trend, index) => (
              <motion.button
                key={trend}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleCategoryClick(trend.toLowerCase().replace(/\s+/g, '-'))}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-sm font-medium text-foreground haptic hover:from-primary/20 hover:to-secondary/20 transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                {trend}
              </motion.button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Explore;
