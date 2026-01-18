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
  MapPin,
  Users,
  Flame,
  Star,
  Zap,
  ChevronRight,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  gradient: string;
  count: number;
  emoji?: string;
}

interface NearbyUser {
  id: string;
  name: string;
  age: number;
  photo: string;
  distance: string;
  isOnline: boolean;
}

const categories: Category[] = [
  { id: "foodies", name: "Foodies", icon: <UtensilsCrossed className="w-5 h-5" />, gradient: "from-orange-500 to-red-500", count: 2891, emoji: "🍜" },
  { id: "travelers", name: "Travelers", icon: <Plane className="w-5 h-5" />, gradient: "from-primary to-secondary", count: 3421, emoji: "✈️" },
  { id: "fitness", name: "Fitness", icon: <Dumbbell className="w-5 h-5" />, gradient: "from-green-500 to-emerald-500", count: 2156, emoji: "💪" },
  { id: "music-fans", name: "Music Lovers", icon: <Music className="w-5 h-5" />, gradient: "from-purple-500 to-pink-500", count: 4102, emoji: "🎵" },
  { id: "gamers", name: "Gamers", icon: <Gamepad2 className="w-5 h-5" />, gradient: "from-indigo-500 to-purple-500", count: 1987, emoji: "🎮" },
  { id: "photographers", name: "Creatives", icon: <Camera className="w-5 h-5" />, gradient: "from-amber-500 to-orange-500", count: 1654, emoji: "📸" },
  { id: "bookworms", name: "Bookworms", icon: <Book className="w-5 h-5" />, gradient: "from-teal-500 to-cyan-500", count: 1432, emoji: "📚" },
  { id: "pet-parents", name: "Pet Parents", icon: <Dog className="w-5 h-5" />, gradient: "from-yellow-500 to-orange-500", count: 2987, emoji: "🐕" },
  { id: "coffee-lovers", name: "Coffee Addicts", icon: <Coffee className="w-5 h-5" />, gradient: "from-amber-700 to-yellow-600", count: 1876, emoji: "☕" },
  { id: "movie-buffs", name: "Movie Buffs", icon: <Film className="w-5 h-5" />, gradient: "from-slate-600 to-slate-400", count: 2341, emoji: "🎬" },
  { id: "art-lovers", name: "Art Lovers", icon: <Palette className="w-5 h-5" />, gradient: "from-rose-500 to-pink-500", count: 876, emoji: "🎨" },
  { id: "adventurers", name: "Adventurers", icon: <Compass className="w-5 h-5" />, gradient: "from-cyan-500 to-blue-500", count: 1654, emoji: "🏔️" },
];

const specialModes = [
  { 
    id: "vibes", 
    name: "Vibes", 
    description: "Match on personality, not looks", 
    icon: <Sparkles className="w-6 h-6" />, 
    gradient: "from-violet-600 via-fuchsia-500 to-pink-500",
    isNew: true
  },
  { 
    id: "hot-takes", 
    name: "Hot Takes", 
    description: "Bond over controversial opinions", 
    icon: <Flame className="w-6 h-6" />, 
    gradient: "from-orange-500 via-red-500 to-rose-500",
    isNew: false
  },
  { 
    id: "speed-date", 
    name: "Speed Date", 
    description: "5 min video dates, unlimited matches", 
    icon: <Zap className="w-6 h-6" />, 
    gradient: "from-amber-400 via-gold to-yellow-500",
    isNew: true
  },
];

// Mock nearby users for location-based discovery grid
const nearbyUsers: NearbyUser[] = [
  { id: "1", name: "Amara", age: 26, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", distance: "0.5 km", isOnline: true },
  { id: "2", name: "Michael", age: 29, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", distance: "1.2 km", isOnline: true },
  { id: "3", name: "Zara", age: 24, photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200", distance: "2.1 km", isOnline: false },
  { id: "4", name: "James", age: 31, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", distance: "2.8 km", isOnline: true },
  { id: "5", name: "Sophia", age: 27, photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200", distance: "3.0 km", isOnline: false },
  { id: "6", name: "David", age: 28, photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200", distance: "3.5 km", isOnline: true },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/encounters?interest=${categoryId}`);
  };

  const handleUserClick = (userId: string) => {
    // Navigate to user profile or start swiping with that user
    navigate(`/encounters`);
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                transition={{ delay: index * 0.1 }}
                className={`w-full relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r ${mode.gradient} text-white text-left`}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/encounters?mode=${mode.id}`)}
              >
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    {mode.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">{mode.name}</h3>
                      {mode.isNew && (
                        <span className="px-2 py-0.5 text-xs font-bold bg-white/30 rounded-full">NEW</span>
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
            <Button variant="ghost" size="sm" className="text-primary text-sm">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {nearbyUsers.map((user, index) => (
              <motion.button
                key={user.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleUserClick(user.id)}
                className="relative aspect-[3/4] rounded-xl overflow-hidden group"
                whileTap={{ scale: 0.95 }}
              >
                <img
                  src={user.photo}
                  alt={user.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Online indicator */}
                {user.isOnline && (
                  <div className="absolute top-2 right-2 w-3 h-3 bg-success rounded-full border-2 border-white" />
                )}
                
                {/* Info overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <p className="text-white font-semibold text-sm truncate">{user.name}, {user.age}</p>
                  <p className="text-white/70 text-xs flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {user.distance}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Interest Categories Grid */}
        <section className="px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Browse by Interest</h2>
            <span className="text-sm text-muted-foreground">{filteredCategories.length} categories</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {filteredCategories.map((category, index) => (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => handleCategoryClick(category.id)}
                className="relative overflow-hidden rounded-2xl p-4 bg-card border border-border/50 text-left hover:border-primary/30 transition-all group"
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.gradient} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    {category.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground text-sm truncate">{category.name}</h3>
                      <span className="text-base">{category.emoji}</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Users className="h-3 w-3" />
                      {category.count.toLocaleString()} people
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Trending Tags */}
        <section className="px-4 py-6 pb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Flame className="h-5 w-5 text-primary" />
            Trending Now
          </h2>
          <div className="flex gap-2 flex-wrap">
            {["Night Owls 🦉", "Wine Lovers 🍷", "Tech Bros 💻", "Yoga Vibes 🧘", "Foodies 🍕", "Adventure Seekers 🌄", "Dog Parents 🐶", "Plant Parents 🌱"].map((trend, index) => (
              <motion.button
                key={trend}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleCategoryClick(trend.split(" ")[0].toLowerCase())}
                className="px-4 py-2 rounded-full bg-muted/80 border border-border/50 text-sm font-medium text-foreground hover:bg-primary/10 hover:border-primary/30 transition-all"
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
