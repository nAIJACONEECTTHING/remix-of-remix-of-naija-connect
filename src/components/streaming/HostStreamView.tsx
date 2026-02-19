import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { 
  X, Users, Gift, Coins, Camera, CameraOff, Mic, MicOff, 
  RotateCcw, DollarSign, Heart, MessageCircle
} from "lucide-react";
import { GiftAnimation } from "./GiftAnimation";
import { useLiveStream } from "@/hooks/useLiveStream";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface HostStreamViewProps {
  streamId: string;
  onEnd: () => void;
}

interface StreamComment {
  id: string;
  text: string;
  sender: string;
  timestamp: number;
}

const CONVERSION_RATE = 0.01;

export const HostStreamView = ({ streamId, onEnd }: HostStreamViewProps) => {
  const { user } = useAuth();
  const { stream, viewerCount, latestGift, endStream, clearLatestGift } = useLiveStream(streamId);

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [totalGifts, setTotalGifts] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [comments, setComments] = useState<StreamComment[]>([]);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Request camera & microphone permissions
  useEffect(() => {
    const requestMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.warn("Camera/mic permission denied:", err);
      }
    };
    requestMedia();
    return () => {
      mediaStreamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  useEffect(() => {
    if (stream?.total_gifts_received) setTotalGifts(stream.total_gifts_received);
  }, [stream?.total_gifts_received]);

  // Subscribe to comments
  useEffect(() => {
    const channel = supabase.channel(`stream-comments-${streamId}`)
      .on("broadcast", { event: "comment" }, (payload) => {
        setComments(prev => [...prev.slice(-50), payload.payload as StreamComment]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [streamId]);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comments]);

  const handleEndStream = () => setShowStats(true);
  const confirmEndStream = async () => { await endStream(); onEnd(); };
  const usdEarnings = (totalGifts * CONVERSION_RATE * 0.7).toFixed(2);

  const giftForAnimation = latestGift ? {
    id: latestGift.id, type: latestGift.gift_type,
    senderName: latestGift.senderName || "Someone", value: latestGift.credit_value,
  } : null;

  if (!stream) {
    return <div className="fixed inset-0 z-50 bg-background flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-black">
      {/* Camera view */}
      <div className="absolute inset-0">
        {isCameraOn ? (
          <div className="w-full h-full bg-gradient-to-b from-black/20 to-black/60 flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
          </div>
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center"><CameraOff className="w-16 h-16 text-muted-foreground" /></div>
        )}
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 safe-area-top">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white flex items-center gap-1" style={{ background: "var(--gradient-live)" }}>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />LIVE
            </span>
            <span className="text-white/80 text-sm flex items-center gap-1"><Users className="w-4 h-4" />{viewerCount}</span>
          </div>
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
            <Coins className="w-4 h-4 text-yellow-500" />
            <span className="text-white font-semibold">{totalGifts}</span>
            <span className="text-white/60 text-xs">≈ ${usdEarnings}</span>
          </div>
        </div>
        <button onClick={handleEndStream} className="px-4 py-2 rounded-full text-sm font-semibold text-white" style={{ background: "hsl(var(--destructive))" }}>
          End Live
        </button>
      </div>

      {/* Stream title */}
      <div className="absolute top-20 left-4 right-4 z-10 safe-area-top">
        <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-4">
          <p className="text-white font-semibold">{stream.title}</p>
          <div className="flex items-center gap-1 text-white/60 text-sm mt-1"><Heart className="w-4 h-4" /><span>Earning live</span></div>
        </div>
      </div>

      {/* Comments */}
      <div className="absolute bottom-32 left-4 right-20 max-h-48 overflow-y-auto scrollbar-hide">
        <div className="space-y-2">
          {comments.map((comment) => (
            <motion.div key={comment.id} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}
              className="bg-black/60 backdrop-blur-sm rounded-full px-4 py-2 inline-flex items-center gap-2 max-w-full">
              <MessageCircle className="w-3 h-3 text-white/50 shrink-0" />
              <span className="text-white text-sm truncate"><span className="font-bold">{comment.sender}</span>: {comment.text}</span>
            </motion.div>
          ))}
          {latestGift && (
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}
              className="bg-black/60 backdrop-blur-sm rounded-full px-4 py-2 inline-flex items-center gap-2">
              <Gift className="w-4 h-4 text-pink-500" />
              <span className="text-white text-sm"><span className="font-bold">{latestGift.senderName}</span> sent a <span className="text-pink-400">{latestGift.gift_type}</span>!</span>
            </motion.div>
          )}
          <div ref={commentsEndRef} />
        </div>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 p-4 safe-area-bottom">
        <div className="flex items-center justify-center gap-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setIsMicOn(!isMicOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center ${isMicOn ? "bg-white/20" : "bg-destructive"}`}>
            {isMicOn ? <Mic className="w-6 h-6 text-white" /> : <MicOff className="w-6 h-6 text-white" />}
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setIsCameraOn(!isCameraOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center ${isCameraOn ? "bg-white/20" : "bg-destructive"}`}>
            {isCameraOn ? <Camera className="w-6 h-6 text-white" /> : <CameraOff className="w-6 h-6 text-white" />}
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
            <RotateCcw className="w-6 h-6 text-white" />
          </motion.button>
        </div>
      </div>

      <GiftAnimation gift={giftForAnimation} onComplete={clearLatestGift} />

      {/* End Stream Stats */}
      {showStats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-card rounded-3xl p-6 w-full max-w-sm">
            <h3 className="text-xl font-bold text-foreground text-center mb-6">Stream Summary</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-muted rounded-2xl p-4 text-center">
                <Users className="w-6 h-6 text-primary mx-auto mb-2" /><p className="text-2xl font-bold text-foreground">{viewerCount}</p><p className="text-xs text-muted-foreground">Peak Viewers</p>
              </div>
              <div className="bg-muted rounded-2xl p-4 text-center">
                <Gift className="w-6 h-6 text-pink-500 mx-auto mb-2" /><p className="text-2xl font-bold text-foreground">{totalGifts}</p><p className="text-xs text-muted-foreground">Coins Received</p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><DollarSign className="w-5 h-5 text-success" /><span className="font-medium text-foreground">Your Earnings</span></div>
                <span className="text-2xl font-bold text-success">${usdEarnings}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">70% of {totalGifts} coins</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowStats(false)} className="flex-1 py-3 rounded-xl border border-border text-foreground font-medium">Continue Streaming</button>
              <button onClick={confirmEndStream} className="flex-1 py-3 rounded-xl text-white font-medium" style={{ background: "var(--gradient-live)" }}>End Stream</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};
