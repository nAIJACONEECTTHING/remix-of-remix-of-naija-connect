import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, Coins, Loader2, X, TrendingUp, Eye, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfileBoost } from "@/hooks/useProfileBoost";
import { useNavigate } from "react-router-dom";

interface BoostButtonProps {
  variant?: "compact" | "full";
  className?: string;
}

export const BoostButton = ({ variant = "compact", className = "" }: BoostButtonProps) => {
  const navigate = useNavigate();
  const {
    isBoostActive,
    boostTimeRemaining,
    canAffordBoost,
    boostCost,
    activateBoost,
    isActivating,
  } = useProfileBoost();
  const [showModal, setShowModal] = useState(false);

  const handleClick = () => {
    if (isBoostActive) return;
    setShowModal(true);
  };

  const handleConfirmBoost = () => {
    if (canAffordBoost) {
      activateBoost();
      setShowModal(false);
    } else {
      navigate("/buy-coins");
      setShowModal(false);
    }
  };

  if (variant === "compact") {
    return (
      <>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleClick}
          disabled={isActivating}
          className={`relative px-4 py-2 rounded-full flex items-center gap-2 transition-all ${
            isBoostActive
              ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
              : "bg-muted hover:bg-muted/80 text-foreground"
          } ${className}`}
        >
          {isActivating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Zap className={`h-4 w-4 ${isBoostActive ? "text-white" : "text-amber-500"}`} />
          )}
          <span className="text-sm font-medium">
            {isBoostActive ? boostTimeRemaining : "Boost"}
          </span>
          
          {isBoostActive && (
            <motion.div
              className="absolute inset-0 rounded-full bg-white/20"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
          )}
        </motion.button>

        <BoostModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmBoost}
          canAfford={canAffordBoost}
          cost={boostCost}
        />
      </>
    );
  }

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        disabled={isActivating || isBoostActive}
        className={`relative w-full overflow-hidden rounded-2xl p-4 transition-all ${
          isBoostActive
            ? "bg-gradient-to-r from-amber-500 to-orange-500"
            : "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30"
        } ${className}`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isBoostActive ? "bg-white/20" : "bg-amber-500"
          }`}>
            {isActivating ? (
              <Loader2 className="h-6 w-6 animate-spin text-white" />
            ) : (
              <Zap className="h-6 w-6 text-white" />
            )}
          </div>
          
          <div className="flex-1 text-left">
            <h3 className={`font-bold text-lg ${isBoostActive ? "text-white" : "text-foreground"}`}>
              {isBoostActive ? "Boost Active!" : "Profile Boost"}
            </h3>
            <p className={`text-sm ${isBoostActive ? "text-white/80" : "text-muted-foreground"}`}>
              {isBoostActive 
                ? `${boostTimeRemaining} remaining • 10x visibility`
                : `Get 10x more views • ${boostCost} coins`
              }
            </p>
          </div>

          {!isBoostActive && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500 text-white text-sm font-medium">
              <Coins className="h-4 w-4" />
              {boostCost}
            </div>
          )}

          {isBoostActive && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/20 text-white text-sm font-medium">
              <Clock className="h-4 w-4" />
              {boostTimeRemaining}
            </div>
          )}
        </div>
        
        {isBoostActive && (
          <motion.div
            className="absolute inset-0 bg-white/10"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            style={{ width: "50%" }}
          />
        )}
      </motion.button>

      <BoostModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirmBoost}
        canAfford={canAffordBoost}
        cost={boostCost}
      />
    </>
  );
};

interface BoostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  canAfford: boolean;
  cost: number;
}

const BoostModal = ({ isOpen, onClose, onConfirm, canAfford, cost }: BoostModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-sm bg-background rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"
              >
                <Zap className="h-10 w-10 text-white" />
              </motion.div>
            </div>

            {/* Content */}
            <h2 className="text-2xl font-bold text-foreground text-center mb-2">
              Boost Your Profile
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Stand out and get up to 10x more views for 1 hour!
            </p>

            {/* Benefits */}
            <div className="space-y-3 mb-6">
              {[
                { icon: TrendingUp, text: "Appear at the top of Discover" },
                { icon: Eye, text: "Get 10x more profile views" },
                { icon: Heart, text: "Get more matches faster" },
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  <benefit.icon className="h-5 w-5 text-amber-500" />
                  <span className="text-sm text-foreground">{benefit.text}</span>
                </div>
              ))}
            </div>

            {/* Price */}
            <div className="flex items-center justify-center gap-2 mb-6 p-3 rounded-xl bg-amber-500/10">
              <Coins className="h-5 w-5 text-amber-500" />
              <span className="font-bold text-lg text-foreground">{cost} coins</span>
              <span className="text-muted-foreground">for 1 hour</span>
            </div>

            {/* Actions */}
            <Button
              size="lg"
              className="w-full h-14 gap-2"
              onClick={onConfirm}
            >
              <Zap className="h-5 w-5" />
              {canAfford ? "Activate Boost" : "Get Coins"}
            </Button>

            {!canAfford && (
              <p className="text-center text-sm text-muted-foreground mt-3">
                You need more coins to activate a boost
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
