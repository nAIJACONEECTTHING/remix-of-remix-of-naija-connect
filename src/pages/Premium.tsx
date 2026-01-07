import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ChevronLeft, 
  Crown, 
  Heart, 
  Star, 
  Eye, 
  Zap, 
  RotateCcw, 
  MessageCircle,
  Shield,
  Sparkles,
  Check,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    id: "gold",
    name: "Gold",
    price: "₦4,999",
    period: "per month",
    features: [
      { text: "Unlimited likes", included: true },
      { text: "See who likes you", included: true },
      { text: "5 Super Likes per day", included: true },
      { text: "1 Boost per month", included: true },
      { text: "Rewind last swipe", included: true },
      { text: "Priority messaging", included: false },
      { text: "Incognito mode", included: false },
    ],
    popular: true,
  },
  {
    id: "platinum",
    name: "Platinum",
    price: "₦9,999",
    period: "per month",
    features: [
      { text: "Everything in Gold", included: true },
      { text: "Unlimited Super Likes", included: true },
      { text: "Message before matching", included: true },
      { text: "Priority visibility", included: true },
      { text: "Weekly boosts", included: true },
      { text: "Incognito mode", included: true },
      { text: "Premium badge", included: true },
    ],
    popular: false,
  },
];

const Premium = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState("gold");

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="px-4 py-4 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">
          Upgrade
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto">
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
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-gold to-gold-glow shadow-glow-gold mb-6"
          >
            <Crown className="h-10 w-10 text-gold-foreground" />
          </motion.div>
          
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Get <span className="text-gradient-gold">Premium</span>
          </h1>
          <p className="text-muted-foreground max-w-xs mx-auto">
            More matches, more visibility, more connections
          </p>
        </motion.div>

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
                  ? "premium-card ring-2 ring-primary"
                  : "bg-muted/50 hover:bg-muted border border-border"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="premium-badge">Most Popular</span>
                </div>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    plan.id === "platinum"
                      ? "bg-gradient-to-br from-secondary to-primary"
                      : "bg-gradient-to-br from-gold to-gold-glow"
                  }`}>
                    <Crown className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-foreground">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">{plan.period}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-display font-bold text-2xl text-gradient-primary">
                    {plan.price}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      feature.included 
                        ? "bg-success/20"
                        : "bg-muted"
                    }`}>
                      {feature.included ? (
                        <Check className="h-3 w-3 text-success" />
                      ) : (
                        <X className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    <span className={`text-sm ${
                      feature.included ? "text-foreground" : "text-muted-foreground line-through"
                    }`}>
                      {feature.text}
                    </span>
                  </div>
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
                className="stat-card"
              >
                <stat.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* CTA */}
      <div className="p-4 border-t border-border bg-background">
        <Button
          size="lg"
          className="w-full gap-2"
        >
          <Crown className="h-5 w-5" />
          Upgrade to {plans.find(p => p.id === selectedPlan)?.name}
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Cancel anytime. Secure payment.
        </p>
      </div>
    </div>
  );
};

export default Premium;
