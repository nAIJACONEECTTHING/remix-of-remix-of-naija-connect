import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X, Menu, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import { useLiveStream } from "@/hooks/useLiveStream";
import { supabase } from "@/integrations/supabase/client";
import { GiftAnimation } from "./GiftAnimation";
import { GiftPicker } from "./GiftPicker";
import {
  LiveDot, EyeIcon, CoinIcon, CameraIcon, MicIcon, ShareIcon, ClockIcon,
  HeartIcon, GiftBoxIcon, StarIcon, DiamondIcon, FlameIcon, ChatBubbleIcon,
  RocketIcon, CrownIcon, GamepadIcon, MusicNoteIcon,
} from "@/components/icons/StreamIcons";

interface HostStreamViewProps { streamId: string; onEnd: () => void; }
interface StreamComment { id: string; text: string; sender: string; timestamp: number; type?: "comment" | "gift" | "join"; }

type ModalType = null | "room-tools" | "guest-connection" | "pk-battle" | "play-center" | "gift-panel" | "beauty-tools" | "viewer-list" | "stream-info";

export const HostStreamView = ({ streamId, onEnd }: HostStreamViewProps) => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { toast } = useToast();
  const { stream, viewerCount, latestGift, userCredits, endStream, sendGift, clearLatestGift } = useLiveStream(streamId);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const commentsRef = useRef<HTMLDivElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const [comments, setComments] = useState<StreamComment[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [peakViewers, setPeakViewers] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMirrored, setIsMirrored] = useState(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [showEndModal, setShowEndModal] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number }[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [showComments, setShowComments] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [showNewcomersOnly, setShowNewcomersOnly] = useState(false);
  const [viewers, setViewers] = useState<any[]>([]);
  const [isHD, setIsHD] = useState(false);
  const [commentText, setCommentText] = useState("");

  // Beauty filters
  const [beautyMode, setBeautyMode] = useState(false);
  const [magicMode, setMagicMode] = useState(false);
  const [fillLight, setFillLight] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [showMixer, setShowMixer] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Camera
  useEffect(() => {
    const startCam = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: true });
        streamRef.current = s;
        if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
      } catch {}
    };
    startCam();
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()); };
  }, []);

  // Compute CSS filter
  const videoFilter = [
    beautyMode ? "brightness(1.05) contrast(1.05) saturate(1.1)" : "",
    fillLight ? "brightness(1.2)" : "",
    !beautyMode && !fillLight ? `brightness(${brightness / 100}) contrast(${contrast / 100}) saturate(${saturation / 100})` : "",
  ].filter(Boolean).join(" ") || undefined;

  // Timer + coins with viewer multiplier
  useEffect(() => {
    if (!stream?.started_at) return;
    const interval = setInterval(() => {
      const secs = Math.floor((Date.now() - new Date(stream.started_at!).getTime()) / 1000);
      setElapsedTime(secs);
      const multiplier = viewerCount > 50 ? 5 : viewerCount > 10 ? 3 : 2;
      setCoinsEarned(Math.floor(secs / 300) * multiplier);
    }, 1000);
    return () => clearInterval(interval);
  }, [stream?.started_at, viewerCount]);

  useEffect(() => { setPeakViewers(prev => Math.max(prev, viewerCount)); }, [viewerCount]);

  // Realtime
  useEffect(() => {
    const channel = supabase.channel(`stream-comments-${streamId}`);
    channel.on("broadcast", { event: "comment" }, ({ payload }) => {
      setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: payload.text, sender: payload.sender, timestamp: Date.now(), type: "comment" }]);
    }).on("broadcast", { event: "like" }, () => {
      setFloatingHearts(prev => [...prev, { id: Date.now(), x: Math.random() * 60 + 20 }]);
    }).on("broadcast", { event: "join" }, ({ payload }) => {
      setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: "joined the stream", sender: payload.sender, timestamp: Date.now(), type: "join" }]);
    }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [streamId]);

  useEffect(() => { commentsRef.current?.scrollTo({ top: commentsRef.current.scrollHeight, behavior: "smooth" }); }, [comments]);

  // Earn coins every 5 min
  useEffect(() => {
    if (!user || elapsedTime === 0 || elapsedTime % 300 !== 0) return;
    const multiplier = viewerCount > 50 ? 5 : viewerCount > 10 ? 3 : 2;
    supabase.rpc("add_credits", { _user_id: user.id, _amount: multiplier, _type: "earned", _description: `Streaming reward (5 min, ${viewerCount} viewers)` });
  }, [Math.floor(elapsedTime / 300)]);

  useEffect(() => {
    if (!latestGift) return;
    setComments(prev => [...prev.slice(-50), { id: crypto.randomUUID(), text: `sent a ${latestGift.gift_type}!`, sender: latestGift.senderName || "Someone", timestamp: Date.now(), type: "gift" }]);
  }, [latestGift]);

  // Functional handlers
  const flipCamera = useCallback(async () => {
    const newMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(newMode);
    streamRef.current?.getTracks().forEach(t => t.stop());
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: newMode }, audio: true });
      streamRef.current = s;
      if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
    } catch {}
  }, [facingMode]);

  const toggleMic = useCallback(() => {
    streamRef.current?.getAudioTracks().forEach(t => { t.enabled = !t.enabled; });
    setIsMicOn(p => !p);
  }, []);

  const toggleCamera = useCallback(() => {
    streamRef.current?.getVideoTracks().forEach(t => { t.enabled = !t.enabled; });
    setIsCameraOn(p => !p);
  }, []);

  const toggleHD = useCallback(async () => {
    const newHD = !isHD;
    setIsHD(newHD);
    streamRef.current?.getTracks().forEach(t => t.stop());
    try {
      const constraints = newHD
        ? { video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true }
        : { video: { facingMode }, audio: true };
      const s = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = s;
      if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
      toast({ title: newHD ? "HD mode enabled" : "Standard mode" });
    } catch {}
  }, [isHD, facingMode, toast]);

  const toggleRecording = useCallback(() => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      toast({ title: "Recording saved" });
    } else if (streamRef.current) {
      chunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current, { mimeType: "video/webm" });
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `stream-${streamId.slice(0, 6)}.webm`; a.click();
      };
      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
      toast({ title: "Recording started" });
    }
  }, [isRecording, streamId, toast]);

  const fetchViewers = useCallback(async () => {
    const { data } = await supabase.from("stream_viewers").select("viewer_id, joined_at").eq("stream_id", streamId).is("left_at", null);
    if (data) {
      const profiles = await Promise.all(data.map(async (v) => {
        const { data: p } = await supabase.from("profiles").select("display_name").eq("user_id", v.viewer_id).single();
        return { ...v, display_name: p?.display_name || "Viewer" };
      }));
      setViewers(profiles);
    }
    setActiveModal("viewer-list");
  }, [streamId]);

  const handleSendComment = () => {
    const msg = commentText.trim();
    if (!msg) return;
    supabase.channel(`stream-comments-${streamId}`).send({ type: "broadcast", event: "comment", payload: { text: msg, sender: profile?.display_name || "Host" } });
    setCommentText("");
  };

  const handleEnd = async () => { setIsEnding(true); await endStream(); setIsEnding(false); onEnd(); };
  const formatTime = (secs: number) => { const m = Math.floor(secs / 60); const s = secs % 60; return `${m}:${String(s).padStart(2, "0")}`; };
  const giftForAnimation = latestGift ? { id: latestGift.id, type: latestGift.gift_type, senderName: latestGift.senderName || "Fan", value: latestGift.credit_value } : null;

  const displayedComments = showNewcomersOnly ? comments.filter(c => c.type === "join") : comments;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: isMirrored ? "scaleX(-1)" : "none", filter: videoFilter }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />

      <aside className="broadcast-control-rail hidden lg:flex">
        <div className="flex items-center justify-between">
          <div><p className="section-label text-live">On air</p><h2 className="mt-1 text-lg font-semibold text-foreground">Host control</h2></div>
          <span className="live-pill"><LiveDot size={7} />Live</span>
        </div>
        <div className="broadcast-metric-grid">
          <div><p className="text-2xl font-semibold text-foreground">{viewerCount}</p><p className="text-[11px] text-muted-foreground">Watching</p></div>
          <div><p className="text-2xl font-semibold text-foreground">{coinsEarned + (stream?.total_gifts_received || 0)}</p><p className="text-[11px] text-muted-foreground">Coins</p></div>
          <div><p className="text-2xl font-semibold text-foreground">{formatTime(elapsedTime)}</p><p className="text-[11px] text-muted-foreground">Duration</p></div>
        </div>
        <div className="broadcast-rail-section">
          <p className="section-label">Host tools</p>
          <div className="broadcast-tool-grid">
            <button onClick={fetchViewers}><EyeIcon size={18} /><span>Viewers</span></button>
            <button onClick={() => setActiveModal("gift-panel")}><GiftBoxIcon size={18} /><span>Gifts</span></button>
            <button onClick={() => setActiveModal("guest-connection")}><ShareIcon size={18} /><span>Guests</span></button>
            <button onClick={() => setActiveModal("beauty-tools")}><StarIcon size={18} /><span>Effects</span></button>
          </div>
        </div>
        <div className="broadcast-rail-tip"><Activity className="h-5 w-5" strokeWidth={1.5} /><div><p className="text-xs font-semibold text-foreground">Keep the room moving</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">Ask a question, invite a guest, or send a gift prompt.</p></div></div>
      </aside>

      {/* Magic overlay */}
      {magicMode && <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-secondary/15" style={{ mixBlendMode: "soft-light" }} />}

      {/* Floating hearts */}
      <AnimatePresence>
        {floatingHearts.slice(-8).map(h => (
          <motion.div key={h.id} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -200 }} exit={{ opacity: 0 }} transition={{ duration: 2 }}
            className="absolute bottom-32 text-secondary" style={{ left: `${h.x}%` }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" /></svg>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-3 z-10" style={{ paddingTop: "calc(env(safe-area-inset-top) + 8px)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-black/40 backdrop-blur-xl border border-white/10">
            <div className="w-10 h-10 rounded-full p-[2px]" style={{ background: "var(--gradient-ring)" }}>
              <div className="w-full h-full rounded-full overflow-hidden bg-background flex items-center justify-center text-white text-sm font-bold">
                {profile?.display_name?.[0] || "H"}
              </div>
            </div>
            <div className="mr-1">
              <p className="text-white text-[13px] font-bold leading-tight">{profile?.display_name || "Host"}</p>
              <div className="flex items-center gap-0.5">
                <HeartIcon size={8} className="text-primary" />
                <span className="text-white/60 text-[9px]">{coinsEarned}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex -space-x-1.5">
              {[0, 1].map(i => (
                <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-muted/60 to-muted border border-black/30 flex items-center justify-center">
                  <span className="text-[8px] text-white/60 font-bold">{String.fromCharCode(65 + i)}</span>
                </div>
              ))}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-0.5">
              <EyeIcon size={10} />{viewerCount}
            </span>
            <button onClick={() => setShowEndModal(true)} className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <X className="h-4 w-4 text-white" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 ml-1">
          <span className="px-1.5 py-0.5 rounded bg-destructive text-white text-[8px] font-bold flex items-center gap-0.5">
            <LiveDot size={6} className="text-white" />LIVE
          </span>
          <span className="px-2 py-0.5 rounded bg-black/30 text-white text-[9px] flex items-center gap-1">
            <ClockIcon size={9} />{formatTime(elapsedTime)}
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] flex items-center gap-1">
            <CoinIcon size={9} />{coinsEarned + (stream?.total_gifts_received || 0)}
          </span>
          {isRecording && <span className="px-2 py-0.5 rounded bg-destructive/20 text-destructive text-[9px] flex items-center gap-1 animate-pulse"><LiveDot size={6} className="text-destructive" />REC</span>}
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div ref={commentsRef} className="absolute bottom-28 left-0 right-20 max-h-48 overflow-y-auto px-3 space-y-1 scrollbar-hide">
          {displayedComments.map(c => (
            <motion.div key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className={`inline-block px-3 py-1.5 rounded-2xl text-[13px] max-w-[85%] ${c.type === "gift" ? "bg-amber-500/20" : c.type === "join" ? "bg-primary/15" : "bg-black/35 backdrop-blur-sm"}`}>
                <span className={`font-bold mr-1 ${c.type === "join" ? "text-primary" : c.type === "gift" ? "text-amber-300" : "text-white/90"}`}>{c.sender}</span>
                <span className="text-white/60">{c.text}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Bottom action bar — chat / gift / effects largest & centered */}
      <div className="absolute bottom-0 left-0 right-0 px-3 pb-3 flex items-end justify-center gap-2.5"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 10px)" }}>
        {/* Secondary left */}
        <ActionButton size="sm" icon={<Menu className="h-4 w-4 text-white" />} onClick={() => setActiveModal("room-tools")} />
        <ActionButton size="sm" icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>}
          onClick={() => setActiveModal("guest-connection")} />
        {/* Primary trio — chat / effects / gift, larger + centered with neon-violet treatment */}
        <ActionButton primary icon={<ChatBubbleIcon size={22} className="text-white" />} label="Chat" onClick={() => commentInputRef.current?.focus()} />
        <ActionButton primary icon={<StarIcon size={22} className="text-white" />} label="Effects" onClick={() => setActiveModal("beauty-tools")} />
        <ActionButton primary gold icon={<GiftBoxIcon size={22} className="text-white" />} label="Gift" onClick={() => setActiveModal("gift-panel")} />
        {/* Secondary right */}
        <ActionButton size="sm" icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>}
          label="PK" onClick={() => setActiveModal("pk-battle")} />
        <ActionButton size="sm" icon={<GamepadIcon size={16} className="text-white" />} onClick={() => setActiveModal("play-center")} />
      </div>

      <GiftAnimation gift={giftForAnimation} onComplete={clearLatestGift} />

      {/* ===== Room Tools Sheet ===== */}
      <AnimatePresence>
        {activeModal === "room-tools" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl p-5 border-t border-border/20" style={{ maxHeight: "65vh" }}>
              <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-4" />
              <h3 className="text-sm font-bold text-foreground mb-4">Room Tools</h3>
              <div className="grid grid-cols-5 gap-3 mb-5">
                {[
                  { icon: <ShareIcon size={20} className="text-foreground" />, label: "Share", action: () => { navigator.share?.({ title: "Watch me live!", url: window.location.href }).catch(() => {}); setActiveModal(null); } },
                  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>, label: "Mirror", action: () => { setIsMirrored(!isMirrored); setActiveModal(null); } },
                  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>, label: "Flip", action: () => { flipCamera(); setActiveModal(null); } },
                  { icon: <EyeIcon size={20} className={isHD ? "text-primary" : "text-foreground"} />, label: isHD ? "HD On" : "HD", action: () => { toggleHD(); setActiveModal(null); } },
                  { icon: <StarIcon size={20} className="text-foreground" />, label: "Sticker", action: () => toast({ title: "Coming soon", description: "Stickers will be available in a future update." }) },
                ].map(tool => (
                  <button key={tool.label} onClick={tool.action} className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center">{tool.icon}</div>
                    <span className="text-[11px] text-muted-foreground">{tool.label}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-3 mb-5">
                {[
                  { icon: <MicIcon size={20} className={isMicOn ? "text-foreground" : "text-destructive"} />, label: isMicOn ? "Mic On" : "Mic Off", action: () => { toggleMic(); setActiveModal(null); } },
                  { icon: <MusicNoteIcon size={20} className="text-foreground" />, label: "Music", action: () => toast({ title: "Coming soon" }) },
                  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>, label: "Sounds", action: () => toast({ title: "Coming soon" }) },
                ].map(tool => (
                   <button key={tool.label} onClick={tool.action} className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center">{tool.icon}</div>
                    <span className="text-[11px] text-muted-foreground">{tool.label}</span>
                  </button>
                ))}
              </div>
              <h4 className="text-xs font-semibold text-muted-foreground mb-3">Other Tools</h4>
              <div className="grid grid-cols-5 gap-3 mb-3">
                {[
                  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>, label: "Info", action: () => setActiveModal("stream-info") },
                  { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>, label: "Users", action: fetchViewers },
                  { icon: <ChatBubbleIcon size={20} className={showComments ? "text-primary" : "text-foreground"} />, label: showComments ? "Hide Chat" : "Show Chat", action: () => { setShowComments(!showComments); setActiveModal(null); } },
                  { icon: <CrownIcon size={20} className="text-foreground" />, label: "Manage", action: () => toast({ title: "Coming soon" }) },
                  { icon: <ClockIcon size={20} className="text-foreground" />, label: "Live time", action: () => toast({ title: `Live for ${formatTime(elapsedTime)}` }) },
                ].map(tool => (
                   <button key={tool.label} onClick={tool.action} className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center">{tool.icon}</div>
                    <span className="text-[11px] text-muted-foreground">{tool.label}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-3">
                {[
                  { icon: <LiveDot size={20} className={isRecording ? "text-destructive" : "text-foreground"} />, label: isRecording ? "Stop Rec" : "Recorder", action: () => { toggleRecording(); setActiveModal(null); } },
                  { icon: <DiamondIcon size={20} className="text-primary" />, label: "Radar", action: () => toast({ title: "Coming soon" }) },
                  { icon: <FlameIcon size={20} className="text-amber-400" />, label: showNewcomersOnly ? "All Chat" : "Newcomers", action: () => { setShowNewcomersOnly(!showNewcomersOnly); setActiveModal(null); } },
                ].map(tool => (
                  <button key={tool.label} onClick={tool.action} className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center">{tool.icon}</div>
                    <span className="text-[11px] text-muted-foreground">{tool.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Beauty Tools Sheet ===== */}
      <AnimatePresence>
        {activeModal === "beauty-tools" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl p-5 border-t border-border/20">
              <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-4" />
              <h3 className="text-sm font-bold text-foreground mb-4">Beautification Tools</h3>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  { label: "Beauty", active: beautyMode, action: () => { setBeautyMode(!beautyMode); setMagicMode(false); setFillLight(false); } },
                  { label: "Magic", active: magicMode, action: () => { setMagicMode(!magicMode); setBeautyMode(false); setFillLight(false); } },
                  { label: "Fill Light", active: fillLight, action: () => { setFillLight(!fillLight); setBeautyMode(false); setMagicMode(false); } },
                  { label: "Mixer", active: showMixer, action: () => setShowMixer(!showMixer) },
                ].map(t => (
                  <button key={t.label} onClick={t.action}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${t.active ? "bg-primary/15 border-primary/30" : "bg-muted/20 border-border/10"}`}>
                    <StarIcon size={24} className={t.active ? "text-primary" : "text-muted-foreground"} />
                    <span className={`text-[10px] font-medium ${t.active ? "text-primary" : "text-muted-foreground"}`}>{t.label}</span>
                  </button>
                ))}
              </div>
              {showMixer && (
                <div className="space-y-3 mt-2">
                  {[
                    { label: "Brightness", value: brightness, set: setBrightness },
                    { label: "Contrast", value: contrast, set: setContrast },
                    { label: "Saturation", value: saturation, set: setSaturation },
                  ].map(s => (
                    <div key={s.label}>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>{s.label}</span><span>{s.value}%</span></div>
                      <input type="range" min={50} max={150} value={s.value} onChange={e => s.set(Number(e.target.value))}
                        className="w-full h-1.5 rounded-full appearance-none bg-muted/40 accent-primary" />
                    </div>
                  ))}
                  <button onClick={() => { setBrightness(100); setContrast(100); setSaturation(100); }}
                    className="w-full py-2 text-xs text-primary font-medium">Reset All</button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Guest Connection Modal ===== */}
      <AnimatePresence>
        {activeModal === "guest-connection" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 border border-border/20">
              <h3 className="text-lg font-bold text-foreground text-center mb-2">Guest Connection</h3>
              <div className="w-full h-32 rounded-2xl bg-muted/20 flex items-center justify-center mb-4">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
              </div>
              <p className="text-sm text-muted-foreground text-center mb-5">Invite viewers to join your stream as guests. Connect with up to 3 co-hosts and split earnings.</p>
              <button onClick={() => setActiveModal(null)} className="w-full py-3 rounded-2xl font-bold text-sm text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                Try it out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== PK Battle Modal ===== */}
      <AnimatePresence>
        {activeModal === "pk-battle" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 border border-border/20">
              <h3 className="text-lg font-bold text-foreground text-center mb-2">PK Battle</h3>
              <div className="w-full h-32 rounded-2xl bg-muted/20 flex items-center justify-center mb-4">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>
              </div>
              <p className="text-sm text-muted-foreground text-center mb-5">Challenge another host to a PK battle! Gifts from viewers add points. The host with more points wins prizes.</p>
              <button onClick={() => setActiveModal(null)} className="w-full py-3 rounded-2xl font-bold text-sm text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                Try it out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Play Center Modal ===== */}
      <AnimatePresence>
        {activeModal === "play-center" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 border border-border/20">
              <h3 className="text-lg font-bold text-foreground text-center mb-2">Play Center</h3>
              <div className="w-full h-40 rounded-2xl bg-muted/20 flex flex-col items-center justify-center mb-4">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-2" />
                <p className="text-xs text-muted-foreground">Loading games...</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-full py-3 rounded-2xl font-bold text-sm bg-muted text-foreground">Close</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Stream Info Modal ===== */}
      <AnimatePresence>
        {activeModal === "stream-info" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 border border-border/20">
              <h3 className="text-lg font-bold text-foreground text-center mb-4">Stream Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Stream ID</span><span className="text-foreground font-mono">{streamId.slice(0, 12)}...</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Duration</span><span className="text-foreground">{formatTime(elapsedTime)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Current Viewers</span><span className="text-foreground">{viewerCount}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Peak Viewers</span><span className="text-foreground">{peakViewers}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Coins Earned</span><span className="text-amber-400 font-bold">{coinsEarned + (stream?.total_gifts_received || 0)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Quality</span><span className="text-foreground">{isHD ? "HD 1080p" : "Standard"}</span></div>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-full mt-5 py-3 rounded-2xl font-bold text-sm bg-muted text-foreground">Close</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Viewer List Modal ===== */}
      <AnimatePresence>
        {activeModal === "viewer-list" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50" onClick={() => setActiveModal(null)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl p-5 border-t border-border/20" style={{ maxHeight: "60vh" }}>
              <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-4" />
              <h3 className="text-sm font-bold text-foreground mb-4">Viewers ({viewers.length})</h3>
              <div className="space-y-2 overflow-y-auto max-h-64">
                {viewers.map((v, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/20">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">{v.display_name?.[0] || "V"}</div>
                    <span className="text-sm text-foreground">{v.display_name}</span>
                  </div>
                ))}
                {viewers.length === 0 && <p className="text-center text-muted-foreground text-sm py-4">No viewers yet</p>}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Gift Panel */}
      <GiftPicker isOpen={activeModal === "gift-panel"} onClose={() => setActiveModal(null)} onSendGift={async (g, v) => await sendGift(g, v)} userCredits={userCredits} />

      {/* End Stream Modal */}
      <AnimatePresence>
        {showEndModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setShowEndModal(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-6 bg-card border-t border-border/10">
              <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-5" />
              <h3 className="text-lg font-bold text-foreground text-center mb-5">End Stream?</h3>
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-muted/20 text-center"><ClockIcon size={20} className="mx-auto mb-1 text-primary" /><p className="text-sm font-bold text-foreground">{formatTime(elapsedTime)}</p><p className="text-[10px] text-muted-foreground">Duration</p></div>
                <div className="p-3 rounded-2xl bg-muted/20 text-center"><EyeIcon size={20} className="mx-auto mb-1 text-primary" /><p className="text-sm font-bold text-foreground">{peakViewers}</p><p className="text-[10px] text-muted-foreground">Peak Viewers</p></div>
                <div className="p-3 rounded-2xl bg-muted/20 text-center"><CoinIcon size={20} className="mx-auto mb-1 text-amber-400" /><p className="text-sm font-bold text-foreground">{coinsEarned + (stream?.total_gifts_received || 0)}</p><p className="text-[10px] text-muted-foreground">Coins</p></div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowEndModal(false)}>Keep Streaming</Button>
                <button
                  onClick={handleEnd} disabled={isEnding}
                  className="flex-1 h-12 rounded-xl text-white font-bold text-sm disabled:opacity-50 flex items-center justify-center"
                  style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 20px hsl(var(--primary) / 0.4)" }}>
                  {isEnding ? <Loader2 className="h-4 w-4 animate-spin" /> : "End Stream"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Comment input for chat focus */}
      <div className="fixed bottom-24 left-4 right-24 z-30">
        <div className="relative">
          <input ref={commentInputRef} value={commentText} onChange={e => setCommentText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSendComment()}
            placeholder="Type a message..."
            className="w-full px-5 py-3 rounded-full bg-white/8 backdrop-blur-2xl border border-white/10 text-white text-sm placeholder:text-white/40 outline-none opacity-70 focus:opacity-100 focus:border-primary/50 transition-all" />
        </div>
      </div>
    </div>
  );
};

function ActionButton({ icon, label, onClick, size, primary, gold }: { icon: React.ReactNode; label?: string; onClick?: () => void; size?: string; primary?: boolean; gold?: boolean }) {
  const dim = primary ? "w-16 h-16" : size === "sm" ? "w-11 h-11" : "w-12 h-12";
  return (
    <div className="flex flex-col items-center gap-1">
      <button onClick={onClick} aria-label={label}
        className={`${dim} rounded-full flex items-center justify-center active:scale-90 transition-all ${primary ? "text-white" : "bg-white/8 backdrop-blur-xl border border-white/10"}`}
        style={primary ? { background: gold ? "var(--gradient-gold)" : "var(--gradient-primary)", boxShadow: "0 8px 24px hsl(var(--primary) / 0.45)" } : undefined}>
        {icon}
      </button>
      {label && <span className="text-[10px] font-semibold text-white/80">{label}</span>}
    </div>
  );
}
