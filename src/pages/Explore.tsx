import { useState } from "react";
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
  Dog
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  gradient: string;
  count: number;
}

const categories: Category[] = [
  { id: "90s-kids", name: "90s Kids", icon: <Gamepad2 className="w-8 h-8" />, gradient: "from-purple-500 to-pink-500", count: 1243 },
  { id: "travel-lovers", name: "Travel Lovers", icon: <Plane className="w-8 h-8" />, gradient: "from-primary to-secondary", count: 2891 },
  { id: "foodies", name: "Foodies", icon: <UtensilsCrossed className="w-8 h-8" />, gradient: "from-orange-500 to-red-500", count: 1876 },
  { id: "music-fans", name: "Music Fans", icon: <Music className="w-8 h-8" />, gradient: "from-green-500 to-teal-500", count: 3102 },
  { id: "gamers", name: "Gamers", icon: <Gamepad2 className="w-8 h-8" />, gradient: "from-indigo-500 to-purple-500", count: 987 },
  { id: "photographers", name: "Photographers", icon: <Camera className="w-8 h-8" />, gradient: "from-amber-500 to-orange-500", count: 654 },
  { id: "bookworms", name: "Bookworms", icon: <Book className="w-8 h-8" />, gradient: "from-emerald-500 to-green-500", count: 1432 },
  { id: "fitness", name: "Fitness Enthusiasts", icon: <Dumbbell className="w-8 h-8" />, gradient: "from-red-500 to-pink-500", count: 2156 },
  { id: "art-lovers", name: "Art Lovers", icon: <Palette className="w-8 h-8" />, gradient: "from-violet-500 to-purple-500", count: 876 },
  { id: "romantics", name: "Romantics", icon: <Heart className="w-8 h-8" />, gradient: "from-rose-500 to-pink-500", count: 3421 },
  { id: "adventurers", name: "Adventurers", icon: <Compass className="w-8 h-8" />, gradient: "from-cyan-500 to-blue-500", count: 1654 },
  { id: "global-citizens", name: "Global Citizens", icon: <Globe className="w-8 h-8" />, gradient: "from-blue-500 to-indigo-500", count: 2098 },
  { id: "coffee-addicts", name: "Coffee Addicts", icon: <Coffee className="w-8 h-8" />, gradient: "from-amber-700 to-yellow-600", count: 1876 },
  { id: "movie-buffs", name: "Movie Buffs", icon: <Film className="w-8 h-8" />, gradient: "from-slate-600 to-slate-400", count: 2341 },
  { id: "karaoke-stars", name: "Karaoke Stars", icon: <Mic2 className="w-8 h-8" />, gradient: "from-fuchsia-500 to-pink-500", count: 543 },
  { id: "pet-parents", name: "Pet Parents", icon: <Dog className="w-8 h-8" />, gradient: "from-yellow-500 to-orange-500", count: 1987 },
];

const specialModes = [
  { id: "blind-date", name: "Blind Date", description: "Match based on vibes, not photos", icon: <Sparkles className="w-6 h-6" />, gradient: "from-primary via-secondary to-tertiary" },
  { id: "hot-takes", name: "Hot Takes", description: "Connect over controversial opinions", icon: <Heart className="w-6 h-6" />, gradient: "from-gold to-amber-500" },
];

const Explore = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Explore</h1>
            <p className="text-sm text-muted-foreground">Discover people by interests</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-8">
        {/* Special Modes */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4">Special Modes</h2>
          <div className="grid grid-cols-1 gap-4">
            {specialModes.map((mode, index) => (
              <motion.button
                key={mode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-r ${mode.gradient} text-white text-left group`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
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
          <h2 className="text-lg font-semibold text-foreground mb-4">Browse by Interest</h2>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedCategory(category.id)}
                className={`relative overflow-hidden rounded-xl p-4 bg-card border border-border/50 text-left group hover:border-primary/50 transition-colors ${
                  selectedCategory === category.id ? "ring-2 ring-primary" : ""
                }`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.gradient} flex items-center justify-center text-white mb-3`}>
                  {category.icon}
                </div>
                <h3 className="font-semibold text-foreground text-sm">{category.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{category.count.toLocaleString()} people</p>
                
                {/* Hover glow effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-0 group-hover:opacity-5 transition-opacity rounded-xl`} />
              </motion.button>
            ))}
          </div>
        </section>

        {/* Trending Now */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4">Trending Now 🔥</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {["Afrobeats Fans", "Jollof Lovers", "Lagos Nightlife", "Tech Bros", "Fitness Goals"].map((trend, index) => (
              <motion.button
                key={trend}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex-shrink-0 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-sm font-medium text-foreground hover:from-primary/30 hover:to-secondary/30 transition-colors"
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
