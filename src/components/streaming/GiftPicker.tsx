import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AVAILABLE_GIFTS } from "./GiftAnimation";
import { useNavigate } from "react-router-dom";
import {
  GiftBoxIcon, RoseGiftIcon, HeartGiftIcon, DiamondGiftIcon,
  CrownGiftIcon, RocketGiftIcon, KissGiftIcon, RingGiftIcon,
  ChampagneGiftIcon, StarIcon, FlameIcon, CoinIcon,
} from "@/components/icons/StreamIcons";

interface GiftPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSendGift: (giftType: string, creditValue: number) => void;
  userCredits: number;
}

const GIFT_ICON_MAP: Record<string, any> = {
  rose: RoseGiftIcon,
  heart: HeartGiftIcon,
  diamond: DiamondGiftIcon,
  crown: CrownGiftIcon,
  fire: FlameIcon,
  star: StarIcon,
  kiss: KissGiftIcon,
  teddy: GiftBoxIcon,
  cake: GiftBoxIcon,
  ring: RingGiftIcon,
  champagne: ChampagneGiftIcon,
  rocket: RocketGiftIcon,
};

const GIFT_CATEGORIES = [
  { id: "all", label: "Popular" },
  { id: "romantic", label: "Romantic" },
  { id: "luxury", label: "Luxury" },
];

const ROMANTIC_TYPES = ["rose", "heart", "kiss", "ring"];
const LUXURY_TYPES = ["diamond", "crown", "champagne", "rocket"];

export const GiftPicker = ({ isOpen, onClose, onSendGift, userCredits }: GiftPickerProps) => {
  const [selectedGift, setSelectedGift] = useState<string | null>(null);
  const [category, setCategory] = useState("all");
  const navigate = useNavigate();

  const filteredGifts = category === "all" ? AVAILABLE_GIFTS
    : category === "romantic" ? AVAILABLE_GIFTS.filter(g => ROMANTIC_TYPES.includes(g.type))
    : AVAILABLE_GIFTS.filter(g => LUXURY_TYPES.includes(g.type));

  const handleSend = () => {
    if (!selectedGift) return;
    const gift = AVAILABLE_GIFTS.find(g => g.type === selectedGift);
    if (gift && userCredits >= gift.price) {
      onSendGift(gift.type, gift.price);
      setSelectedGift(null);
      onClose();
    }
  };

  const selectedGiftData = AVAILABLE_GIFTS.find(g => g.type === selectedGift);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />

          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[2rem] p-5 border-t border-border/20 bg-card/95 backdrop-blur-xl"
            style={{ maxHeight: "75vh" }}>

            {/* Handle */}
            <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-4" />

            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
                  <GiftBoxIcon size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Send a Gift</h3>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CoinIcon size={12} className="text-amber-400" />
                    <span className="font-semibold text-amber-400">{userCredits}</span>
                    <span>coins</span>
                    <span className="text-muted-foreground/50">· ${(userCredits * 1.5).toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="w-9 h-9 rounded-full bg-muted/50 flex items-center justify-center border border-border/20">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Category tabs */}
            <div className="flex gap-2 mb-4">
              {GIFT_CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${category === cat.id
                    ? "bg-primary/15 text-primary border-primary/20"
                    : "bg-transparent text-muted-foreground border-border/10 hover:text-foreground"}`}>
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Gift grid */}
            <div className="grid grid-cols-4 gap-2.5 mb-5 max-h-52 overflow-y-auto scrollbar-hide">
              {filteredGifts.map((gift) => {
                const canAfford = userCredits >= gift.price;
                const isSelected = selectedGift === gift.type;
                const GiftSvg = GIFT_ICON_MAP[gift.type] || GiftBoxIcon;
                return (
                  <motion.button key={gift.type} whileTap={{ scale: 0.92 }}
                    onClick={() => canAfford && setSelectedGift(gift.type)}
                    disabled={!canAfford}
                    className={`relative flex flex-col items-center gap-1 p-3 rounded-2xl transition-all border ${isSelected
                      ? "bg-primary/20 border-primary/50 shadow-lg"
                      : canAfford
                        ? "bg-muted/20 border-border/10 hover:bg-muted/40"
                        : "bg-muted/5 border-border/5 opacity-40"}`}>
                    <GiftSvg size={32} />
                    <span className="text-[10px] font-medium text-muted-foreground">{gift.label}</span>
                    <div className="flex items-center gap-0.5 text-[10px]">
                      <span className="text-amber-400 font-bold">{gift.price}</span>
                      <CoinIcon size={8} className="text-amber-400" />
                    </div>
                    {isSelected && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[8px] text-primary-foreground"
                        style={{ background: "var(--gradient-primary)" }}>✓</motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Selected summary */}
            {selectedGiftData && (() => {
              const SelectedSvg = GIFT_ICON_MAP[selectedGiftData.type] || GiftBoxIcon;
              return (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 mb-4 px-4 py-3 rounded-2xl bg-muted/20 border border-border/20">
                  <SelectedSvg size={28} />
                  <div className="flex-1">
                    <p className="text-foreground text-sm font-semibold">{selectedGiftData.label}</p>
                    <p className="text-muted-foreground text-xs">{selectedGiftData.price} coins · ${(selectedGiftData.price * 1.5).toFixed(2)}</p>
                  </div>
                </motion.div>
              );
            })()}

            {/* Send button */}
            <Button onClick={handleSend} disabled={!selectedGift}
              className="w-full h-13 text-base font-bold rounded-2xl text-primary-foreground disabled:opacity-30 border-0"
              style={{ background: selectedGift ? "var(--gradient-primary)" : undefined }}>
              {selectedGift ? `Send ${selectedGiftData?.label} for ${selectedGiftData?.price} coins` : "Select a gift"}
            </Button>

            {/* Need more coins */}
            {userCredits < 10 && (
              <button onClick={() => { onClose(); navigate("/buy-coins"); }}
                className="w-full mt-3 text-center text-xs text-primary/80 hover:text-primary transition-colors">
                Need more coins? Get Coins
              </button>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
