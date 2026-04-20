import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, PhoneOff, Video } from "lucide-react";

interface IncomingCallProps {
  caller: { display_name: string; photo_url: string | null };
  isVideoCall: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function IncomingCall({ caller, isVideoCall, onAccept, onDecline }: IncomingCallProps) {
  const [showPulse, setShowPulse] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setShowPulse(p => !p), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center p-6"
      style={{ background: "linear-gradient(180deg, hsl(285 60% 14%) 0%, hsl(270 40% 8%) 50%, hsl(260 30% 4%) 100%)" }}
    >
      {/* Caller blur backdrop */}
      {caller.photo_url && (
        <div className="absolute inset-0 overflow-hidden">
          <img src={caller.photo_url} alt=""
            className="absolute inset-0 w-full h-full object-cover scale-110 opacity-25"
            style={{ filter: "blur(40px) saturate(1.3)" }} />
        </div>
      )}

      {/* Ambient violet glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 40% at 50% 30%, hsla(320, 85%, 50%, 0.3), transparent 70%)" }} />

      {/* Pulse rings */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatePresence>
          {showPulse && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }} animate={{ scale: 2.4, opacity: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 1.6 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full"
              style={{ background: "hsl(var(--primary) / 0.25)" }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Call type tag */}
      <div className="flex items-center gap-2 text-white/60 mb-8 z-10 px-3 py-1.5 rounded-full bg-white/5 backdrop-blur-xl border border-white/10">
        {isVideoCall ? <Video className="h-4 w-4" strokeWidth={2} /> : <Phone className="h-4 w-4" strokeWidth={2} />}
        <span className="text-[12px] font-semibold uppercase tracking-wider">Incoming {isVideoCall ? "Video" : "Voice"}</span>
      </div>

      {/* Avatar with gradient ring */}
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: [0.9, 1.05, 1] }} transition={{ duration: 0.5 }} className="relative z-10">
        <div className="rounded-full p-[3px]" style={{ background: "var(--gradient-ring)" }}>
          <div className="rounded-full p-[3px] bg-background/30">
            <img src={caller.photo_url || "/placeholder.svg"} alt={caller.display_name}
              className="w-40 h-40 rounded-full object-cover" />
          </div>
        </div>
      </motion.div>

      <h2 className="text-3xl font-bold text-white mt-6 z-10 tracking-tight">{caller.display_name}</h2>
      <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}
        className="text-white/60 mt-2 z-10 text-sm">is calling you…</motion.p>

      <div className="flex items-center gap-10 mt-16 z-10">
        <div className="flex flex-col items-center gap-2">
          <motion.button whileTap={{ scale: 0.9 }} onClick={onDecline}
            className="w-[68px] h-[68px] rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, hsl(0 80% 55%), hsl(340 75% 50%))",
              boxShadow: "0 0 32px hsl(0 80% 55% / 0.55), 0 8px 24px hsl(0 80% 55% / 0.4)" }}>
            <PhoneOff className="h-7 w-7 text-white" strokeWidth={2.4} />
          </motion.button>
          <span className="text-[12px] font-medium text-white/60">Decline</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <motion.button whileTap={{ scale: 0.9 }} animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.4 }} onClick={onAccept}
            className="w-[68px] h-[68px] rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, hsl(155 65% 48%), hsl(170 70% 45%))",
              boxShadow: "0 0 32px hsl(155 65% 48% / 0.55), 0 8px 24px hsl(155 65% 48% / 0.4)" }}>
            {isVideoCall ? <Video className="h-7 w-7 text-white" strokeWidth={2.4} />
              : <Phone className="h-7 w-7 text-white" strokeWidth={2.4} />}
          </motion.button>
          <span className="text-[12px] font-medium text-white/60">Accept</span>
        </div>
      </div>

      <p className="text-[11px] text-white/35 mt-12 z-10">Swipe up to answer with message</p>
    </motion.div>
  );
}
