import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Crown, Heart, Star, Eye, Zap, RotateCcw, MessageCircle,
  Shield, Sparkles, Check, X, Lock, Video, Brain, Users, Flame, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePremium } from "@/hooks/usePremium";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const plans = [
  {
    id: "gold",
    name: "Gold",
    monthlyPrice: "₦4,999",
    yearlyPrice: "₦39,999",
    yearlyMonthly: "₦3,333",
    features: [
      { text: "Unlimited likes", icon: Heart, included: true },
      { text: "See who likes you", icon: Eye, included: true },
      { text: "5 Super Likes per day", icon: Star, included: true },
      { text: "1 Boost per month", icon: Zap, included: true },
      { text: "Rewind last swipe", icon: RotateCcw, included: true },
      { text: "Priority messaging", icon: MessageCircle, included: false },
      { text: "Incognito mode", icon: Shield, included: false },
      { text: "Go Live & Earn", icon: Video, included: false },
      { text: "AI Assistant", icon: Brain, included: false },
    ],
    popular: false,
    color: "from-amber-500 to-yellow-400",
  },
  {
    id: "platinum",
    name: "Platinum",
    monthlyPrice: "₦9,999",
    yearlyPrice: "₦79,999",
    yearlyMonthly: "₦6,666",
    features: [
      { text: "Everything in Gold", icon: Crown, included: true },
      { text: "Unlimited Super Likes", icon: Star, included: true },
      { text: "Message before matching", icon: MessageCircle, included: true },
      { text: "Priority visibility", icon: Users, included: true },
      { text: "Weekly boosts", icon: Flame, included: true },
      { text: "Incognito mode", icon: Shield, included: true },
      { text: "Premium badge", icon: Crown, included: true },
      { text: "Go Live & Earn", icon: Video, included: true },
      { text: "AI Assistant", icon: Brain, included: true },
    ],
    popular: true,
    color: "from-primary to-secondary",
  },
];

const Premium = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { tier: currentTier } = usePremium();
  const [selectedPlan, setSelectedPlan] = useState("platinum");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = async () => {
    setIsProcessing(true);
    
    try {
      const plan = plans.find(p => p.id === selectedPlan)!;
      const priceStr = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
      const priceValue = parseInt(priceStr.replace(/[₦,]/g, ""));
      const callbackUrl = `${window.location.origin}/payment-callback`;
      
      const { data, error } = await supabase.functions.invoke("paystack-initialize", {
        body: {
          amount: priceValue * 100, // Convert to kobo
          email: (await supabase.auth.getUser()).data.user?.email,
          metadata: {
            type: "subscription",
            plan: selectedPlan,
            billing: billingCycle,
            callback_url: callbackUrl,
          },
        },
      });

      if (error) throw error;
      if (data?.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error("No authorization URL returned");
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast({
        title: "Payment failed",
        description: error.message || "Could not initialize payment. Try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const selectedPlanData = plans.find(p => p.id === selectedPlan)!;
  const displayPrice = billingCycle === "yearly" 
    ? selectedPlanData.yearlyMonthly 
    : selectedPlanData.monthlyPrice;

  return (
    <div className="page-container" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      {/* Header */}
      <header className="px-4 py-4 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">
          Upgrade
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto pb-32">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 py-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-secondary shadow-lg mb-6"
          >
            <Crown className="h-10 w-10 text-white" />
          </motion.div>
          
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Get <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Premium</span>
          </h1>
          <p className="text-muted-foreground max-w-xs mx-auto">
            More matches, more visibility, more connections
          </p>

          {currentTier !== "free" && (
            <div className="mt-4 px-4 py-2 rounded-full bg-primary/10 inline-flex items-center gap-2">
              <Crown className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                You're on {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}
              </span>
            </div>
          )}
        </motion.div>

        {/* Billing Toggle */}
        <div className="px-4 mb-6">
          <div className="flex gap-2 p-1 rounded-xl bg-muted">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                billingCycle === "monthly"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all relative ${
                billingCycle === "yearly"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Yearly
              <span className="absolute -top-2 -right-1 px-2 py-0.5 text-[10px] font-bold bg-success text-white rounded-full">
                SAVE 33%
              </span>
            </button>
          </div>
        </div>

        {/* Plans */}
        <div className="px-4 space-y-4">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative p-5 rounded-3xl cursor-pointer transition-all ${
                selectedPlan === plan.id
                  ? "bg-gradient-to-br from-primary/10 to-secondary/10 ring-2 ring-primary"
                  : "bg-muted/50 hover:bg-muted border border-border"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${plan.color}`}>
                    <Crown className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-foreground">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {billingCycle === "yearly" ? "Billed annually" : "Billed monthly"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-display font-bold text-2xl text-foreground">
                    {billingCycle === "yearly" ? plan.yearlyMonthly : plan.monthlyPrice}
                  </span>
                  <span className="text-sm text-muted-foreground">/mo</span>
                </div>
              </div>

              <div className="space-y-2">
                {plan.features.map((feature, featureIndex) => (
                  <motion.div
                    key={featureIndex}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + featureIndex * 0.04 }}
                    className="flex items-center gap-3"
                  >
                    <motion.div
                      initial={feature.included ? { scale: 0, rotate: -90 } : false}
                      animate={feature.included ? { scale: 1, rotate: 0 } : undefined}
                      transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.15 + featureIndex * 0.04 }}
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        feature.included ? "bg-success/25" : "bg-muted"
                      }`}
                      style={feature.included ? { boxShadow: "0 0 10px hsl(var(--success) / 0.45)" } : undefined}
                    >
                      {feature.included ? (
                        <Check className="h-3 w-3 text-success" strokeWidth={3} />
                      ) : (
                        <X className="h-3 w-3 text-muted-foreground" />
                      )}
                    </motion.div>
                    <feature.icon className={`h-4 w-4 ${feature.included ? "text-foreground" : "text-muted-foreground"}`} />
                    <span className={`text-sm ${
                      feature.included ? "text-foreground" : "text-muted-foreground line-through"
                    }`}>
                      {feature.text}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Selected indicator */}
              <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedPlan === plan.id
                  ? "border-primary bg-primary"
                  : "border-border"
              }`}>
                {selectedPlan === plan.id && (
                  <Check className="h-4 w-4 text-white" />
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="px-6 py-8"
        >
          <h3 className="font-display font-bold text-lg text-foreground mb-4 text-center">
            Premium Benefits
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Heart, label: "More Matches", value: "3x" },
              { icon: Eye, label: "Profile Views", value: "5x" },
              { icon: Star, label: "Super Likes", value: "∞" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1, type: "spring" }}
                className="p-4 rounded-2xl bg-muted text-center"
              >
                <stat.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Locked Features Preview */}
        <div className="px-4 pb-8">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Unlock Premium Features
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Video, label: "Go Live", desc: "Earn from gifts" },
              { icon: Brain, label: "AI Assistant", desc: "Profile optimization" },
              { icon: Shield, label: "Incognito", desc: "Browse privately" },
              { icon: Flame, label: "Boosts", desc: "More visibility" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.05 }}
                className="p-4 rounded-2xl bg-muted/50 border border-dashed border-border"
              >
                <feature.icon className="h-6 w-6 text-muted-foreground mb-2" />
                <p className="font-medium text-foreground text-sm">{feature.label}</p>
                <p className="text-xs text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-border bg-background safe-area-bottom">
        <Button
          size="lg"
          className="w-full gap-2 h-14 text-lg"
          onClick={handleUpgrade}
          disabled={isProcessing || (currentTier === selectedPlan)}
        >
          {isProcessing ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Crown className="h-5 w-5" />
          )}
          {currentTier === selectedPlan 
            ? "Current Plan" 
            : `Upgrade to ${selectedPlanData.name}`}
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Cancel anytime. Secure payment via Paystack.
        </p>
        <Button
          variant="ghost"
          className="w-full mt-2 text-muted-foreground"
          onClick={() => navigate("/buy-coins")}
        >
          Or buy coins instead →
        </Button>
      </div>
    </div>
  );
};

export default Premium;
