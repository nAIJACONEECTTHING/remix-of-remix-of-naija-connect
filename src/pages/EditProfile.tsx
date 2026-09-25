import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Loader2, Plus, X, ChevronRight, Check,
  Ruler, Heart, Languages, Dog, Wine, Dumbbell, Sparkles,
  GraduationCap, Baby, MessageCircle, Smile, Cigarette, Leaf,
  Briefcase, Building2, MapPin, Music2, User, Pencil, Camera, ImagePlus,
  Utensils, Moon, Users2, Vote, Church, Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useProfile, useUpdateProfile, useUserPhotos,
  useInterests, useUserInterests, useUpdateUserInterests,
} from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  PROMPT_BANK, PromptAnswer, ZODIAC_SIGNS, RELATIONSHIP_GOALS,
  FAMILY_PLANS, COMMUNICATION_STYLES, LOVE_STYLES,
  PET_OPTIONS, DRINKING_OPTIONS, SMOKING_OPTIONS, CANNABIS_OPTIONS, WORKOUT_OPTIONS,
  DIETARY_OPTIONS, SLEEPING_HABITS, SOCIAL_BATTERY, POLITICS_OPTIONS, RELIGION_OPTIONS,
  PERSONALITY_TRAITS, FAITH_LEVELS, LOVE_LANGUAGES, DEALBREAKERS_LIST,
} from "@/data/profilePrompts";

type Tab = "edit" | "preview";

const EditProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: photos, refetch: refetchPhotos } = useUserPhotos();
  const { data: allInterests } = useInterests();
  const { data: userInterests } = useUserInterests();
  const updateProfile = useUpdateProfile();
  const updateInterests = useUpdateUserInterests();

  const [tab, setTab] = useState<Tab>("edit");
  const [isSaving, setIsSaving] = useState(false);

  // Basic fields
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [occupation, setOccupation] = useState("");
  const [company, setCompany] = useState("");
  const [education, setEducation] = useState("");
  const [school, setSchool] = useState("");
  const [heightCm, setHeightCm] = useState<number | "">("");
  const [locationCity, setLocationCity] = useState("");
  const [livingIn, setLivingIn] = useState("");
  const [anthem, setAnthem] = useState("");
  const [relationshipIntent, setRelationshipIntent] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Lifestyle (stored in profiles.lifestyle JSON)
  const [zodiac, setZodiac] = useState("");
  const [languages, setLanguages] = useState("");
  const [pets, setPets] = useState("");
  const [smoking, setSmoking] = useState("");
  const [drinking, setDrinking] = useState("");
  const [cannabis, setCannabis] = useState("");
  const [workout, setWorkout] = useState("");
  const [familyPlans, setFamilyPlans] = useState("");
  const [communication, setCommunication] = useState("");
  const [loveStyle, setLoveStyle] = useState("");
  const [diet, setDiet] = useState("");
  const [sleeping, setSleeping] = useState("");
  const [socialBattery, setSocialBattery] = useState("");
  const [politics, setPolitics] = useState("");
  const [religion, setReligion] = useState("");
  const [personality, setPersonality] = useState<string[]>([]);
  const [faith, setFaith] = useState("");
  const [loveLanguage, setLoveLanguage] = useState("");
  const [dealbreakers, setDealbreakers] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<PromptAnswer[]>([]);

  // UI sheets
  const [showPromptPicker, setShowPromptPicker] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<{ id: string; question: string; answer: string } | null>(null);
  const [pickerSheet, setPickerSheet] = useState<{
    title: string;
    options: readonly string[];
    selected: string;
    onSelect: (v: string) => void;
  } | null>(null);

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
      setCannabis(lifestyle.cannabis || "");
      setWorkout(lifestyle.workout || "");
      setFamilyPlans(lifestyle.family_plans || "");
      setCommunication(lifestyle.communication || "");
      setLoveStyle(lifestyle.love_style || "");
      setCompany(lifestyle.company || "");
      setSchool(lifestyle.school || "");
      setLivingIn(lifestyle.living_in || "");
      setAnthem(lifestyle.anthem || "");
      setDiet(lifestyle.diet || "");
      setSleeping(lifestyle.sleeping || "");
      setSocialBattery(lifestyle.social_battery || "");
      setPolitics(lifestyle.politics || "");
      setReligion(lifestyle.religion || "");
      setPersonality(Array.isArray(lifestyle.personality) ? lifestyle.personality : []);
      setFaith(lifestyle.faith || "");
      setLoveLanguage(lifestyle.love_language || "");
      setDealbreakers(Array.isArray(lifestyle.dealbreakers) ? lifestyle.dealbreakers : []);
      setPrompts(Array.isArray(lifestyle.prompts) ? lifestyle.prompts : []);
    }
  }, [profile]);

  useEffect(() => {
    if (userInterests) setSelectedInterests(userInterests.map((ui) => ui.interest_id));
  }, [userInterests]);

  // Live profile completion
  const completion = useMemo(() => {
    let s = 0;
    if (bio?.length > 20) s += 20;
    if ((photos?.length || 0) >= 2) s += 14;
    if (prompts.length > 0) s += 10;
    if (occupation) s += 6;
    if (locationCity || livingIn) s += 5;
    if (selectedInterests.length >= 3) s += 10;
    if (zodiac) s += 5;
    if (relationshipIntent.length > 0) s += 10;
    if (heightCm) s += 5;
    if (profile?.is_verified) s += 15;
    return Math.min(s, 100);
  }, [bio, photos?.length, prompts.length, occupation, locationCity, livingIn, selectedInterests.length, zodiac, relationshipIntent.length, heightCm, profile?.is_verified]);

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

      if (user) {
        await supabase
          .from("profiles")
          .update({
            lifestyle: {
              zodiac, languages, pets, smoking, drinking, cannabis, workout,
              family_plans: familyPlans, communication, love_style: loveStyle,
              company, school, living_in: livingIn, anthem,
              diet, sleeping, social_battery: socialBattery, politics, religion, personality,
              faith, love_language: loveLanguage, dealbreakers,
              prompts,
            },
          } as any)
          .eq("user_id", user.id);
      }

      await updateInterests.mutateAsync(selectedInterests);

      toast({ title: "Profile updated" });
    } catch (error: any) {
      toast({ title: "Error saving", description: error.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { data, error } = await supabase.storage.from("user-photos").upload(path, file);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("user-photos").getPublicUrl(data.path);
      const isPrimary = (photos?.length || 0) === 0;
      await supabase.from("user_photos").insert({
        user_id: user.id,
        photo_url: urlData.publicUrl,
        is_primary: isPrimary,
        display_order: photos?.length || 0,
      });
      refetchPhotos();
      toast({ title: "Photo added" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
  };

  const handleDeletePhoto = async (id: string) => {
    await supabase.from("user_photos").delete().eq("id", id);
    refetchPhotos();
  };

  const toggleIntent = (id: string) =>
    setRelationshipIntent((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleInterest = (id: string) =>
    setSelectedInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const interestsByCategory = useMemo(() => {
    return (
      allInterests?.reduce((acc, interest) => {
        if (!acc[interest.category]) acc[interest.category] = [];
        acc[interest.category].push(interest);
        return acc;
      }, {} as Record<string, typeof allInterests>) || {}
    );
  }, [allInterests]);

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "hsl(260 30% 4%)" }}>
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  // ============ Reusable row component ============
  const Row = ({ icon: Icon, label, value, onClick, important }: any) => (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-left"
      style={{ background: "hsl(265 22% 11%)" }}
    >
      <Icon className="h-[18px] w-[18px] text-white/85 shrink-0" strokeWidth={2} />
      <span className="text-[15px] font-semibold text-white flex-1 truncate">{label}</span>
      <span className={`text-[14px] truncate max-w-[160px] ${value ? "text-white/85" : "text-white/40"}`}>
        {value || "Empty"}
      </span>
      <ChevronRight className="h-4 w-4 text-white/35 shrink-0" strokeWidth={2} />
    </motion.button>
  );

  return (
    <div className="min-h-screen pb-32" style={{ background: "hsl(260 30% 4%)" }}>
      {/* ===== HEADER ===== */}
      <header
        className="sticky top-0 z-30 backdrop-blur-2xl"
        style={{
          background: "hsla(260, 35%, 5%, 0.85)",
          paddingTop: "calc(env(safe-area-inset-top) + 8px)",
          borderBottom: "1px solid hsla(0,0%,100%,0.06)",
        }}
      >
        <div className="px-4 pb-2 flex items-center gap-3">
          <button onClick={() => navigate("/profile")} className="w-9 h-9 -ml-2 rounded-full flex items-center justify-center">
            <ArrowLeft className="h-5 w-5 text-primary" strokeWidth={2.4} />
          </button>
          <h1 className="text-[18px] font-bold text-white flex-1">Edit profile</h1>
          <button
            onClick={handleSave}
            disabled={isSaving || !displayName.trim()}
            className="h-9 px-4 rounded-full text-[13px] font-bold text-white disabled:opacity-50"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 4px 14px hsl(var(--primary) / 0.4)" }}
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 pb-2 flex">
          {(["edit", "preview"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-3 relative"
            >
              <span className={`text-[15px] font-bold capitalize ${tab === t ? "text-white" : "text-white/35"}`}>
                {t}
              </span>
              {tab === t && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-1/4 right-1/4 h-[2px] rounded-full"
                  style={{ background: "var(--gradient-primary)" }}
                />
              )}
              {t === "preview" && (
                <span className="absolute top-2 right-1/3 w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </header>

      {tab === "preview" ? (
        <div className="px-5 pt-6 text-center">
          <p className="text-white/55 text-sm">Switch back to <strong className="text-primary">Edit</strong> to make changes. Preview shows how others see you.</p>
          <button
            onClick={() => navigate("/profile")}
            className="mt-6 px-6 py-3 rounded-full text-[14px] font-bold text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            View live preview
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {/* ===== PROFILE COMPLETION ===== */}
          <div className="px-5 pt-5">
            <div className="relative h-2 rounded-full bg-white/[0.08] overflow-visible">
              <motion.div
                animate={{ width: `${completion}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full"
                style={{ background: "var(--gradient-primary)", boxShadow: "0 0 12px hsl(var(--primary) / 0.6)" }}
              />
              <motion.div
                animate={{ left: `${completion}%` }}
                className="absolute -top-2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                style={{ background: "var(--gradient-primary)" }}
              >
                {completion}%
              </motion.div>
            </div>
          </div>

          {/* ===== PHOTOS GRID ===== */}
          <div className="px-5">
            <p className="text-[12px] font-bold text-white/40 uppercase tracking-wider mb-3">
              Stand out with your photos
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {Array.from({ length: 9 }).map((_, i) => {
                const photo = photos?.[i];
                if (photo) {
                  return (
                    <div key={photo.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden" style={{ background: "hsl(265 22% 11%)" }}>
                      <img src={photo.photo_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center"
                      >
                        <X className="h-3 w-3 text-white" strokeWidth={2.5} />
                      </button>
                      {photo.is_primary && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white" style={{ background: "var(--gradient-primary)" }}>
                          MAIN
                        </span>
                      )}
                    </div>
                  );
                }
                return (
                  <label key={i} className="aspect-[3/4] rounded-2xl border-2 border-dashed border-white/15 flex items-center justify-center cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleAddPhoto} />
                    <Plus className="h-5 w-5 text-white/40" strokeWidth={2} />
                  </label>
                );
              })}
            </div>
          </div>

          {/* ===== ABOUT ME ===== */}
          <div className="px-5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <h2 className="text-[15px] font-bold text-white">About me</h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white" style={{ background: "var(--gradient-primary)" }}>
                  IMPORTANT
                </span>
              </div>
              <span className="text-[11px] text-primary font-bold">+20%</span>
            </div>
            <textarea
              value={bio}
              onChange={(e) => e.target.value.length <= 500 && setBio(e.target.value)}
              rows={4}
              placeholder="About me"
              className="w-full px-4 py-3 rounded-2xl text-white text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              style={{ background: "hsl(265 22% 11%)" }}
            />
            <p className="text-right text-[11px] text-white/40 mt-1">{bio.length}/500</p>
          </div>

          {/* ===== DISPLAY NAME ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Display name</h2>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl text-white text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30"
              style={{ background: "hsl(265 22% 11%)" }}
            />
          </div>

          {/* ===== PROMPTS ===== */}
          <div className="px-5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <h2 className="text-[15px] font-bold text-white">Prompts</h2>
              </div>
              <span className="text-[11px] text-primary font-bold">+10%</span>
            </div>

            <div className="space-y-2.5">
              {prompts.map((p, i) => (
                <button
                  key={p.id + i}
                  onClick={() => setEditingPrompt(p)}
                  className="w-full text-left p-4 rounded-2xl"
                  style={{ background: "hsl(265 22% 11%)", borderLeft: "3px solid hsl(var(--primary))" }}
                >
                  <p className="text-[12px] text-white/55 mb-1">{p.question}</p>
                  <p className="text-[14px] font-semibold text-white">{p.answer}</p>
                </button>
              ))}
              <button
                onClick={() => setShowPromptPicker(true)}
                className="w-full p-4 rounded-2xl border-2 border-dashed border-white/15 flex items-center justify-center gap-2 text-white"
              >
                <Plus className="h-4 w-4" strokeWidth={2.4} />
                <span className="text-[14px] font-semibold">Select a Prompt</span>
              </button>
            </div>
          </div>

          {/* ===== INTERESTS ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Interests</h2>
            <div className="space-y-3">
              {Object.entries(interestsByCategory).map(([cat, list]) => (
                <div key={cat}>
                  <p className="text-[11px] font-medium text-white/45 mb-1.5 capitalize">{cat}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(list || []).map((interest) => {
                      const active = selectedInterests.includes(interest.id);
                      return (
                        <button
                          key={interest.id}
                          onClick={() => toggleInterest(interest.id)}
                          className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all ${
                            active ? "text-white" : "text-white/65"
                          }`}
                          style={
                            active
                              ? { background: "var(--gradient-primary)", boxShadow: "0 2px 8px hsl(var(--primary) / 0.35)" }
                              : { background: "hsl(265 22% 11%)", border: "1px solid hsla(0,0%,100%,0.06)" }
                          }
                        >
                          {interest.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ===== RELATIONSHIP GOALS ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Relationship Goals</h2>
            <div className="flex flex-wrap gap-1.5">
              {RELATIONSHIP_GOALS.map((g) => {
                const active = relationshipIntent.includes(g.id);
                return (
                  <button
                    key={g.id}
                    onClick={() => toggleIntent(g.id)}
                    className={`px-4 py-2.5 rounded-full text-[13px] font-semibold flex items-center gap-1.5 ${
                      active ? "text-white" : "text-white/65"
                    }`}
                    style={
                      active
                        ? { background: "var(--gradient-primary)", boxShadow: "0 2px 8px hsl(var(--primary) / 0.35)" }
                        : { background: "hsl(265 22% 11%)", border: "1px solid hsla(0,0%,100%,0.06)" }
                    }
                  >
                    <Heart className="h-3 w-3" strokeWidth={2.4} />
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== HEIGHT ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Height</h2>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
              <Ruler className="h-5 w-5 text-white/85" strokeWidth={2} />
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value ? Number(e.target.value) : "")}
                placeholder="Add height (cm)"
                className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none"
              />
              {heightCm && <span className="text-white/55 text-[13px]">cm</span>}
            </div>
          </div>

          {/* ===== LANGUAGES ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Languages I know</h2>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
              <Languages className="h-5 w-5 text-white/85" strokeWidth={2} />
              <input
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="Add languages"
                className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none"
              />
            </div>
          </div>

          {/* ===== MORE ABOUT ME ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">More about me</h2>
            <div className="space-y-2">
              <Row icon={Sparkles} label="Zodiac" value={zodiac} onClick={() => setPickerSheet({ title: "Zodiac", options: ZODIAC_SIGNS, selected: zodiac, onSelect: setZodiac })} />
              <Row icon={GraduationCap} label="Education" value={education} onClick={() => {
                const v = window.prompt("Education level", education);
                if (v !== null) setEducation(v);
              }} />
              <Row icon={Baby} label="Family plans" value={familyPlans} onClick={() => setPickerSheet({ title: "Family plans", options: FAMILY_PLANS, selected: familyPlans, onSelect: setFamilyPlans })} />
              <Row icon={MessageCircle} label="Communication" value={communication} onClick={() => setPickerSheet({ title: "Communication style", options: COMMUNICATION_STYLES, selected: communication, onSelect: setCommunication })} />
              <Row icon={Heart} label="Love style" value={loveStyle} onClick={() => setPickerSheet({ title: "Love style", options: LOVE_STYLES, selected: loveStyle, onSelect: setLoveStyle })} />
            </div>
          </div>

          {/* ===== LIFESTYLE ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Lifestyle</h2>
            <div className="space-y-2">
              <Row icon={Dog} label="Pets" value={pets} onClick={() => setPickerSheet({ title: "Pets", options: PET_OPTIONS, selected: pets, onSelect: setPets })} />
              <Row icon={Wine} label="Drinking" value={drinking} onClick={() => setPickerSheet({ title: "Drinking", options: DRINKING_OPTIONS, selected: drinking, onSelect: setDrinking })} />
              <Row icon={Cigarette} label="Smoking" value={smoking} onClick={() => setPickerSheet({ title: "Smoking", options: SMOKING_OPTIONS, selected: smoking, onSelect: setSmoking })} />
              <Row icon={Leaf} label="Cannabis" value={cannabis} onClick={() => setPickerSheet({ title: "Cannabis", options: CANNABIS_OPTIONS, selected: cannabis, onSelect: setCannabis })} />
              <Row icon={Dumbbell} label="Workout" value={workout} onClick={() => setPickerSheet({ title: "Workout", options: WORKOUT_OPTIONS, selected: workout, onSelect: setWorkout })} />
              <Row icon={Utensils} label="Diet" value={diet} onClick={() => setPickerSheet({ title: "Diet", options: DIETARY_OPTIONS, selected: diet, onSelect: setDiet })} />
              <Row icon={Moon} label="Sleeping habits" value={sleeping} onClick={() => setPickerSheet({ title: "Sleeping habits", options: SLEEPING_HABITS, selected: sleeping, onSelect: setSleeping })} />
              <Row icon={Users2} label="Social battery" value={socialBattery} onClick={() => setPickerSheet({ title: "Social battery", options: SOCIAL_BATTERY, selected: socialBattery, onSelect: setSocialBattery })} />
              <Row icon={Vote} label="Politics" value={politics} onClick={() => setPickerSheet({ title: "Politics", options: POLITICS_OPTIONS, selected: politics, onSelect: setPolitics })} />
              <Row icon={Church} label="Religion" value={religion} onClick={() => setPickerSheet({ title: "Religion", options: RELIGION_OPTIONS, selected: religion, onSelect: setReligion })} />
              <Row icon={Star} label="Faith level" value={faith} onClick={() => setPickerSheet({ title: "Faith level", options: FAITH_LEVELS, selected: faith, onSelect: setFaith })} />
              <Row icon={Heart} label="Love language" value={loveLanguage} onClick={() => setPickerSheet({ title: "Love language", options: LOVE_LANGUAGES, selected: loveLanguage, onSelect: setLoveLanguage })} />
            </div>
          </div>

          {/* ===== DEALBREAKERS (multi-select) ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-1">Dealbreakers</h2>
            <p className="text-[12px] text-white/50 mb-2.5">Used to hide people who aren't a fit</p>
            <div className="flex flex-wrap gap-2">
              {DEALBREAKERS_LIST.map((d) => {
                const active = dealbreakers.includes(d);
                return (
                  <button key={d} type="button"
                    onClick={() => setDealbreakers((p) => (active ? p.filter((x) => x !== d) : [...p, d]))}
                    className={`px-3.5 h-10 rounded-full text-[13px] font-semibold border transition-colors ${active ? "bg-secondary text-secondary-foreground border-transparent" : "bg-white/5 text-white/70 border-white/10"}`}>
                    {active && <Check className="inline h-3.5 w-3.5 mr-1" />}{d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== PERSONALITY (multi-select) ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">Personality traits</h2>
            <div className="flex flex-wrap gap-1.5">
              {PERSONALITY_TRAITS.map((trait) => {
                const active = personality.includes(trait);
                return (
                  <button
                    key={trait}
                    onClick={() => setPersonality((prev) => prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait])}
                    className={`px-3.5 py-2 rounded-full text-[12px] font-semibold flex items-center gap-1.5 ${active ? "text-white" : "text-white/65"}`}
                    style={active
                      ? { background: "var(--gradient-primary)", boxShadow: "0 2px 8px hsl(var(--primary) / 0.35)" }
                      : { background: "hsl(265 22% 11%)", border: "1px solid hsla(0,0%,100%,0.06)" }}
                  >
                    <Star className="h-3 w-3" strokeWidth={2.4} />
                    {trait}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== JOB / SCHOOL / LIVING ===== */}
          <div className="px-5">
            <h2 className="text-[15px] font-bold text-white mb-2.5">About your work</h2>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
                <Briefcase className="h-5 w-5 text-white/85" strokeWidth={2} />
                <input value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="Add job title" className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none" />
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
                <Building2 className="h-5 w-5 text-white/85" strokeWidth={2} />
                <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Add company" className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none" />
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
                <GraduationCap className="h-5 w-5 text-white/85" strokeWidth={2} />
                <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Add university / school" className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none" />
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
                <MapPin className="h-5 w-5 text-white/85" strokeWidth={2} />
                <input value={locationCity || livingIn} onChange={(e) => { setLocationCity(e.target.value); setLivingIn(e.target.value); }} placeholder="Living in" className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none" />
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: "hsl(265 22% 11%)" }}>
                <Music2 className="h-5 w-5 text-white/85" strokeWidth={2} />
                <input value={anthem} onChange={(e) => setAnthem(e.target.value)} placeholder="Choose an anthem" className="flex-1 bg-transparent text-white text-[14px] placeholder:text-white/40 focus:outline-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== PROMPT PICKER SHEET ===== */}
      <AnimatePresence>
        {showPromptPicker && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50" onClick={() => setShowPromptPicker(false)} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-5"
              style={{ background: "hsl(265 25% 9%)", maxHeight: "80vh", paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}
            >
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
              <h3 className="text-[16px] font-bold text-white mb-4">Choose a prompt</h3>
              <div className="space-y-2 overflow-y-auto" style={{ maxHeight: "60vh" }}>
                {PROMPT_BANK.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => {
                      setEditingPrompt({ id: q.id, question: q.question, answer: "" });
                      setShowPromptPicker(false);
                    }}
                    className="w-full text-left p-3.5 rounded-2xl"
                    style={{ background: "hsl(265 22% 13%)" }}
                  >
                    <p className="text-[14px] font-semibold text-white">{q.question}</p>
                    <p className="text-[11px] text-white/40 mt-0.5 capitalize">{q.category}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== EDIT PROMPT SHEET ===== */}
      <AnimatePresence>
        {editingPrompt && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50" onClick={() => setEditingPrompt(null)} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-5"
              style={{ background: "hsl(265 25% 9%)", paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}
            >
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
              <p className="text-[12px] text-white/55 mb-2">{editingPrompt.question}</p>
              <textarea
                value={editingPrompt.answer}
                onChange={(e) => setEditingPrompt({ ...editingPrompt, answer: e.target.value.slice(0, 200) })}
                rows={4}
                autoFocus
                placeholder="Your answer..."
                className="w-full px-4 py-3 rounded-2xl text-white text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                style={{ background: "hsl(265 22% 13%)" }}
              />
              <p className="text-right text-[11px] text-white/40 mt-1">{editingPrompt.answer.length}/200</p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    setPrompts((prev) => prev.filter((p) => p.id !== editingPrompt.id));
                    setEditingPrompt(null);
                  }}
                  className="flex-1 py-3 rounded-full text-[14px] font-semibold text-white/70"
                  style={{ background: "hsla(0,0%,100%,0.06)" }}
                >
                  Remove
                </button>
                <button
                  onClick={() => {
                    if (!editingPrompt.answer.trim()) return;
                    setPrompts((prev) => {
                      const exists = prev.find((p) => p.id === editingPrompt.id);
                      if (exists) return prev.map((p) => (p.id === editingPrompt.id ? editingPrompt : p));
                      return [...prev, editingPrompt];
                    });
                    setEditingPrompt(null);
                  }}
                  className="flex-1 py-3 rounded-full text-[14px] font-bold text-white"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  Save prompt
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== GENERIC PICKER SHEET ===== */}
      <AnimatePresence>
        {pickerSheet && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50" onClick={() => setPickerSheet(null)} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-5"
              style={{ background: "hsl(265 25% 9%)", maxHeight: "70vh", paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}
            >
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" />
              <h3 className="text-[16px] font-bold text-white mb-4">{pickerSheet.title}</h3>
              <div className="space-y-1.5 overflow-y-auto" style={{ maxHeight: "55vh" }}>
                {pickerSheet.options.map((opt) => {
                  const active = pickerSheet.selected === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => { pickerSheet.onSelect(active ? "" : opt); setPickerSheet(null); }}
                      className="w-full text-left p-3.5 rounded-2xl flex items-center justify-between"
                      style={{
                        background: active ? "hsl(var(--primary) / 0.2)" : "hsl(265 22% 13%)",
                        border: active ? "1px solid hsl(var(--primary) / 0.5)" : "1px solid transparent",
                      }}
                    >
                      <span className="text-[14px] font-semibold text-white">{opt}</span>
                      {active && <Check className="h-4 w-4 text-primary" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditProfile;
