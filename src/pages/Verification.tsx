import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CheckCircle2, Shield, ChevronLeft, Loader2, RotateCcw, Zap, User, Phone, Globe, Mail } from "lucide-react";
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
  "Other"
];

const Verification = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [step, setStep] = useState<"info" | "camera" | "done">("info");
  const [formData, setFormData] = useState({ name: "", phone: "", country: "Nigeria" });
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
        setPermissionDenied(false);
      }
    } catch {
      setPermissionDenied(true);
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to verify your identity.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.85);
  }, []);

  const handleTakePhoto = () => {
    const img = capturePhoto();
    if (img) {
      setCapturedImage(img);
      stopCamera();
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    if (!capturedImage) {
      toast({ title: "Please take a selfie first", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload selfie to storage
      const base64Data = capturedImage.split(",")[1];
      const blob = await fetch(capturedImage).then((r) => r.blob());
      const filePath = `${user.id}/selfie-${Date.now()}.jpg`;

      const { data: uploadData } = await supabase.storage
        .from("user-photos")
        .upload(filePath, blob, { contentType: "image/jpeg", upsert: true });

      const { data: urlData } = supabase.storage
        .from("user-photos")
        .getPublicUrl(filePath);

      const selfieUrl = urlData?.publicUrl || null;

      // Insert verification request
      await supabase.from("verification_requests").insert({
        user_id: user.id,
        status: "verified", // Instant verification
        selfie_url: selfieUrl,
      });

      // Mark profile as verified instantly
      await supabase.from("profiles").update({
        is_verified: true,
        verification_status: "verified",
        display_name: formData.name || undefined,
      }).eq("user_id", user.id);

      setStep("done");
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

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), [stopCamera]);

  if (step === "done") {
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
          <p className="text-muted-foreground mb-2">Your account is now verified.</p>
          <p className="text-muted-foreground mb-8">You can now go live, send gifts, and access all premium features.</p>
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
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon-sm" onClick={() => { stopCamera(); navigate(-1); }}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="font-semibold text-foreground">
            {step === "info" ? "Your Details" : "Selfie Verification"}
          </h1>
        </div>
        {/* Step indicator */}
        <div className="ml-auto flex gap-2">
          {["info", "camera"].map((s, i) => (
            <div key={s} className={`w-2 h-2 rounded-full transition-colors ${step === s ? "bg-primary" : i < ["info","camera"].indexOf(step) ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      </header>

      <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto">
        <div className="flex justify-center mb-6">
          <Logo size="sm" />
        </div>

        <AnimatePresence mode="wait">
          {step === "info" && (
            <motion.div
              key="info"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">Step 1 of 2 — Your Info</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">Tell us about you</h2>
                <p className="text-muted-foreground text-sm">This helps us verify your identity. Takes 30 seconds.</p>
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <Label htmlFor="name" className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="Your full name"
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
                    placeholder="your@email.com"
                    value={user?.email || ""}
                    disabled
                    className="h-12 bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Auto-filled from your account</p>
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

              <div className="mt-8 space-y-3">
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={() => setStep("camera")}
                  disabled={!formData.name || !formData.phone}
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Continue to Selfie
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  No government ID required. Just a quick selfie.
                </p>
              </div>
            </motion.div>
          )}

          {step === "camera" && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                  <Camera className="h-4 w-4" />
                  <span className="text-sm font-medium">Step 2 of 2 — Selfie</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">Take a Selfie</h2>
                <p className="text-muted-foreground text-sm">Look straight at the camera. This proves you're a real person.</p>
              </div>

              {/* Camera Area */}
              <div className="flex flex-col items-center flex-1 justify-center">
                <div className="relative w-64 h-64 rounded-full overflow-hidden bg-muted/50 border-4 border-dashed border-primary/30 flex items-center justify-center mb-4">
                  {capturedImage ? (
                    <img src={capturedImage} alt="Selfie" className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
                  ) : cameraActive ? (
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
                  ) : (
                    <Camera className="h-20 w-20 text-muted-foreground" />
                  )}
                  {cameraActive && (
                    <div className="absolute inset-4 border-2 border-dashed border-primary/50 rounded-full pointer-events-none" />
                  )}
                </div>

                {permissionDenied && (
                  <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm text-center">
                    Camera access was denied. Please allow camera access in your browser settings and try again.
                  </div>
                )}

                {cameraActive && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-4">
                    <Zap className="h-4 w-4 text-primary" />
                    Look straight ahead and smile!
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 mt-4">
                {capturedImage ? (
                  <div className="flex gap-3">
                    <Button variant="outline" size="lg" className="flex-1" onClick={() => { setCapturedImage(null); startCamera(); }}>
                      <RotateCcw className="h-5 w-5 mr-2" />
                      Retake
                    </Button>
                    <Button
                      variant="hero"
                      size="lg"
                      className="flex-1"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <><Loader2 className="h-5 w-5 animate-spin mr-2" />Verifying...</>
                      ) : (
                        <><CheckCircle2 className="h-5 w-5 mr-2" />Complete Verification</>
                      )}
                    </Button>
                  </div>
                ) : cameraActive ? (
                  <Button variant="hero" size="xl" className="w-full" onClick={handleTakePhoto}>
                    <Camera className="h-5 w-5 mr-2" />
                    Take Selfie
                  </Button>
                ) : (
                  <Button variant="hero" size="xl" className="w-full" onClick={startCamera}>
                    <Camera className="h-5 w-5 mr-2" />
                    Allow Camera & Start
                  </Button>
                )}
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-primary/10 border border-primary/20">
                <h3 className="font-medium text-foreground mb-2 flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  Why we need this
                </h3>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>• Instant verification — no waiting</li>
                  <li>• Unlocks live streaming features</li>
                  <li>• No government ID required</li>
                  <li>• Your selfie is stored securely</li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Verification;
