import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  X, 
  Users, 
  Gift, 
  Coins,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  RotateCcw
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GiftAnimation } from "./GiftAnimation";
import { useLiveStream } from "@/hooks/useLiveStream";
import { useAuth } from "@/hooks/useAuth";

interface HostStreamViewProps {
  streamId: string;
  onEnd: () => void;
}

export const HostStreamView = ({ streamId, onEnd }: HostStreamViewProps) => {
  const { user } = useAuth();
  const {
    stream,
    viewerCount,
    latestGift,
    endStream,
    clearLatestGift,
  } = useLiveStream(streamId);

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [totalGifts, setTotalGifts] = useState(0);

  useEffect(() => {
    if (stream?.total_gifts_received) {
      setTotalGifts(stream.total_gifts_received);
    }
  }, [stream?.total_gifts_received]);

  const handleEndStream = async () => {
    await endStream();
    onEnd();
  };

  // Gift animation data
  const giftForAnimation = latestGift ? {
    id: latestGift.id,
    type: latestGift.gift_type,
    senderName: latestGift.senderName || "Someone",
    value: latestGift.credit_value,
  } : null;

  if (!stream) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-black"
    >
      {/* Camera view placeholder */}
      <div className="absolute inset-0">
        {isCameraOn ? (
          <div className="w-full h-full bg-gradient-to-b from-black/20 to-black/60 flex items-center justify-center">
            <div className="text-white/30 text-center">
              <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Camera active</p>
            </div>
          </div>
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <CameraOff className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="live-badge text-[10px] px-2 py-0.5">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse inline-block mr-1" />
              LIVE
            </span>
            <span className="text-white/80 text-sm flex items-center gap-1">
              <Users className="w-4 h-4" />
              {viewerCount}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
            <Coins className="w-4 h-4 text-gold" />
            <span className="text-white font-semibold">{totalGifts}</span>
          </div>
        </div>

        <button
          onClick={handleEndStream}
          className="bg-destructive text-white px-4 py-2 rounded-full text-sm font-semibold"
        >
          End Live
        </button>
      </div>

      {/* Stream title */}
      <div className="absolute top-20 left-4 right-4 z-10">
        <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-4">
          <p className="text-white font-semibold">{stream.title}</p>
        </div>
      </div>

      {/* Comments would go here */}
      <div className="absolute bottom-32 left-4 right-20 max-h-48 overflow-hidden">
        {/* Comment list placeholder */}
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 p-4 safe-area-bottom">
        <div className="flex items-center justify-center gap-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMicOn(!isMicOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isMicOn ? "bg-white/20" : "bg-destructive"
            }`}
          >
            {isMicOn ? (
              <Mic className="w-6 h-6 text-white" />
            ) : (
              <MicOff className="w-6 h-6 text-white" />
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsCameraOn(!isCameraOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isCameraOn ? "bg-white/20" : "bg-destructive"
            }`}
          >
            {isCameraOn ? (
              <Camera className="w-6 h-6 text-white" />
            ) : (
              <CameraOff className="w-6 h-6 text-white" />
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center"
          >
            <RotateCcw className="w-6 h-6 text-white" />
          </motion.button>
        </div>
      </div>

      {/* Gift Animation */}
      <GiftAnimation gift={giftForAnimation} onComplete={clearLatestGift} />
    </motion.div>
  );
};
