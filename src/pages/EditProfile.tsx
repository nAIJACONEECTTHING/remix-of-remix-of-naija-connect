import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  X, Save, Loader2, Camera, Plus, Trash2,
  User, Briefcase, GraduationCap, MapPin, Ruler,
  Heart, Languages, Dog, Wine, Dumbbell, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  useProfile, useUpdateProfile, useUserPhotos,
  useInterests, useUserInterests, useUpdateUserInterests
} from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const ZODIAC_SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const PET_OPTIONS = ["Dog lover", "Cat lover", "Both", "No pets", "Other"];
const SMOKING_OPTIONS = ["Never", "Sometimes", "Regularly"];
const DRINKING_OPTIONS = ["Never", "Socially", "Regularly"];
const WORKOUT_OPTIONS = ["Never", "Sometimes", "Often", "Daily"];
const RELATIONSHIP_INTENTS = [
  { id: "casual", label: "Casual" },
  { id: "serious", label: "Serious" },
  { id: "long_term", label: "Long-term" },
  { id: "friendship", label: "Friendship" },
  { id: "networking", label: "Networking" },
];

const EditProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: photos } = useUserPhotos();
  const { data: allInterests } = useInterests();
  const { data: userInterests } = useUserInterests();
  const updateProfile = useUpdateProfile();
  const updateInterests = useUpdateUserInterests();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [occupation, setOccupation] = useState("");
  const [education, setEducation] = useState("");
  const [heightCm, setHeightCm] = useState<number | "">("");
  const [locationCity, setLocationCity] = useState("");
  const [relationshipIntent, setRelationshipIntent] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Lifestyle fields
  const [zodiac, setZodiac] = useState("");
  const [languages, setLanguages] = useState("");
  const [pets, setPets] = useState("");
  const [smoking, setSmoking] = useState("");
  const [drinking, setDrinking] = useState("");
  const [workout, setWorkout] = useState("");

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || "");
      setBio(profile.bio || "");
      setOccupation(profile.occupation || "");
      setEducation(profile.education || "");
      setHeightCm(profile.height_cm || "");
      setLocationCity(profile.location_city || "");
      setRelationshipIntent(profile.relationship_intent || []);

      const lifestyle = (profile as any).lifestyle || {};
      setZodiac(lifestyle.zodiac || "");
      setLanguages(lifestyle.languages || "");
      setPets(lifestyle.pets || "");
      setSmoking(lifestyle.smoking || "");
      setDrinking(lifestyle.drinking || "");
      setWorkout(lifestyle.workout || "");
    }
  }, [profile]);

  useEffect(() => {
    if (userInterests) {
      setSelectedInterests(userInterests.map(ui => ui.interest_id));
    }
  }, [userInterests]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile.mutateAsync({
        display_name: displayName,
        bio,
        occupation: occupation || null,
        education: education || null,
        height_cm: heightCm ? Number(heightCm) : null,
        location_city: locationCity || null,
        relationship_intent: relationshipIntent as any,
      } as any);

      // Update lifestyle via direct update since the type doesn't include it
      if (user) {
        await supabase.from("profiles").update({
          lifestyle: { zodiac, languages, pets, smoking, drinking, workout }
        } as any).eq("user_id", user.id);
      }

      await updateInterests.mutateAsync(selectedInterests);

      toast({ title: "Profile updated!" });
      navigate("/profile");
    } catch (error: any) {
      toast({ title: "Error saving", description: error.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleIntent = (id: string) => {
    setRelationshipIntent(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const interestsByCategory = allInterests?.reduce((acc, interest) => {
    if (!acc[interest.category]) acc[interest.category] = [];
    acc[interest.category].push(interest);
    return acc;
  }, {} as Record<string, typeof allInterests>) || {};

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-background/95 backdrop-blur-xl border-b border-border/30">
        <Button variant="ghost" size="icon" onClick={() => navigate("/profile")} className="rounded-full">
          <X className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-bold text-foreground">Edit Profile</h1>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={isSaving || !displayName.trim()}
          className="rounded-full px-5"
          style={{ background: "var(--gradient-primary)" }}
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
        </Button>
      </header>

      <div className="pb-12 overflow-y-auto">
        {/* Photos Section */}
        <section className="px-5 pt-5 pb-4">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {(photos || []).map((photo) => (
              <div key={photo.id} className="relative aspect-square rounded-2xl overflow-hidden">
                <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
                {photo.is_primary && (
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary text-primary-foreground">Main</span>
                )}
              </div>
            ))}
            <button
              onClick={() => navigate("/onboarding")}
              className="aspect-square rounded-2xl border-2 border-dashed border-border/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
            >
              <Plus className="h-6 w-6" />
              <span className="text-[10px] font-medium">Add</span>
            </button>
          </div>
        </section>

        {/* Basic Info */}
        <section className="px-5 pb-4">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Basic Info</h2>
          <div className="space-y-3">
            <div className="rounded-2xl bg-card border border-border/30 p-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                  <User className="h-3.5 w-3.5" /> Display Name
                </label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center justify-between">
                  <span>Bio</span>
                  <span className={`${bio.length > 250 ? "text-destructive" : ""}`}>{bio.length}/300</span>
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => e.target.value.length <= 300 && setBio(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  placeholder="Tell people about yourself..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                    <Briefcase className="h-3.5 w-3.5" /> Occupation
                  </label>
                  <input
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Your job"
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                    <GraduationCap className="h-3.5 w-3.5" /> Education
                  </label>
                  <input
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Your school"
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                    <Ruler className="h-3.5 w-3.5" /> Height (cm)
                  </label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value ? Number(e.target.value) : "")}
                    placeholder="170"
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                    <MapPin className="h-3.5 w-3.5" /> City
                  </label>
                  <input
                    value={locationCity}
                    onChange={(e) => setLocationCity(e.target.value)}
                    placeholder="Lagos"
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Relationship Intent */}
        <section className="px-5 pb-4">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5" /> Looking For
          </h2>
          <div className="flex flex-wrap gap-2">
            {RELATIONSHIP_INTENTS.map((intent) => (
              <motion.button
                key={intent.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleIntent(intent.id)}
                className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  relationshipIntent.includes(intent.id)
                    ? "text-primary-foreground shadow-md"
                    : "bg-muted/50 text-foreground border border-border/30 hover:border-primary/30"
                }`}
                style={relationshipIntent.includes(intent.id) ? { background: "var(--gradient-primary)" } : undefined}
              >
                {intent.label}
              </motion.button>
            ))}
          </div>
        </section>

        {/* Lifestyle */}
        <section className="px-5 pb-4">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Lifestyle
          </h2>
          <div className="rounded-2xl bg-card border border-border/30 p-4 space-y-4">
            {/* Zodiac */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">✨ Zodiac Sign</label>
              <div className="flex flex-wrap gap-1.5">
                {ZODIAC_SIGNS.map((sign) => (
                  <button
                    key={sign}
                    onClick={() => setZodiac(zodiac === sign ? "" : sign)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      zodiac === sign
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sign}
                  </button>
                ))}
              </div>
            </div>

            {/* Languages */}
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                <Languages className="h-3.5 w-3.5" /> Languages
              </label>
              <input
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="English, Yoruba, Pidgin..."
                className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {/* Pets */}
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                <Dog className="h-3.5 w-3.5" /> Pets
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PET_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setPets(pets === opt ? "" : opt)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      pets === opt ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Smoking & Drinking */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">🚬 Smoking</label>
                <div className="flex flex-wrap gap-1.5">
                  {SMOKING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setSmoking(smoking === opt ? "" : opt)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        smoking === opt ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                  <Wine className="h-3.5 w-3.5" /> Drinking
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DRINKING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setDrinking(drinking === opt ? "" : opt)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        drinking === opt ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Workout */}
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-1.5">
                <Dumbbell className="h-3.5 w-3.5" /> Workout
              </label>
              <div className="flex flex-wrap gap-1.5">
                {WORKOUT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setWorkout(workout === opt ? "" : opt)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      workout === opt ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interests */}
        <section className="px-5 pb-8">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">My Interests</h2>
          <div className="space-y-4">
            {Object.entries(interestsByCategory).map(([category, interests]) => (
              <div key={category}>
                <p className="text-xs font-medium text-muted-foreground mb-2 capitalize">{category}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(interests || []).map((interest) => (
                    <motion.button
                      key={interest.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleInterest(interest.id)}
                      className={`px-3 py-2 rounded-full text-xs font-medium transition-all ${
                        selectedInterests.includes(interest.id)
                          ? "bg-primary/20 text-primary border border-primary/40"
                          : "bg-muted/30 text-muted-foreground border border-border/20 hover:border-primary/30"
                      }`}
                    >
                      {interest.icon && <span className="mr-1">{interest.icon}</span>}
                      {interest.name}
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default EditProfile;
