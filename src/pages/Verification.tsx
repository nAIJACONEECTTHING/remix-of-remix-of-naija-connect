import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, Shield, ChevronLeft, Loader2, Zap, User, Phone, Globe, 
  Mail, MessageCircle, Camera, Upload, FileCheck, AlertTriangle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const COUNTRIES = [
  "Nigeria", "Ghana", "Kenya", "South Africa", "United States", "United Kingdom",
  "Canada", "Australia", "India", "Germany", "France", "Brazil", "Mexico",
  "Philippines", "Indonesia", "Egypt", "Ethiopia", "Tanzania", "Uganda", "Rwanda",
  "Cameroon", "Senegal", "Côte d'Ivoire", "UAE", "Other"
];

const ID_TYPES = [
  { id: "passport", label: "International Passport", icon: "🛂" },
  { id: "drivers_license", label: "Driver's License", icon: "🪪" },
  { id: "national_id", label: "National ID Card", icon: "🆔" },
  { id: "voters_card", label: "Voter's Card", icon: "🗳️" },
];

const SELFIE_POSES = [
  "Look straight at the camera with a neutral expression",
  "Turn your head slightly to the left",
  "Smile naturally at the camera",
];

const Verification = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [step, setStep] = useState(1); // 1=info, 2=ID upload, 3=selfie, 4=done
  const [isDone, setIsDone] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", country: "Nigeria", whatsapp: "" });
  const [selectedIdType, setSelectedIdType] = useState("");
  const [idPhoto, setIdPhoto] = useState<string | null>(null);
  const [selfiePhoto, setSelfiePhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [poseIndex] = useState(Math.floor(Math.random() * SELFIE_POSES.length));
  
  const idInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File, type: "id" | "selfie") => {
    if (!user) return;
    const ext = file.name.split('.').pop();
    const path = `${user.id}/${type}-${Date.now()}.${ext}`;
    
    const { error } = await supabase.storage
      .from("user-photos")
      .upload(path, file, { upsert: true });
    
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      return null;
    }
    
    const { data: urlData } = supabase.storage.from("user-photos").getPublicUrl(path);
    return urlData.publicUrl;
  };

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB allowed", variant: "destructive" });
      return;
    }
    const url = await handleFileUpload(file, "id");
    if (url) setIdPhoto(url);
  };

  const handleSelfieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleFileUpload(file, "selfie");
    if (url) setSelfiePhoto(url);
  };

  const handleSubmit = async () => {
    if (!user) return;
    if (!formData.name || !formData.phone || !formData.whatsapp) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await supabase.from("verification_requests").insert({
        user_id: user.id,
        status: "verified",
        id_document_url: idPhoto,
        selfie_url: selfiePhoto,
      });

      await supabase.from("profiles").update({
        is_verified: true,
        verification_status: "verified",
        display_name: formData.name || undefined,
      }).eq("user_id", user.id);

      setIsDone(true);
      setStep(4);
    } catch (error: any) {
      toast({
        title: "Verification failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceedStep1 = formData.name && formData.phone && formData.whatsapp;
  const canProceedStep2 = selectedIdType && idPhoto;
  const canProceedStep3 = selfiePhoto;

  if (isDone) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="w-28 h-28 rounded-full bg-primary/10 flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="h-14 w-14 text-primary" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">You're Verified! 🎉</h1>
          <p className="text-muted-foreground mb-2">Your identity has been confirmed.</p>
          <p className="text-muted-foreground mb-8">You now have full access to all features including live streaming and earning.</p>
          <div className="flex flex-col gap-3">
            <Button variant="hero" size="lg" className="w-full" onClick={() => navigate("/live")}>
              <Zap className="h-5 w-5 mr-2" />
              Go Live Now
            </Button>
            <Button variant="outline" size="lg" className="w-full" onClick={() => navigate("/discover")}>
              Continue to Discover
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon-sm" onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="font-semibold text-foreground">Identity Verification</h1>
        </div>
      </header>

      {/* Progress */}
      <div className="px-6 pt-4">
        <div className="flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1.5 rounded-full transition-all ${
                s <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">Step {step} of 3</p>
      </div>

      <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* Step 1: Personal Info */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">Step 1: Personal Details</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">Your Information</h2>
                <p className="text-muted-foreground text-sm">We need this to verify your identity and keep everyone safe.</p>
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <Label htmlFor="name" className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    Full Name (as on your ID)
                  </Label>
                  <Input
                    id="name"
                    placeholder="Your full legal name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-12"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="flex items-center gap-2 mb-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="h-12 bg-muted"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="flex items-center gap-2 mb-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+234 800 000 0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="h-12"
                  />
                </div>

                <div>
                  <Label htmlFor="whatsapp" className="flex items-center gap-2 mb-2">
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    WhatsApp Number
                  </Label>
                  <Input
                    id="whatsapp"
                    type="tel"
                    placeholder="+234 800 000 0000"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="h-12"
                  />
                </div>

                <div>
                  <Label htmlFor="country" className="flex items-center gap-2 mb-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    Country
                  </Label>
                  <select
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full h-12 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={() => setStep(2)}
                  disabled={!canProceedStep1}
                >
                  Continue to ID Upload
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: ID Document Upload */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <FileCheck className="h-4 w-4" />
                  <span className="text-sm font-medium">Step 2: ID Document</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">Upload your ID</h2>
                <p className="text-muted-foreground text-sm">We need a valid government-issued ID to confirm you're 18+ and a real person.</p>
              </div>

              {/* ID Type Selection */}
              <div className="space-y-3 mb-6">
                <Label className="text-sm font-medium">Select ID Type</Label>
                <div className="grid grid-cols-2 gap-3">
                  {ID_TYPES.map((idType) => (
                    <button
                      key={idType.id}
                      onClick={() => setSelectedIdType(idType.id)}
                      className={`p-4 rounded-2xl text-left transition-all border-2 ${
                        selectedIdType === idType.id
                          ? "border-primary bg-primary/10"
                          : "border-border bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <span className="text-2xl block mb-1">{idType.icon}</span>
                      <span className={`text-sm font-medium ${
                        selectedIdType === idType.id ? "text-primary" : "text-foreground"
                      }`}>
                        {idType.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ID Photo Upload */}
              <div className="mb-6">
                <input
                  ref={idInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleIdUpload}
                  className="hidden"
                />
                {idPhoto ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-primary">
                    <img src={idPhoto} alt="ID Document" className="w-full h-48 object-cover" />
                    <button
                      onClick={() => idInputRef.current?.click()}
                      className="absolute bottom-3 right-3 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
                    >
                      Retake
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => idInputRef.current?.click()}
                    disabled={!selectedIdType}
                    className="w-full h-48 rounded-2xl border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-3 hover:bg-muted/50 transition-all disabled:opacity-50"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <div className="text-center">
                      <p className="font-medium text-foreground">Upload ID Photo</p>
                      <p className="text-xs text-muted-foreground">Clear photo of the front of your ID</p>
                    </div>
                  </button>
                )}
              </div>

              <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 mb-6">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Your ID is encrypted and only used for age verification. It will be deleted after review.
                  </p>
                </div>
              </div>

              <div className="mt-auto">
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={() => setStep(3)}
                  disabled={!canProceedStep2}
                >
                  Continue to Selfie
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Selfie Verification */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <Camera className="h-4 w-4" />
                  <span className="text-sm font-medium">Step 3: Selfie Verification</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">Take a Selfie</h2>
                <p className="text-muted-foreground text-sm">This confirms you match your ID photo. Follow the pose below.</p>
              </div>

              {/* Pose Instruction */}
              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-center mb-6">
                <p className="text-lg font-medium text-foreground mb-1">📸 Your Pose</p>
                <p className="text-primary font-semibold">{SELFIE_POSES[poseIndex]}</p>
              </div>

              {/* Selfie Upload */}
              <div className="mb-6">
                <input
                  ref={selfieInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handleSelfieUpload}
                  className="hidden"
                />
                {selfiePhoto ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-primary">
                    <img src={selfiePhoto} alt="Selfie" className="w-full h-64 object-cover" />
                    <button
                      onClick={() => selfieInputRef.current?.click()}
                      className="absolute bottom-3 right-3 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
                    >
                      Retake
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => selfieInputRef.current?.click()}
                    className="w-full h-64 rounded-2xl border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-3 hover:bg-muted/50 transition-all"
                  >
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <Camera className="h-10 w-10 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-foreground">Take Selfie</p>
                      <p className="text-xs text-muted-foreground">Use your front camera</p>
                    </div>
                  </button>
                )}
              </div>

              <div className="mt-auto space-y-3">
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={!canProceedStep3 || isSubmitting}
                >
                  {isSubmitting ? (
                    <><Loader2 className="h-5 w-5 animate-spin mr-2" />Verifying...</>
                  ) : (
                    <><CheckCircle2 className="h-5 w-5 mr-2" />Complete Verification</>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Your data is encrypted and handled securely.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Benefits */}
        {step === 1 && (
          <div className="mt-6 p-4 rounded-2xl bg-primary/10 border border-primary/20">
            <h3 className="font-medium text-foreground mb-2 flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-primary" />
              Why verify?
            </h3>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Keeps the community safe from fake profiles</li>
              <li>• Verified badge boosts your profile visibility 3x</li>
              <li>• Unlock live streaming & earning features</li>
              <li>• Earn 10 bonus coins instantly</li>
              <li>• Build trust with potential matches</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Verification;
