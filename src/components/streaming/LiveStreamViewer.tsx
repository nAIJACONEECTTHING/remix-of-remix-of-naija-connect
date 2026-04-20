import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2, Menu, Flag, Volume2, VolumeX } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLiveStream } from "@/hooks/useLiveStream";
import { supabase } from "@/integrations/supabase/client";
import { GiftAnimation } from "./GiftAnimation";
import { GiftPicker } from "./GiftPicker";
import { LiveDot, EyeIcon, HeartIcon, GiftBoxIcon, ShareIcon } from "@/components/icons/StreamIcons";

interface LiveStreamViewerProps { streamId: string; onClose: () => void; }
interface StreamComment { id: string; text: string; sender: string; timestamp: number; type?: "comment" | "gift" | "join"; }

const QUICK_REPLIES = ["Hi!", "Lovely voice~", "Good vibes", "You're amazing!", "Keep going!"];

export const LiveStreamViewer = ({ streamId, onClose }: LiveStreamViewerProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { stream, viewerCount, latestGift, userCredits, joinStream, leaveStream, sendGift, clearLatestGift, isLoading: streamLoading } = useLiveStream(streamId);
  const commentsRef = useRef<HTMLDivElement>(null);
  const [comments, setComments] = useState<StreamComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [likeCount, setLikeCount] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number }[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [hostProfile, setHostProfile] = useState<{ display_name: string; photo_url: string | null } | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [streamEnded, setStreamEnded] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [showViewerMenu, setShowViewerMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => { joinStream().then(() => setIsJoined(true)); return () => { leaveStream(); }; }, []);

  useEffect(() => {
    if (!stream?.host_id) return;
    supabase.from("profiles").select("display_name").eq("user_id", stream.host_id).single().then(({ data }) => {
      if (data) supabase.from("user_photos").select("photo_url").eq("user_id", stream.host_id).eq("is_primary", true).single()
        .then(({ data: photo }) => setHostProfile({ display_name: data.display_name, photo_url: photo?.photo_url || null }));
    });
  }, [stream?.host_id]);

  useEffect(() => {
    if (!stream?.started_at) return;
    const t = setInterval(() => setElapsedTime(Math.floor((Date.now() - new Date(stream.started_at!).getTime()) / 1000)), 1000);
    return () => clearInterval(t);
  }, [stream?.started_at]);

  useEffect(() => { if (stream?.status === "ended") setStreamEnded(true); }, [stream?.status]);

  useEffect(() => {
    const channel = supabase.channel(`stream-comments-${streamId}`);
    channel.on("broadcast", { event: "comment" }, ({ payload }) => {
      setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: payload.text, sender: payload.sender, timestamp: Date.now(), type: "comment" }]);
    }).on("broadcast", { event: "like" }, () => {
      setLikeCount(p => p + 1);
      setFloatingHearts(prev => [...prev, { id: Date.now(), x: Math.random() * 40 + 55 }]);
    }).on("broadcast", { event: "join" }, ({ payload }) => {
      setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: "joined", sender: payload.sender, timestamp: Date.now(), type: "join" }]);
    }).subscribe();
    const profileName = user?.email?.split("@")[0] || "Viewer";
    channel.send({ type: "broadcast", event: "join", payload: { sender: profileName } });
    return () => { supabase.removeChannel(channel); };
  }, [streamId, user]);

  useEffect(() => { commentsRef.current?.scrollTo({ top: commentsRef.current.scrollHeight, behavior: "smooth" }); }, [comments]);

  useEffect(() => {
    if (!latestGift) return;
    setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: `sent a ${latestGift.gift_type}!`, sender: latestGift.senderName || "Someone", timestamp: Date.now(), type: "gift" }]);
  }, [latestGift]);

  const handleSendComment = (text?: string) => {
    const msg = text || commentText.trim();
    if (!msg) return;
    supabase.channel(`stream-comments-${streamId}`).send({ type: "broadcast", event: "comment", payload: { text: msg, sender: user?.email?.split("@")[0] || "Viewer" } });
    setCommentText("");
    if (text) setShowQuickReplies(false);
  };

  const handleLike = () => {
    supabase.channel(`stream-comments-${streamId}`).send({ type: "broadcast", event: "like", payload: {} });
    setFloatingHearts(prev => [...prev, { id: Date.now(), x: Math.random() * 40 + 55 }]);
    setLikeCount(p => p + 1);
  };

  const handleClose = async () => { await leaveStream(); onClose(); };

  const handleReportStream = async () => {
    if (!user || !stream?.host_id) return;
    await supabase.from("user_reports").insert({ reporter_id: user.id, reported_user_id: stream.host_id, reason: "inappropriate_stream", description: `Reported during live stream: ${stream.title || streamId}` });
    toast({ title: "Stream reported", description: "Our team will review this stream." });
    setShowViewerMenu(false);
  };

  const handleBlockStreamer = async () => {
    if (!user || !stream?.host_id) return;
    await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: stream.host_id });
    toast({ title: "Streamer blocked" });
    setShowViewerMenu(false);
    handleClose();
  };

  const giftForAnimation = latestGift ? { id: latestGift.id, type: latestGift.gift_type, senderName: latestGift.senderName || "Fan", value: latestGift.credit_value } : null;

  if (!isJoined || streamLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-muted/30 to-secondary/10 backdrop-blur-3xl" />
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full bg-black/40 flex items-center justify-center" style={{ marginTop: "env(safe-area-inset-top)" }}>
          <X className="h-6 w-6 text-white" />
        </button>
        <div className="relative z-10 flex flex-col items-center">
          <Loader2 className="h-10 w-10 animate-spin text-white/60 mb-4" />
          <p className="text-white/70 text-base">Exciting content is loading...</p>
        </div>
      </div>
    );
  }

  if (streamEnded) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="w-24 h-24 rounded-full bg-muted/20 flex items-center justify-center mb-5"><LiveDot size={40} className="text-muted-foreground/30" /></div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Stream Ended</h2>
        <p className="text-base text-muted-foreground mb-8">Thanks for watching!</p>
        <div className="grid grid-cols-2 gap-4 w-full max-w-xs mb-8">
          <div className="p-4 rounded-2xl bg-card text-center"><p className="text-2xl font-bold text-foreground">{Math.floor(elapsedTime / 60)}m</p><p className="text-xs text-muted-foreground">Watch time</p></div>
          <div className="p-4 rounded-2xl bg-card text-center"><p className="text-2xl font-bold text-foreground">{likeCount}</p><p className="text-xs text-muted-foreground">Likes sent</p></div>
        </div>
        <button onClick={handleClose} className="px-10 py-4 rounded-full font-bold text-base text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>Back to Live</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-muted/60 to-secondary/20" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />

      {/* Floating hearts - BIGGER */}
      <AnimatePresence>
        {floatingHearts.slice(-10).map(h => (
          <motion.div key={h.id} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -300 }} exit={{ opacity: 0 }} transition={{ duration: 2.5 }}
            className="absolute bottom-36 text-secondary" style={{ left: `${h.x}%` }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" /></svg>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Top bar - Host info - BIGGER */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10" style={{ paddingTop: "calc(env(safe-area-inset-top) + 10px)" }}>
        <div className="flex items-center justify-between">
          {/* Host pill - BIGGER avatar & text */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-xl border border-white/10">
            <div className="w-10 h-10 rounded-full p-[2px]" style={{ background: "var(--gradient-ring)" }}>
              <div className="w-full h-full rounded-full overflow-hidden bg-background">
                {hostProfile?.photo_url ? <img src={hostProfile.photo_url} className="w-full h-full object-cover" alt="" /> :
                  <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold">{hostProfile?.display_name?.[0] || "?"}</div>}
              </div>
            </div>
            <div className="mr-2">
              <p className="text-white text-[13px] font-bold leading-tight truncate max-w-[100px]">{hostProfile?.display_name || "Host"}</p>
              <div className="flex items-center gap-1">
                <HeartIcon size={10} className="text-primary" />
                <span className="text-white/60 text-[10px]">{likeCount}</span>
              </div>
            </div>
            <button onClick={() => setIsFollowing(!isFollowing)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${isFollowing ? "bg-white/10 text-white/60" : "text-white"}`}
              style={!isFollowing ? { background: "var(--gradient-primary)", boxShadow: "0 4px 12px hsl(var(--primary) / 0.4)" } : undefined}>
              {isFollowing ? "Following" : "Follow"}
            </button>
          </div>

          {/* Right side - BIGGER */}
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-muted/60 to-muted border-2 border-black/30 flex items-center justify-center">
                  <span className="text-[9px] text-white/60 font-bold">{String.fromCharCode(65 + i)}</span>
                </div>
              ))}
            </div>
            <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm text-white text-xs font-bold">{viewerCount}</span>
            <button onClick={handleClose} className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* LIVE badge - BIGGER */}
        <div className="flex items-center gap-2 mt-2.5 ml-1">
          <span className="px-2 py-0.5 rounded bg-destructive text-white text-[10px] font-bold flex items-center gap-1">
            <LiveDot size={8} className="text-white" />LIVE
          </span>
          <span className="text-white/40 text-[10px]">ID: {streamId.slice(0, 6)}</span>
          <span className="text-white/40 text-[10px]">{viewerCount} watching</span>
        </div>
      </div>

      <GiftAnimation gift={giftForAnimation} onComplete={clearLatestGift} />

      {/* Comments - BIGGER text & padding */}
      <div ref={commentsRef} className="absolute bottom-40 left-0 right-20 max-h-64 overflow-y-auto px-4 space-y-1.5 scrollbar-hide z-10">
        {comments.map(c => (
          <motion.div key={c.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
            <div className={`inline-block px-3 py-1.5 rounded-2xl text-[13px] max-w-[90%] ${
              c.type === "gift" ? "bg-amber-500/25" : c.type === "join" ? "bg-primary/15" : "bg-black/35 backdrop-blur-sm"
            }`}>
              <span className={`font-bold mr-1.5 ${c.type === "join" ? "text-primary" : c.type === "gift" ? "text-amber-300" : "text-white/90"}`}>{c.sender}</span>
              <span className={`${c.type === "join" ? "text-primary/60" : c.type === "gift" ? "text-amber-200/70" : "text-white/60"}`}>{c.text}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick reply chips */}
      {showQuickReplies && (
        <div className="absolute bottom-[100px] left-0 right-0 px-4 z-10">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {QUICK_REPLIES.map(reply => (
              <button key={reply} onClick={() => handleSendComment(reply)}
                className="flex-shrink-0 px-4 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 text-white text-xs font-medium whitespace-nowrap">
                {reply}
              </button>
            ))}
            <button onClick={() => setShowQuickReplies(false)} className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center">
              <X className="h-4 w-4 text-white/60" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom action bar - BIGGER buttons */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10 flex items-center gap-2.5" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 10px)" }}>
        <div className="flex-1 relative">
          <input value={commentText} onChange={e => setCommentText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSendComment()}
            placeholder="Say something..."
            className="w-full px-5 py-3 rounded-full bg-white/8 backdrop-blur-2xl border border-white/10 text-white text-sm placeholder:text-white/40 outline-none focus:border-primary/50" />
          {commentText && (
            <button onClick={() => handleSendComment()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: "var(--gradient-primary)", boxShadow: "0 4px 12px hsl(var(--primary) / 0.5)" }}>
              <Send className="h-4 w-4 text-white" />
            </button>
          )}
        </div>

        {/* Menu */}
        <button onClick={() => setShowViewerMenu(!showViewerMenu)}
          className="w-12 h-12 rounded-full bg-white/8 backdrop-blur-xl border border-white/10 flex items-center justify-center">
          <Menu className="h-5 w-5 text-white/80" />
        </button>
        {/* Heart - magenta gradient with glow */}
        <button onClick={handleLike}
          className="w-12 h-12 rounded-full flex items-center justify-center active:scale-90 transition-transform"
          style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 20px hsl(var(--primary) / 0.45)" }}>
          <HeartIcon size={22} className="text-white" />
        </button>
        {/* Gift - coral→gold gradient */}
        <button onClick={() => setShowGiftPicker(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, hsl(45 95% 55%), hsl(15 90% 60%))", boxShadow: "0 6px 20px hsl(15 90% 60% / 0.45)" }}>
          <GiftBoxIcon size={22} className="text-white" />
        </button>
        {/* Share */}
        <button onClick={() => navigator.share?.({ title: "Watch this live!", url: window.location.href }).catch(() => {})}
          className="w-12 h-12 rounded-full bg-white/8 backdrop-blur-xl border border-white/10 flex items-center justify-center">
          <ShareIcon size={22} className="text-white/80" />
        </button>
      </div>

      {/* Viewer Tools Menu */}
      <AnimatePresence>
        {showViewerMenu && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-40" onClick={() => setShowViewerMenu(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl p-6 border-t border-border/20">
              <div className="w-12 h-1.5 rounded-full bg-muted mx-auto mb-5" />
              <h3 className="text-base font-bold text-foreground mb-5">Stream Options</h3>
              <div className="space-y-1.5">
                <button onClick={() => { setIsMuted(!isMuted); setShowViewerMenu(false); }}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-muted/30 transition-colors">
                  {isMuted ? <VolumeX className="h-6 w-6 text-muted-foreground" /> : <Volume2 className="h-6 w-6 text-muted-foreground" />}
                  <span className="text-base text-foreground">{isMuted ? "Unmute Stream" : "Mute Stream"}</span>
                </button>
                <button onClick={() => { navigator.share?.({ title: "Watch this live!", url: window.location.href }).catch(() => {}); setShowViewerMenu(false); }}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-muted/30 transition-colors">
                  <ShareIcon size={24} className="text-muted-foreground" />
                  <span className="text-base text-foreground">Share Stream</span>
                </button>
                <button onClick={handleReportStream}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-muted/30 transition-colors">
                  <Flag className="h-6 w-6 text-amber-400" />
                  <span className="text-base text-foreground">Report Stream</span>
                </button>
                <button onClick={handleBlockStreamer}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-destructive/10 transition-colors">
                  <X className="h-6 w-6 text-destructive" />
                  <span className="text-base text-destructive">Block Streamer</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <GiftPicker isOpen={showGiftPicker} onClose={() => setShowGiftPicker(false)} onSendGift={async (g, v) => await sendGift(g, v)} userCredits={userCredits} />
    </div>
  );
};
