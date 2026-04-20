import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Coins, Star, Zap, Gift, Crown, Check, Sparkles,
  TrendingUp, Shield, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const coinPackages = [
  {
    id: "starter",
    coins: 100,
    price: "₦999",
    priceValue: 999,
    bonus: 0,
    popular: false,
    icon: Coins,
    gradient: "from-amber-400 to-yellow-500",
  },
  {
    id: "basic",
    coins: 500,
    price: "₦3,999",
    priceValue: 3999,
    bonus: 50,
    popular: false,
    icon: Star,
    gradient: "from-orange-400 to-amber-500",
  },
  {
    id: "popular",
    coins: 1000,
    price: "₦6,999",
    priceValue: 6999,
    bonus: 150,
    popular: true,
    icon: Zap,
    gradient: "from-primary to-secondary",
  },
  {
    id: "premium",
    coins: 2500,
    price: "₦14,999",
    priceValue: 14999,
    bonus: 500,
    popular: false,
    icon: Crown,
    gradient: "from-violet-500 to-purple-600",
  },
  {
    id: "elite",
    coins: 5000,
    price: "₦24,999",
    priceValue: 24999,
    bonus: 1500,
    popular: false,
    icon: Sparkles,
    gradient: "from-pink-500 to-rose-500",
  },
];

const coinUses = [
  { icon: Zap, label: "Profile Boosts", description: "Get 10x more views" },
  { icon: Star, label: "Super Likes", description: "Stand out from others" },
  { icon: Gift, label: "Virtual Gifts", description: "Send gifts to matches" },
  { icon: Shield, label: "Undo Swipes", description: "Go back to missed matches" },
];

const BuyCoins = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedPackage, setSelectedPackage] = useState("popular");
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Fetch current balance
  const { data: creditData } = useQuery({
    queryKey: ["credits", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("credits")
        .select("balance, lifetime_earned")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const handlePurchase = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setIsPurchasing(true);
    
    try {
      const pkg = coinPackages.find(p => p.id === selectedPackage)!;
      const callbackUrl = `${window.location.origin}/payment-callback`;
      
      const { data, error } = await supabase.functions.invoke("paystack-initialize", {
        body: {
          amount: pkg.priceValue * 100, // Convert to kobo
          email: user.email,
          metadata: {
            type: "coins",
            package_id: pkg.id,
            coins: pkg.coins,
            bonus: pkg.bonus,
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
      setIsPurchasing(false);
    }
  };

  const selectedPkg = coinPackages.find(p => p.id === selectedPackage)!;

  return (
    <div className="page-container" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      {/* Header */}
      <header className="px-4 py-4 flex items-center gap-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-display text-lg font-bold text-foreground">
          Buy Coins
        </h1>
        <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10">
          <Coins className="h-4 w-4 text-amber-500" />
          <span className="font-semibold text-amber-500">
            {creditData?.balance?.toLocaleString() || 0}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-48">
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
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg mb-6"
          >
            <Coins className="h-10 w-10 text-white" />
          </motion.div>
          
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Get <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500">Coins</span>
          </h1>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Unlock premium actions and stand out from the crowd
          </p>
        </motion.div>

        {/* What coins can do */}
        <section className="px-4 mb-8">
          <h3 className="font-semibold text-foreground mb-4 text-center">
            Use Coins For
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {coinUses.map((use, index) => (
              <motion.div
                key={use.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-2xl bg-muted/50 border border-border text-center"
              >
                <use.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-medium text-foreground text-sm">{use.label}</p>
                <p className="text-xs text-muted-foreground">{use.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Coin Packages */}
        <section className="px-4">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Choose a Package
          </h3>
          
          <div className="space-y-3">
            {coinPackages.map((pkg, index) => (
              <motion.button
                key={pkg.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedPackage(pkg.id)}
                className={`w-full relative overflow-hidden p-4 rounded-2xl transition-all ${
                  selectedPackage === pkg.id
                    ? "bg-gradient-to-r from-primary/10 to-secondary/10 ring-2 ring-primary"
                    : "bg-muted/50 border border-border hover:border-primary/30"
                }`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-bl-xl">
                    BEST VALUE
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${pkg.gradient}`}>
                    <pkg.icon className="h-7 w-7 text-white" />
                  </div>
                  
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xl text-foreground">
                        {pkg.coins.toLocaleString()}
                      </span>
                      <Coins className="h-5 w-5 text-amber-500" />
                      {pkg.bonus > 0 && (
                        <span className="px-2 py-0.5 text-xs font-bold bg-success/20 text-success rounded-full">
                          +{pkg.bonus} BONUS
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {pkg.bonus > 0 ? `${pkg.coins + pkg.bonus} total coins` : "coins"}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-lg text-foreground">{pkg.price}</span>
                    <p className="text-xs text-muted-foreground">
                      ₦{(pkg.priceValue / pkg.coins).toFixed(1)}/coin
                    </p>
                  </div>

                  {/* Selection indicator */}
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    selectedPackage === pkg.id
                      ? "border-primary bg-primary"
                      : "border-border"
                  }`}>
                    {selectedPackage === pkg.id && (
                      <Check className="h-4 w-4 text-white" />
                    )}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      </div>

      {/* CTA - with proper spacing for nav bar */}
      <div className="fixed bottom-16 left-0 right-0 p-4 border-t border-border bg-background/95 backdrop-blur-xl z-50">
        <Button
          size="lg"
          className="w-full gap-2 h-14 text-lg"
          onClick={handlePurchase}
          disabled={isPurchasing}
        >
          {isPurchasing ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <Coins className="h-5 w-5" />
              Buy {selectedPkg.coins + selectedPkg.bonus} Coins for {selectedPkg.price}
            </>
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-2">
          Secure payment via Paystack 🔒
        </p>
      </div>
    </div>
  );
};

export default BuyCoins;
