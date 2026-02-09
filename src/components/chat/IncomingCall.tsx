import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, PhoneOff, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IncomingCallProps {
  caller: {
    display_name: string;
    photo_url: string | null;
  };
  isVideoCall: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function IncomingCall({ caller, isVideoCall, onAccept, onDecline }: IncomingCallProps) {
  const [showPulse, setShowPulse] = useState(true);

  // Simulate ringtone pulse
  useEffect(() => {
    const interval = setInterval(() => {
      setShowPulse((prev) => !prev);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] bg-gradient-to-b from-background to-background/95 flex flex-col items-center justify-center p-6"
    >
      {/* Background pulse effect */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {showPulse && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: 2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary/20"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Call type indicator */}
      <div className="flex items-center gap-2 text-muted-foreground mb-8 z-10">
        {isVideoCall ? <Video className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
        <span className="text-lg">Incoming {isVideoCall ? "Video" : "Voice"} Call</span>
      </div>

      {/* Caller info */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: [0.9, 1.05, 1] }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <div className="relative">
          <img
            src={caller.photo_url || "/placeholder.svg"}
            alt={caller.display_name}
            className="w-40 h-40 rounded-full object-cover ring-4 ring-primary/30"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full ring-4 ring-primary/20"
          />
        </div>
      </motion.div>

      <h2 className="text-3xl font-bold text-foreground mt-6 z-10">
        {caller.display_name}
      </h2>
      
      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="text-muted-foreground mt-2 z-10"
      >
        is calling you...
      </motion.p>

      {/* Action buttons */}
      <div className="flex items-center gap-8 mt-16 z-10">
        {/* Decline button */}
        <div className="flex flex-col items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onDecline}
            className="w-16 h-16 rounded-full bg-destructive flex items-center justify-center shadow-lg"
          >
            <PhoneOff className="h-7 w-7 text-white" />
          </motion.button>
          <span className="text-sm text-muted-foreground">Decline</span>
        </div>

        {/* Accept button */}
        <div className="flex flex-col items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            onClick={onAccept}
            className="w-16 h-16 rounded-full bg-success flex items-center justify-center shadow-lg glow-success"
          >
            {isVideoCall ? (
              <Video className="h-7 w-7 text-white" />
            ) : (
              <Phone className="h-7 w-7 text-white" />
            )}
          </motion.button>
          <span className="text-sm text-muted-foreground">Accept</span>
        </div>
      </div>

      {/* Swipe hint */}
      <p className="text-sm text-muted-foreground mt-12 z-10">
        Swipe up to answer with message
      </p>
    </motion.div>
  );
}