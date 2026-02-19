import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Shield, ChevronLeft, Loader2, Zap, User, Phone, Globe, Mail, MessageCircle } from "lucide-react";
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

  const [isDone, setIsDone] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", country: "Nigeria", whatsapp: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    if (!formData.name || !formData.phone || !formData.whatsapp) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      // Insert verification request
      await supabase.from("verification_requests").insert({
        user_id: user.id,
        status: "verified",
      });

      // Mark profile as verified instantly
      await supabase.from("profiles").update({
        is_verified: true,
        verification_status: "verified",
        display_name: formData.name || undefined,
      }).eq("user_id", user.id);

      setIsDone(true);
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
      {/* Header */}
      <header className="px-4 py-4 pt-safe flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="font-semibold text-foreground">Get Verified</h1>
        </div>
      </header>

      <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto">
        <div className="flex justify-center mb-6">
          <Logo size="sm" />
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Shield className="h-4 w-4" />
            <span className="text-sm font-medium">Instant Verification</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">Verify your account</h2>
          <p className="text-muted-foreground text-sm">Fill in your details below to get verified instantly. No ID required.</p>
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

        <div className="mt-8 space-y-3">
          <Button
            variant="hero"
            size="xl"
            className="w-full"
            onClick={handleSubmit}
            disabled={!formData.name || !formData.phone || !formData.whatsapp || isSubmitting}
          >
            {isSubmitting ? (
              <><Loader2 className="h-5 w-5 animate-spin mr-2" />Verifying...</>
            ) : (
              <><CheckCircle2 className="h-5 w-5 mr-2" />Complete Verification</>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            No government ID or selfie required. Just your details.
          </p>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-primary/10 border border-primary/20">
          <h3 className="font-medium text-foreground mb-2 flex items-center gap-2 text-sm">
            <Shield className="h-4 w-4 text-primary" />
            What verification unlocks
          </h3>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Go live and stream to an audience</li>
            <li>• Receive virtual gifts and earn real money</li>
            <li>• Verified badge on your profile</li>
            <li>• Access all premium features</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Verification;
