import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone, PhoneOff, Video, VideoOff, Mic, MicOff,
  Volume2, VolumeX, RotateCcw, Minimize2,
} from "lucide-react";

interface CallInterfaceProps {
  isOpen: boolean;
  callType: "voice" | "video";
  otherUser: { display_name: string; photo_url: string | null };
  onEnd: () => void;
  onMinimize?: () => void;
}

export function CallInterface({ isOpen, callType, otherUser, onEnd, onMinimize }: CallInterfaceProps) {
  const [callStatus, setCallStatus] = useState<"ringing" | "connected" | "ended">("ringing");
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  useEffect(() => {
    if (isOpen && callStatus === "ringing") {
      const t = setTimeout(() => setCallStatus("connected"), 3000);
      return () => clearTimeout(t);
    }
  }, [isOpen, callStatus]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (callStatus === "connected") interval = setInterval(() => setDuration(d => d + 1), 1000);
    return () => { if (interval) clearInterval(interval); };
  }, [callStatus]);

  const formatDuration = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
  const handleEnd = () => { setCallStatus("ended"); setTimeout(onEnd, 800); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50"
          style={{ background: "linear-gradient(180deg, hsl(285 60% 14%) 0%, hsl(270 40% 8%) 50%, hsl(260 30% 4%) 100%)" }}
        >
          {/* Ambient blur of caller's photo */}
          {otherUser.photo_url && (
            <div className="absolute inset-0 overflow-hidden">
              <img src={otherUser.photo_url} alt=""
                className="absolute inset-0 w-full h-full object-cover scale-110 opacity-25"
                style={{ filter: "blur(40px) saturate(1.2)" }} />
            </div>
          )}

          {/* Glowing radial */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse 60% 40% at 50% 30%, hsla(320, 85%, 50%, 0.25), transparent 70%)" }} />

          {callType === "video" && callStatus === "connected" && !isVideoOff && (
            <div className="absolute inset-0">
              <img src={otherUser.photo_url || "/placeholder.svg"} alt=""
                className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
            </div>
          )}

          {onMinimize && (
            <button onClick={onMinimize}
              className="absolute top-12 right-4 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 flex items-center justify-center"
              style={{ marginTop: "env(safe-area-inset-top)" }}>
              <Minimize2 className="h-4 w-4 text-white" strokeWidth={2} />
            </button>
          )}

          <div className="relative z-10 h-full flex flex-col items-center justify-between py-20 px-6"
            style={{ paddingTop: "calc(env(safe-area-inset-top) + 60px)", paddingBottom: "calc(env(safe-area-inset-bottom) + 40px)" }}>
            {/* User info */}
            <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center">
              <div className="relative inline-block mb-6">
                <div className="rounded-full p-[3px]" style={{ background: "var(--gradient-ring)" }}>
                  <div className="rounded-full p-[3px] bg-background/30">
                    <img src={otherUser.photo_url || "/placeholder.svg"} alt={otherUser.display_name}
                      className="w-36 h-36 rounded-full object-cover" />
                  </div>
                </div>
                {callStatus === "ringing" && (
                  <>
                    <motion.div animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                      className="absolute inset-0 rounded-full"
                      style={{ background: "hsl(var(--primary) / 0.4)" }} />
                    <motion.div animate={{ scale: [1, 1.7], opacity: [0.4, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
                      className="absolute inset-0 rounded-full"
                      style={{ background: "hsl(var(--secondary) / 0.3)" }} />
                  </>
                )}
              </div>
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">{otherUser.display_name}</h2>
              <div className="text-white/70 text-sm font-medium">
                {callStatus === "ringing" && (
                  <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                    {callType === "video" ? "Video calling…" : "Calling…"}
                  </motion.span>
                )}
                {callStatus === "connected" && (
                  <span className="font-mono tabular-nums tracking-widest" style={{ color: "hsl(var(--primary-glow))" }}>
                    {formatDuration(duration)}
                  </span>
                )}
                {callStatus === "ended" && "Call ended"}
              </div>
            </motion.div>

            {callType === "video" && callStatus === "connected" && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute bottom-44 right-4 w-24 h-32 rounded-2xl overflow-hidden border-2"
                style={{ borderColor: "hsl(var(--primary))", boxShadow: "0 8px 24px hsl(var(--primary) / 0.4)" }}>
                <div className="w-full h-full bg-black/50 flex items-center justify-center">
                  {isVideoOff ? <VideoOff className="h-8 w-8 text-white/60" strokeWidth={2} /> : <span className="text-xs text-white/70">You</span>}
                </div>
              </motion.div>
            )}

            {/* Controls */}
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="flex items-center gap-3.5">
              <CallControlButton active={isMuted} onClick={() => setIsMuted(!isMuted)}
                IconOn={MicOff} IconOff={Mic} variant="toggle" />

              {callType === "video" && (
                <CallControlButton active={isVideoOff} onClick={() => setIsVideoOff(!isVideoOff)}
                  IconOn={VideoOff} IconOff={Video} variant="toggle" />
              )}

              <motion.button whileTap={{ scale: 0.88 }} onClick={handleEnd}
                className="w-[68px] h-[68px] rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, hsl(0 80% 55%), hsl(340 75% 50%))",
                  boxShadow: "0 0 32px hsl(0 80% 55% / 0.55), 0 8px 24px hsl(0 80% 55% / 0.4)" }}>
                <PhoneOff className="h-7 w-7 text-white" strokeWidth={2.4} />
              </motion.button>

              <CallControlButton active={isSpeakerOn} onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                IconOn={Volume2} IconOff={VolumeX} variant="primary" />

              {callType === "video" && (
                <CallControlButton active={false} onClick={() => {}} IconOn={RotateCcw} IconOff={RotateCcw} variant="toggle" />
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CallControlButton({ active, onClick, IconOn, IconOff, variant }: {
  active: boolean; onClick: () => void; IconOn: any; IconOff: any; variant: "toggle" | "primary";
}) {
  const Icon = active ? IconOn : IconOff;
  return (
    <motion.button whileTap={{ scale: 0.88 }} onClick={onClick}
      className="w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-xl border transition-colors"
      style={active && variant === "primary"
        ? { background: "var(--gradient-primary)", borderColor: "transparent", boxShadow: "0 0 24px hsl(var(--primary) / 0.5)" }
        : active
          ? { background: "hsl(var(--destructive) / 0.85)", borderColor: "hsl(var(--destructive))" }
          : { background: "hsla(0,0%,100%,0.08)", borderColor: "hsla(0,0%,100%,0.15)" }}>
      <Icon className="h-5 w-5 text-white" strokeWidth={2} />
    </motion.button>
  );
}

interface IncomingCallProps {
  isOpen: boolean;
  callType: "voice" | "video";
  caller: { display_name: string; photo_url: string | null };
  onAccept: () => void;
  onDecline: () => void;
}

export function IncomingCall({ isOpen, callType, caller, onAccept, onDecline }: IncomingCallProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -100 }}
          transition={{ type: "spring", damping: 24, stiffness: 280 }}
          className="fixed top-3 left-3 right-3 z-50 p-3 rounded-3xl border border-white/10"
          style={{ background: "linear-gradient(135deg, hsla(285,60%,15%,0.92), hsla(265,30%,8%,0.95))",
            backdropFilter: "blur(28px) saturate(180%)", boxShadow: "0 12px 40px hsla(0,0%,0%,0.5), 0 0 28px hsl(var(--primary) / 0.3)",
            marginTop: "env(safe-area-inset-top)" }}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="rounded-full p-[2px]" style={{ background: "var(--gradient-ring)" }}>
                <img src={caller.photo_url || "/placeholder.svg"} alt={caller.display_name}
                  className="w-14 h-14 rounded-full object-cover" />
              </div>
              <motion.div animate={{ scale: [1, 1.4], opacity: [0.6, 0] }} transition={{ duration: 1.4, repeat: Infinity }}
                className="absolute inset-0 rounded-full" style={{ background: "hsl(var(--primary) / 0.5)" }} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[15px] font-bold text-white truncate">{caller.display_name}</h3>
              <p className="text-[12px] text-white/60 truncate">Incoming {callType} call…</p>
            </div>
            <div className="flex gap-2">
              <motion.button whileTap={{ scale: 0.9 }} onClick={onDecline}
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, hsl(0 80% 55%), hsl(340 75% 50%))",
                  boxShadow: "0 4px 16px hsl(0 80% 55% / 0.4)" }}>
                <PhoneOff className="h-5 w-5 text-white" strokeWidth={2.2} />
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }} onClick={onAccept}
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, hsl(155 65% 48%), hsl(170 70% 45%))",
                  boxShadow: "0 4px 16px hsl(155 65% 48% / 0.5)" }}>
                {callType === "video" ? <Video className="h-5 w-5 text-white" strokeWidth={2.2} />
                  : <Phone className="h-5 w-5 text-white" strokeWidth={2.2} />}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
