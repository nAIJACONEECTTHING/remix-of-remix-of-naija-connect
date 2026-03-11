import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RoseGiftIcon, HeartGiftIcon, DiamondGiftIcon, CrownGiftIcon,
  RocketGiftIcon, KissGiftIcon, RingGiftIcon, ChampagneGiftIcon,
  GiftBoxIcon, StarIcon, FlameIcon,
} from "@/components/icons/StreamIcons";

interface GiftAnimationProps {
  gift: {
    id: string;
    type: string;
    senderName: string;
    value: number;
  } | null;
  onComplete?: () => void;
}

const GIFT_ICONS: Record<string, { Icon: React.ComponentType<any>; label: string; color: string }> = {
  rose: { Icon: RoseGiftIcon, label: "Rose", color: "text-secondary" },
  heart: { Icon: HeartGiftIcon, label: "Heart", color: "text-secondary" },
  diamond: { Icon: DiamondGiftIcon, label: "Diamond", color: "text-primary" },
  crown: { Icon: CrownGiftIcon, label: "Crown", color: "text-amber-400" },
  fire: { Icon: FlameIcon, label: "Fire", color: "text-secondary" },
  star: { Icon: StarIcon, label: "Star", color: "text-amber-400" },
  kiss: { Icon: KissGiftIcon, label: "Kiss", color: "text-secondary" },
  teddy: { Icon: GiftBoxIcon, label: "Teddy Bear", color: "text-primary" },
  cake: { Icon: GiftBoxIcon, label: "Cake", color: "text-secondary" },
  ring: { Icon: RingGiftIcon, label: "Ring", color: "text-primary" },
  champagne: { Icon: ChampagneGiftIcon, label: "Champagne", color: "text-amber-400" },
  rocket: { Icon: RocketGiftIcon, label: "Rocket", color: "text-primary" },
};

export const GiftAnimation = ({ gift, onComplete }: GiftAnimationProps) => {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; delay: number }>>([]);

  useEffect(() => {
    if (gift) {
      const newParticles = Array.from({ length: 12 }, (_, i) => ({
        id: i,
        x: Math.random() * 200 - 100,
        delay: Math.random() * 0.3,
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [gift, onComplete]);

  const giftData = gift ? GIFT_ICONS[gift.type] || GIFT_ICONS.heart : null;

  return (
    <AnimatePresence>
      {gift && giftData && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {/* Main gift animation */}
          <motion.div
            initial={{ y: "100%", scale: 0, opacity: 0 }}
            animate={{
              y: ["100%", "40%", "35%", "40%"],
              scale: [0, 1.2, 1, 1.1],
              opacity: [0, 1, 1, 0]
            }}
            transition={{
              duration: 2.5,
              times: [0, 0.2, 0.8, 1],
              ease: "easeOut"
            }}
            className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center"
          >
            <giftData.Icon size={72} className={`${giftData.color} drop-shadow-2xl`} />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4 px-6 py-3 rounded-2xl bg-black/70 backdrop-blur-sm"
            >
              <p className="text-white font-semibold text-lg">{gift.senderName}</p>
              <p className="text-white/80 text-sm text-center">
                sent a {giftData.label}!
              </p>
            </motion.div>
          </motion.div>

          {/* Floating particles */}
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                y: "100vh",
                x: `calc(50% + ${particle.x}px)`,
                opacity: 0,
                scale: 0.5
              }}
              animate={{
                y: "-10vh",
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1, 0.8]
              }}
              transition={{
                duration: 2.5,
                delay: particle.delay,
                ease: "easeOut"
              }}
              className="fixed"
            >
              <giftData.Icon size={28} className={giftData.color} />
            </motion.div>
          ))}

          {/* Glow effect */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.6, 0], scale: [0, 2, 3] }}
            transition={{ duration: 1.5 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full"
            style={{
              background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)"
            }}
          />
        </div>
      )}
    </AnimatePresence>
  );
};

export const AVAILABLE_GIFTS = Object.entries(GIFT_ICONS).map(([type, data]) => ({
  type,
  label: data.label,
  price: type === "diamond" ? 100 : type === "ring" ? 50 : type === "crown" ? 30 : type === "champagne" ? 25 : type === "teddy" ? 20 : type === "rocket" ? 15 : type === "rose" ? 10 : 5,
}));
