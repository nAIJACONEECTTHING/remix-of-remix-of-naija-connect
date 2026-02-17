import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  X, Users, Gift, Heart, MessageCircle, Share2,
  Volume2, VolumeX, Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GiftAnimation } from "./GiftAnimation";
import { GiftPicker } from "./GiftPicker";
import { useLiveStream } from "@/hooks/useLiveStream";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

interface LiveStreamViewerProps {
  streamId: string;
  onClose: () => void;
}

interface StreamComment {
  id: string;
  text: string;
  sender: string;
  timestamp: number;
}

export const LiveStreamViewer = ({ streamId, onClose }: LiveStreamViewerProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: myProfile } = useProfile();
  const {
    stream, viewerCount, latestGift, userCredits,
    joinStream, leaveStream, sendGift, clearLatestGift,
  } = useLiveStream(streamId);

  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hostProfile, setHostProfile] = useState<{ display_name: string; photo_url?: string } | null>(null);
  const [comments, setComments] = useState<StreamComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch host profile
  useEffect(() => {
    if (!stream?.host_id) return;
    const fetchHost = async () => {
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("user_id", stream.host_id).single();
      const { data: photo } = await supabase.from("user_photos").select("photo_url").eq("user_id", stream.host_id).eq("is_primary", true).single();
      if (profile) setHostProfile({ display_name: profile.display_name, photo_url: photo?.photo_url });
    };
    fetchHost();
  }, [stream?.host_id]);

  // Join stream + realtime comments channel
  useEffect(() => {
    joinStream();

    const channel = supabase.channel(`stream-comments-${streamId}`)
      .on("broadcast", { event: "comment" }, (payload) => {
        const comment = payload.payload as StreamComment;
        setComments(prev => [...prev.slice(-50), comment]);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      leaveStream();
      supabase.removeChannel(channel);
    };
  }, [streamId, joinStream, leaveStream]);

  // Auto-scroll comments
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comments]);

  const handleSendComment = () => {
    if (!commentText.trim() || !channelRef.current) return;
    
    const comment: StreamComment = {
      id: crypto.randomUUID(),
      text: commentText.trim(),
      sender: myProfile?.display_name || "Anonymous",
      timestamp: Date.now(),
    };

    channelRef.current.send({
      type: "broadcast",
      event: "comment",
      payload: comment,
    });

    setComments(prev => [...prev.slice(-50), comment]);
    setCommentText("");
  };

  const giftForAnimation = latestGift ? {
    id: latestGift.id,
    type: latestGift.gift_type,
    senderName: latestGift.senderName || "Someone",
    value: latestGift.credit_value,
  } : null;

  const handleClose = () => { leaveStream(); onClose(); };

  if (!stream) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading stream...</div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black">
      {/* Video placeholder */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80">
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-white/50 text-center">
            <div className="w-24 h-24 rounded-full bg-muted/20 mx-auto mb-4 flex items-center justify-center overflow-hidden">
              {hostProfile?.photo_url ? (
                <img src={hostProfile.photo_url} alt={hostProfile.display_name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-4xl">{hostProfile?.display_name?.[0] || "?"}</span>
              )}
            </div>
            <p className="text-lg font-medium">{hostProfile?.display_name}'s Live</p>
          </div>
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="avatar-ring-live">
            <Avatar className="w-10 h-10">
              <AvatarImage src={hostProfile?.photo_url} />
              <AvatarFallback>{hostProfile?.display_name?.[0]}</AvatarFallback>
            </Avatar>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{hostProfile?.display_name}</p>
            <div className="flex items-center gap-2">
              <span className="live-badge text-[10px] px-2 py-0.5">LIVE</span>
              <span className="text-white/70 text-xs flex items-center gap-1"><Users className="w-3 h-3" />{viewerCount}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMuted(!isMuted)} className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white">
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button onClick={handleClose} className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Comments overlay */}
      <div className="absolute bottom-32 left-4 right-20 max-h-48 overflow-y-auto scrollbar-hide">
        <div className="space-y-2">
          {comments.map((comment) => (
            <motion.div key={comment.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              className="bg-black/40 backdrop-blur-sm rounded-full px-4 py-2 inline-block max-w-full">
              <span className="text-white/80 text-sm">
                <span className="font-semibold text-white">{comment.sender}: </span>
                {comment.text}
              </span>
            </motion.div>
          ))}
          <div ref={commentsEndRef} />
        </div>
      </div>

      {/* Bottom actions */}
      <div className="absolute bottom-0 left-0 right-0 p-4 safe-area-bottom">
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-full px-4 py-3 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-white/50 shrink-0" />
            <input
              type="text"
              placeholder="Say something..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
              className="bg-transparent text-white placeholder:text-white/50 outline-none flex-1 text-sm"
            />
            {commentText.trim() && (
              <button onClick={handleSendComment} className="text-primary">
                <Send className="w-5 h-5" />
              </button>
            )}
          </div>

          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowGiftPicker(true)}
            className="w-12 h-12 rounded-full flex items-center justify-center text-white" style={{ background: "var(--gradient-gold)" }}>
            <Gift className="w-6 h-6" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white">
            <Heart className="w-6 h-6" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white">
            <Share2 className="w-6 h-6" />
          </motion.button>
        </div>
      </div>

      <GiftAnimation gift={giftForAnimation} onComplete={clearLatestGift} />
      <GiftPicker isOpen={showGiftPicker} onClose={() => setShowGiftPicker(false)} onSendGift={sendGift} userCredits={userCredits} />
    </motion.div>
  );
};
