import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Globe, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import heroCoupleImage from "@/assets/hero-couple.jpg";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroCoupleImage}
          alt="Happy couple connecting"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background" />
      </div>

      {/* Floating Elements */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1 }}
        className="absolute top-20 left-8 w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary-glow/10 blur-2xl"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1.2 }}
        className="absolute top-40 right-12 w-32 h-32 rounded-full bg-gradient-to-br from-secondary/20 to-secondary-glow/10 blur-3xl"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center pt-12 pb-4"
        >
          <div className="glass px-5 py-2.5 rounded-full">
            <Logo size="sm" />
          </div>
        </motion.header>

        {/* Hero Content */}
        <div className="flex-1 flex flex-col justify-end px-6 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center mb-8"
          >
            {/* Global Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-primary mb-6"
            >
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Worldwide Connections
              </span>
            </motion.div>

            <h1 className="font-display text-5xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
              Meet<span className="text-gradient-primary">&Fvck</span>
              <br />
              <span className="text-secondary text-3xl">(Get Paid)</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-sm mx-auto leading-relaxed">
              Meet. Connect. Earn.
              <br />
              Join millions of adults worldwide.
            </p>

            {/* Location Tags */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center gap-2 mt-4"
            >
              {["Lagos", "Abuja", "London", "New York", "Dubai"].map((city, i) => (
                <span
                  key={city}
                  className="text-xs text-muted-foreground px-2 py-1 rounded-full bg-muted/50"
                >
                  {city}
                </span>
              ))}
              <span className="text-xs text-primary px-2 py-1 rounded-full bg-primary/10">
                & Beyond
              </span>
            </motion.div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            <Button
              variant="hero"
              size="xl"
              className="w-full"
              onClick={() => navigate("/signup")}
            >
              <Sparkles className="h-5 w-5 mr-2" />
              Get Started
            </Button>

            <Button
              variant="hero-outline"
              size="xl"
              className="w-full"
              onClick={() => navigate("/login")}
            >
              I have an account
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center gap-8 mt-8"
          >
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">10M+</p>
              <p className="text-xs text-muted-foreground">Active Users</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">150+</p>
              <p className="text-xs text-muted-foreground">Countries</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground flex items-center justify-center">
                <Heart className="h-4 w-4 text-primary fill-primary mr-1" />
                50K
              </p>
              <p className="text-xs text-muted-foreground">Daily Matches</p>
            </div>
          </motion.div>

          {/* Terms */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center text-xs text-muted-foreground mt-6"
          >
            By continuing, you agree to our{" "}
            <span className="text-primary underline cursor-pointer">Terms</span>{" "}
            &{" "}
            <span className="text-primary underline cursor-pointer">Privacy Policy</span>
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
