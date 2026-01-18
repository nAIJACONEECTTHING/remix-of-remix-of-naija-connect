import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  velocity: { x: number; y: number };
  rotationVelocity: number;
}

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: () => void;
  onKeepSwiping: () => void;
  currentUserPhoto: string;
  matchedUserPhoto: string;
  matchedUserName: string;
}

const CONFETTI_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--secondary))", 
  "hsl(var(--tertiary))",
  "hsl(var(--gold))",
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
];

export function MatchModal({
  isOpen,
  onClose,
  onSendMessage,
  onKeepSwiping,
  currentUserPhoto,
  matchedUserPhoto,
  matchedUserName,
}: MatchModalProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  const generateConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = [];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 80; i++) {
      const angle = (Math.PI * 2 * i) / 80 + Math.random() * 0.5;
      const velocity = 8 + Math.random() * 12;
      
      pieces.push({
        id: i,
        x: centerX,
        y: centerY,
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        velocity: {
          x: Math.cos(angle) * velocity,
          y: Math.sin(angle) * velocity - 5,
        },
        rotationVelocity: (Math.random() - 0.5) * 20,
      });
    }
    return pieces;
  }, []);

  useEffect(() => {
    if (isOpen) {
      setConfetti(generateConfetti());
      
      // Clear confetti after animation
      const timeout = setTimeout(() => {
        setConfetti([]);
      }, 4000);
      
      return () => clearTimeout(timeout);
    }
  }, [isOpen, generateConfetti]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center"
          style={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
        >
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-background/80" onClick={onClose} />

          {/* Confetti explosion */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {confetti.map((piece) => (
              <motion.div
                key={piece.id}
                initial={{
                  x: piece.x,
                  y: piece.y,
                  rotate: piece.rotation,
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: piece.x + piece.velocity.x * 40,
                  y: piece.y + piece.velocity.y * 40 + 200,
                  rotate: piece.rotation + piece.rotationVelocity * 40,
                  scale: piece.scale,
                  opacity: 0,
                }}
                transition={{
                  duration: 3,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
                className="absolute w-3 h-3 rounded-sm"
                style={{ backgroundColor: piece.color }}
              />
            ))}
          </div>

          {/* Modal content */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="relative z-10 w-full max-w-sm mx-4 p-8 rounded-3xl bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted transition-colors"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </motion.button>

            {/* Header with sparkles */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center mb-8"
            >
              <div className="flex items-center gap-2 mb-2">
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Sparkles className="h-6 w-6 text-gold" />
                </motion.div>
                <h2 className="font-display text-3xl font-bold bg-gradient-to-r from-primary via-secondary to-tertiary bg-clip-text text-transparent">
                  It's a Match!
                </h2>
                <motion.div
                  animate={{ rotate: [0, -15, 15, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Sparkles className="h-6 w-6 text-gold" />
                </motion.div>
              </div>
            </motion.div>

            {/* Profile photos with heart */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="flex items-center justify-center mb-6"
            >
              {/* Current user photo */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="relative"
              >
                <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-br from-primary via-secondary to-tertiary">
                  <img
                    src={currentUserPhoto || "/placeholder.svg"}
                    alt="You"
                    className="w-full h-full rounded-full object-cover border-2 border-background"
                  />
                </div>
              </motion.div>

              {/* Pulsing heart in the middle */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="relative z-10 -mx-6"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    boxShadow: [
                      "0 0 0 0 rgba(239, 68, 68, 0.4)",
                      "0 0 0 20px rgba(239, 68, 68, 0)",
                      "0 0 0 0 rgba(239, 68, 68, 0)",
                    ],
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 1.5,
                    ease: "easeInOut",
                  }}
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-primary via-secondary to-tertiary flex items-center justify-center shadow-xl"
                >
                  <Heart className="h-8 w-8 text-white fill-current" />
                </motion.div>
              </motion.div>

              {/* Matched user photo */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="relative"
              >
                <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-br from-primary via-secondary to-tertiary">
                  <img
                    src={matchedUserPhoto || "/placeholder.svg"}
                    alt={matchedUserName}
                    className="w-full h-full rounded-full object-cover border-2 border-background"
                  />
                </div>
              </motion.div>
            </motion.div>

            {/* Message */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center text-lg text-muted-foreground mb-8"
            >
              You and <span className="text-foreground font-semibold">{matchedUserName}</span> liked each other
            </motion.p>

            {/* Action buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="space-y-3"
            >
              <Button
                onClick={onSendMessage}
                className="w-full h-14 rounded-full text-lg font-semibold bg-gradient-to-r from-primary via-secondary to-tertiary hover:opacity-90 transition-opacity gap-2"
              >
                <MessageCircle className="h-5 w-5" />
                Send a Message
              </Button>

              <Button
                variant="ghost"
                onClick={onKeepSwiping}
                className="w-full h-12 rounded-full text-muted-foreground hover:text-foreground"
              >
                Keep Swiping
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default MatchModal;
