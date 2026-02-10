import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Filter, 
  Wifi, 
  Shield, 
  Sparkles,
  ChevronDown,
  Heart,
  X,
  Star,
  MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useDiscoveryProfiles } from "@/hooks/useDiscovery";
import { getShuffledDemoProfiles, DemoProfile } from "@/data/demoProfiles";
import { BottomNav } from "@/components/BottomNav";

type FilterType = "all" | "online" | "new" | "verified";
type SortType = "distance" | "popularity" | "newest";

// Extended type for nearby profiles with additional fields
interface NearbyProfile {
  id: string;
  display_name: string;
  age: number;
  photo_url: string;
  bio: string | null;
  occupation: string | null;
  location: string | null;
  distance: string;
  interests: string[];
  is_verified: boolean;
  isOnline: boolean;
  isNew: boolean;
}

export default function Nearby() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: realProfiles, isLoading } = useDiscoveryProfiles();
  
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("distance");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<NearbyProfile | null>(null);

  // Use demo profiles if no real data
  const demoProfiles = useMemo(() => getShuffledDemoProfiles(), []);
  const useDemo = !user || (!isLoading && (realProfiles?.length || 0) === 0);

  // Convert profiles to unified NearbyProfile format
  const profiles: NearbyProfile[] = useMemo(() => {
    if (useDemo) {
      return demoProfiles.map((p, i) => {
        const birthYear = new Date(p.date_of_birth).getFullYear();
        const age = new Date().getFullYear() - birthYear;
        return {
          id: p.id,
          display_name: p.display_name,
          age,
          photo_url: p.photos[0]?.photo_url || "/placeholder.svg",
          bio: p.bio,
          occupation: p.occupation,
          location: p.location_city,
          distance: `${(p.distance_km || Math.random() * 10).toFixed(1)} km`,
          interests: p.interests.map(i => i.name),
          is_verified: p.is_verified,
          isOnline: Math.random() > 0.6,
          isNew: i < 5,
        };
      });
    }
    
    // Transform real profiles
    return (realProfiles || []).map((p, i) => {
      const birthYear = new Date(p.date_of_birth).getFullYear();
      const age = new Date().getFullYear() - birthYear;
      return {
        id: p.user_id,
        display_name: p.display_name,
        age,
        photo_url: p.photos?.[0]?.photo_url || "/placeholder.svg",
        bio: p.bio,
        occupation: p.occupation,
        location: p.location_city,
        distance: "Nearby",
        interests: p.interests?.map((int) => int.name) || [],
        is_verified: p.is_verified,
        isOnline: Math.random() > 0.5,
        isNew: i < 3,
      };
    });
  }, [useDemo, demoProfiles, realProfiles]);

  // Filter and sort profiles
  const filteredProfiles = useMemo(() => {
    let result = [...profiles];

    // Apply filters
    switch (activeFilter) {
      case "online":
        result = result.filter((p) => p.isOnline);
        break;
      case "new":
        result = result.filter((p) => p.isNew);
        break;
      case "verified":
        result = result.filter((p) => p.is_verified);
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case "distance":
        result.sort((a, b) => {
          const distA = parseFloat(a.distance.replace(/[^\d.]/g, "") || "999");
          const distB = parseFloat(b.distance.replace(/[^\d.]/g, "") || "999");
          return distA - distB;
        });
        break;
      case "newest":
        result = result.filter((p) => p.isNew).concat(result.filter((p) => !p.isNew));
        break;
      case "popularity":
        result.sort(() => Math.random() - 0.5);
        break;
    }

    return result;
  }, [profiles, activeFilter, sortBy]);

  const filters: { id: FilterType; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "All", icon: null },
    { id: "online", label: "Online", icon: <Wifi className="w-3 h-3" /> },
    { id: "new", label: "New", icon: <Sparkles className="w-3 h-3" /> },
    { id: "verified", label: "Verified", icon: <Shield className="w-3 h-3" /> },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header
        className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border"
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
      >
        <div className="px-4 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              <h1 className="text-xl font-bold text-foreground">People Nearby</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="text-muted-foreground"
            >
              <Filter className="w-4 h-4 mr-1" />
              Filter
              <ChevronDown
                className={`w-4 h-4 ml-1 transition-transform ${showFilters ? "rotate-180" : ""}`}
              />
            </Button>
          </div>

          {/* Quick filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {filters.map((filter) => (
              <Button
                key={filter.id}
                variant={activeFilter === filter.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 ${
                  activeFilter === filter.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50"
                }`}
              >
                {filter.icon}
                <span className={filter.icon ? "ml-1" : ""}>{filter.label}</span>
              </Button>
            ))}
          </div>

          {/* Extended filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 border-t border-border mt-3">
                  <p className="text-sm text-muted-foreground mb-2">Sort by</p>
                  <div className="flex gap-2">
                    {(["distance", "popularity", "newest"] as SortType[]).map((sort) => (
                      <Button
                        key={sort}
                        variant={sortBy === sort ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setSortBy(sort)}
                        className="capitalize"
                      >
                        {sort}
                      </Button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Grid of profiles */}
      <div className="px-4 py-4">
        <p className="text-sm text-muted-foreground mb-3">
          {filteredProfiles.length} people nearby
        </p>

        <div className="grid grid-cols-2 gap-3">
          {filteredProfiles.map((profile, index) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => setSelectedProfile(profile)}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group"
            >
              {/* Photo */}
              <img
                src={profile.photo_url}
                alt={profile.display_name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Online indicator */}
              {profile.isOnline && (
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-500/90 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  <span className="text-[10px] font-medium text-white">Online</span>
                </div>
              )}

              {/* New badge */}
              {profile.isNew && !profile.isOnline && (
                <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px]">
                  NEW
                </Badge>
              )}

              {/* Verified badge */}
              {profile.is_verified && (
                <div className="absolute top-2 left-2 w-5 h-5 bg-sky-500 rounded-full flex items-center justify-center">
                  <Shield className="w-3 h-3 text-white" />
                </div>
              )}

              {/* Info overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-end justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-sm">
                      {profile.display_name}, {profile.age}
                    </h3>
                    <p className="text-white/70 text-xs flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {profile.distance}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Profile Preview Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProfile(null)}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-background rounded-t-3xl w-full max-w-lg max-h-[85vh] overflow-hidden"
            >
              {/* Profile image */}
              <div className="relative aspect-[4/5] w-full">
                <img
                  src={selectedProfile.photo_url}
                  alt={selectedProfile.display_name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

                {/* Close button */}
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center"
                >
                  <X className="w-5 h-5 text-white" />
                </button>

                {/* Profile info overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-bold text-white">
                      {selectedProfile.display_name}, {selectedProfile.age}
                    </h2>
                    {selectedProfile.is_verified && (
                      <div className="w-6 h-6 bg-sky-500 rounded-full flex items-center justify-center">
                        <Shield className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-white/80 text-sm flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {selectedProfile.distance} • {selectedProfile.location || "Nearby"}
                  </p>
                </div>
              </div>

              {/* Profile details */}
              <div className="p-4 space-y-4 overflow-y-auto max-h-[30vh]">
                {selectedProfile.bio && (
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1">About</h4>
                    <p className="text-muted-foreground text-sm">{selectedProfile.bio}</p>
                  </div>
                )}

                {selectedProfile.interests && selectedProfile.interests.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedProfile.interests.slice(0, 6).map((interest) => (
                        <Badge key={interest} variant="secondary" className="text-xs">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="p-4 border-t border-border flex items-center justify-center gap-4">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedProfile(null)}
                  className="w-14 h-14 rounded-full bg-muted flex items-center justify-center"
                >
                  <X className="w-7 h-7 text-muted-foreground" />
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)" }}
                >
                  <Heart className="w-8 h-8 text-white" />
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  className="w-14 h-14 rounded-full bg-cyan-500 flex items-center justify-center"
                >
                  <Star className="w-7 h-7 text-white" />
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => navigate("/messages")}
                  className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center"
                >
                  <MessageCircle className="w-7 h-7 text-secondary-foreground" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
