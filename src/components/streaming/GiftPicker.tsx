import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AVAILABLE_GIFTS } from "./GiftAnimation";

interface GiftPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSendGift: (giftType: string, creditValue: number) => void;
  userCredits: number;
}

export const GiftPicker = ({ isOpen, onClose, onSendGift, userCredits }: GiftPickerProps) => {
  const [selectedGift, setSelectedGift] = useState<string | null>(null);

  const handleSend = () => {
    if (!selectedGift) return;
    
    const gift = AVAILABLE_GIFTS.find(g => g.type === selectedGift);
    if (gift && userCredits >= gift.price) {
      onSendGift(gift.type, gift.price);
      setSelectedGift(null);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />
          
          {/* Picker panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl p-6"
            style={{ maxHeight: "70vh" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Send a Gift</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Coins className="w-4 h-4 text-gold" />
                    <span>{userCredits} credits</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gift grid */}
            <div className="grid grid-cols-4 gap-3 mb-6 max-h-60 overflow-y-auto">
              {AVAILABLE_GIFTS.map((gift) => {
                const canAfford = userCredits >= gift.price;
                const isSelected = selectedGift === gift.type;

                return (
                  <motion.button
                    key={gift.type}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => canAfford && setSelectedGift(gift.type)}
                    disabled={!canAfford}
                    className={`
                      relative flex flex-col items-center gap-1 p-3 rounded-2xl transition-all
                      ${isSelected 
                        ? "bg-primary/20 border-2 border-primary" 
                        : "bg-muted border-2 border-transparent"
                      }
                      ${!canAfford ? "opacity-50" : ""}
                    `}
                  >
                    <span className="text-3xl">{gift.emoji}</span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {gift.label}
                    </span>
                    <div className="flex items-center gap-0.5 text-xs">
                      <Coins className="w-3 h-3 text-gold" />
                      <span className="font-semibold">{gift.price}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Send button */}
            <Button
              onClick={handleSend}
              disabled={!selectedGift}
              className="w-full h-14 text-lg font-semibold rounded-2xl"
              style={{ background: "var(--gradient-primary)" }}
            >
              {selectedGift ? (
                <>
                  Send {AVAILABLE_GIFTS.find(g => g.type === selectedGift)?.emoji}{" "}
                  for {AVAILABLE_GIFTS.find(g => g.type === selectedGift)?.price} credits
                </>
              ) : (
                "Select a gift"
              )}
            </Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
