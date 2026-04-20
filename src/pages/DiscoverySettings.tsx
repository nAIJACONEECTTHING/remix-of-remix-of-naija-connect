import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";
import { HeartIcon, FlameIcon, ChatBubbleIcon, StarIcon, CrownIcon, UserIcon, DiamondIcon } from "@/components/icons/StreamIcons";

const REGIONS: Record<string, string[]> = {
  "Nigeria": ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan", "Kaduna", "Benin City", "Enugu", "Calabar", "Warri", "Owerri", "Uyo", "Abakaliki", "Aba", "Onitsha", "Jos", "Ilorin", "Akure", "Abeokuta", "Osogbo", "Maiduguri", "Bauchi", "Yola", "Sokoto", "Lokoja", "Asaba", "Awka", "Umuahia", "Lafia", "Minna"],
  "Ghana": ["Accra", "Kumasi", "Tamale", "Cape Coast", "Tema"],
  "Kenya": ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"],
  "South Africa": ["Johannesburg", "Cape Town", "Durban", "Pretoria", "Port Elizabeth"],
  "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "Atlanta", "Dallas", "San Francisco"],
  "United Kingdom": ["London", "Manchester", "Birmingham", "Liverpool", "Leeds", "Glasgow"],
  "Canada": ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa"],
  "Germany": ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne"],
  "France": ["Paris", "Marseille", "Lyon", "Toulouse", "Nice"],
  "UAE": ["Dubai", "Abu Dhabi", "Sharjah"],
  "India": ["Mumbai", "Delhi", "Bangalore", "Chennai", "Kolkata", "Hyderabad"],
  "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"],
  "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth"],
  "Egypt": ["Cairo", "Alexandria", "Giza"],
  "Tanzania": ["Dar es Salaam", "Dodoma", "Arusha"],
  "Ethiopia": ["Addis Ababa", "Dire Dawa"],
  "Uganda": ["Kampala", "Entebbe", "Jinja"],
  "Rwanda": ["Kigali", "Butare"],
  "Cameroon": ["Douala", "Yaoundé", "Bamenda"],
  "Senegal": ["Dakar", "Saint-Louis"],
  "Côte d'Ivoire": ["Abidjan", "Yamoussoukro"],
  "Philippines": ["Manila", "Cebu", "Davao"],
  "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Cancún"],
  "Indonesia": ["Jakarta", "Bali", "Surabaya"],
};

const lookingForOptions = [
  { id: "relationship", label: "Relationship", Icon: HeartIcon, color: "text-secondary" },
  { id: "casual", label: "Casual", Icon: FlameIcon, color: "text-amber-400" },
  { id: "friendship", label: "Friendship", Icon: UserIcon, color: "text-[hsl(var(--tertiary))]" },
  { id: "networking", label: "Networking", Icon: StarIcon, color: "text-primary" },
  { id: "hookup", label: "Hook Up", Icon: FlameIcon, color: "text-destructive" },
  { id: "meetup", label: "Meet Up", Icon: ChatBubbleIcon, color: "text-[hsl(var(--tertiary))]" },
];

const relationshipIntentOptions = [
  { id: "casual", label: "Casual", Icon: FlameIcon, color: "text-amber-400" },
  { id: "serious", label: "Serious", Icon: DiamondIcon, color: "text-primary" },
  { id: "long_term", label: "Long-term", Icon: CrownIcon, color: "text-secondary" },
  { id: "friendship", label: "Friendship", Icon: UserIcon, color: "text-[hsl(var(--tertiary))]" },
  { id: "networking", label: "Networking", Icon: StarIcon, color: "text-primary" },
];

const DiscoverySettings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  const [ageRange, setAgeRange] = useState([18, 50]);
  const [distance, setDistance] = useState(50);
  const [genderPreference, setGenderPreference] = useState<string[]>([]);
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("Nigeria");
  const [showOnlyVerified, setShowOnlyVerified] = useState(false);
  const [incognitoMode, setIncognitoMode] = useState(false);
  const [relationshipIntent, setRelationshipIntent] = useState<string[]>([]);

  useEffect(() => {
    if (profile) {
      setAgeRange([profile.min_age_preference || 18, profile.max_age_preference || 50]);
      setDistance(profile.max_distance_km || 50);
      setGenderPreference(profile.gender_preference || []);
      setLookingFor(profile.looking_for || []);
      setSelectedCity(profile.location_city || null);
      setRelationshipIntent((profile as any).relationship_intent || []);
    }
  }, [profile]);

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({
        min_age_preference: ageRange[0],
        max_age_preference: ageRange[1],
        max_distance_km: distance,
        gender_preference: genderPreference as any,
        looking_for: lookingFor as any,
        location_city: selectedCity,
      });
      toast({ title: "Settings saved!", description: "Your discovery preferences have been updated." });
      navigate(-1);
    } catch {
      toast({ title: "Failed to save", description: "Please try again", variant: "destructive" });
    }
  };

  const toggleGender = (gender: string) => setGenderPreference(prev => prev.includes(gender) ? prev.filter(g => g !== gender) : [...prev, gender]);
  const toggleLookingFor = (option: string) => setLookingFor(prev => prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]);
  const toggleRelationshipIntent = (intent: string) => setRelationshipIntent(prev => prev.includes(intent) ? prev.filter(i => i !== intent) : [...prev, intent]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-32">
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}><ChevronLeft className="h-5 w-5" /></Button>
        <h1 className="font-display text-lg font-bold text-foreground flex-1">Discovery Settings</h1>
        <Button variant="ghost" onClick={handleSave} disabled={updateProfile.isPending}>
          {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
        </Button>
      </header>

      {/* Quick action: review already-swiped */}
      <div className="px-4 pt-4">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/swipe-history")}
          className="w-full flex items-center gap-3 p-4 rounded-2xl border border-white/10"
          style={{ background: "linear-gradient(135deg, hsla(320,85%,62%,0.12), hsla(275,80%,60%,0.08))" }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <HeartIcon size={18} className="text-white" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-bold text-foreground">Review past swipes</p>
            <p className="text-xs text-muted-foreground">Change your mind on people you passed or liked</p>
          </div>
          <ChevronLeft className="h-4 w-4 text-muted-foreground rotate-180" />
        </motion.button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
        {/* Country */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-4"><MapPin className="h-5 w-5 text-primary" /><h2 className="font-semibold text-foreground">Country</h2></div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(REGIONS).map(country => (
              <button key={country} onClick={() => { setSelectedCountry(country); setSelectedCity(null); }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedCountry === country ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                {country}
              </button>
            ))}
          </div>
        </motion.section>

        {/* City */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <div className="flex items-center gap-2 mb-4"><MapPin className="h-5 w-5 text-secondary" /><h2 className="font-semibold text-foreground">City</h2></div>
          <div className="flex flex-wrap gap-2">
            {(REGIONS[selectedCountry] || []).map(city => (
              <button key={city} onClick={() => setSelectedCity(city === selectedCity ? null : city)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedCity === city ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                {city}
              </button>
            ))}
          </div>
        </motion.section>

        {/* Distance */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold text-foreground">Maximum Distance</h2><span className="text-primary font-bold">{distance} km</span></div>
          <Slider value={[distance]} onValueChange={([v]) => setDistance(v)} min={5} max={100} step={5} className="py-4" />
          <div className="flex justify-between text-xs text-muted-foreground"><span>5 km</span><span>100 km</span></div>
        </motion.section>

        {/* Age Range */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold text-foreground">Age Range</h2><span className="text-primary font-bold">{ageRange[0]} - {ageRange[1]}</span></div>
          <Slider value={ageRange} onValueChange={setAgeRange} min={18} max={70} step={1} className="py-4" />
          <div className="flex justify-between text-xs text-muted-foreground"><span>18</span><span>70</span></div>
        </motion.section>

        {/* Show Me */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="font-semibold text-foreground mb-4">Show Me</h2>
          <div className="flex gap-3">
            {[{ id: "male", label: "Men" }, { id: "female", label: "Women" }, { id: "non_binary", label: "Everyone" }].map(option => (
              <button key={option.id} onClick={() => toggleGender(option.id)}
                className={`flex-1 py-3 rounded-2xl text-sm font-medium transition-all ${genderPreference.includes(option.id) ? "bg-primary text-primary-foreground shadow-glow-primary" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                {option.label}
              </button>
            ))}
          </div>
        </motion.section>

        {/* Looking For - with icons instead of emojis */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="font-semibold text-foreground mb-4">Looking For</h2>
          <div className="grid grid-cols-2 gap-3">
            {lookingForOptions.map(option => (
              <button key={option.id} onClick={() => toggleLookingFor(option.id)}
                className={`p-4 rounded-2xl text-left transition-all ${lookingFor.includes(option.id) ? "bg-primary/20 border-2 border-primary" : "bg-muted border-2 border-transparent hover:bg-muted/80"}`}>
                <option.Icon size={24} className={`mb-2 ${option.color}`} />
                <span className={`font-medium ${lookingFor.includes(option.id) ? "text-primary" : "text-foreground"}`}>{option.label}</span>
              </button>
            ))}
          </div>
        </motion.section>

        {/* Relationship Intent - with icons */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h2 className="font-semibold text-foreground mb-4">Relationship Intent</h2>
          <div className="flex flex-wrap gap-2">
            {relationshipIntentOptions.map(option => (
              <button key={option.id} onClick={() => toggleRelationshipIntent(option.id)}
                className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${relationshipIntent.includes(option.id) ? "bg-primary text-primary-foreground shadow-glow-primary" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                <option.Icon size={14} className={relationshipIntent.includes(option.id) ? "text-primary-foreground" : option.color} />
                {option.label}
              </button>
            ))}
          </div>
        </motion.section>

        {/* Advanced */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="font-semibold text-foreground mb-4">Advanced</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50">
              <div><p className="font-medium text-foreground">Only show verified profiles</p><p className="text-sm text-muted-foreground">See only verified users</p></div>
              <Switch checked={showOnlyVerified} onCheckedChange={setShowOnlyVerified} />
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-secondary/10 border border-secondary/30">
              <div>
                <div className="flex items-center gap-2"><p className="font-medium text-foreground">Incognito Mode</p><span className="premium-badge">Gold</span></div>
                <p className="text-sm text-muted-foreground">Browse without being seen</p>
              </div>
              <Switch checked={incognitoMode} onCheckedChange={setIncognitoMode} />
            </div>
          </div>
        </motion.section>
      </div>

      <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/90 backdrop-blur-xl border-t border-border z-40">
        <Button variant="hero" size="xl" className="w-full" onClick={handleSave} disabled={updateProfile.isPending}>
          {updateProfile.isPending ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Saving...</> : "Save Preferences"}
        </Button>
      </div>
    </div>
  );
};

export default DiscoverySettings;
