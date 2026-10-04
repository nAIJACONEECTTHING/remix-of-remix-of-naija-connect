import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X, ChevronDown, Sun, SunDim, Settings2, Users, Radio, Share2, Check, AlertCircle } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useLiveStream } from "@/hooks/useLiveStream";
import { HostStreamView } from "@/components/streaming/HostStreamView";
import { CameraIcon, MicIcon, BroadcastIcon, FlameIcon, MusicNoteIcon, GamepadIcon, ChatBubbleIcon, HeartIcon, StarIcon, ShareIcon } from "@/components/icons/StreamIcons";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";

type StreamMode = "live" | "multi" | "audio" | "game";

const STREAM_CATEGORIES = [
  { id: "chat", label: "Chat", Icon: ChatBubbleIcon },
  { id: "music", label: "Music", Icon: MusicNoteIcon },
  { id: "gaming", label: "Gaming", Icon: GamepadIcon },
  { id: "dating", label: "Dating", Icon: HeartIcon },
  { id: "talent", label: "Talent", Icon: StarIcon },
  { id: "vibe", label: "Vibes", Icon: FlameIcon },
];

const COLOR_FILTERS = [
  { id: "none", label: "Normal", filter: "none" },
  { id: "warm", label: "Warm", filter: "sepia(0.3) saturate(1.4) hue-rotate(-10deg)" },
  { id: "cool", label: "Cool", filter: "saturate(0.9) hue-rotate(15deg) brightness(1.05)" },
  { id: "vintage", label: "Vintage", filter: "sepia(0.5) contrast(1.1) brightness(0.95)" },
  { id: "neon", label: "Neon", filter: "saturate(1.8) contrast(1.2) brightness(1.1)" },
  { id: "bw", label: "B&W", filter: "grayscale(1) contrast(1.2)" },
];

const GoLive = () => {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const { startStream } = useLiveStream();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [title, setTitle] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [hostingStreamId, setHostingStreamId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [streamMode, setStreamMode] = useState<StreamMode>("live");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  // Feature panels
  const [showBeauty, setShowBeauty] = useState(false);
  const [showMagic, setShowMagic] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [fillLightOn, setFillLightOn] = useState(false);

  // Filter state
  const [brightness, setBrightness] = useState(100);
  const [smoothing, setSmoothing] = useState(0);
  const [activeColorFilter, setActiveColorFilter] = useState("none");
  const [streamQuality, setStreamQuality] = useState<"SD" | "HD">("HD");

  useEffect(() => {
    if (profile && profile.verification_status !== "verified") navigate("/verification");
  }, [profile, navigate]);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: true });
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
        setCameraReady(true);
      } catch { setCameraError(true); }
    };
    startCamera();
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()); };
  }, []);

  const flipCamera = useCallback(async () => {
    const newMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(newMode);
    streamRef.current?.getTracks().forEach(t => t.stop());
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: newMode }, audio: true });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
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

  const toggleFillLight = () => {
    setFillLightOn(p => !p);
  };

  const handleGoLive = async () => {
    if (!title.trim()) return;
    setIsStarting(true);
    try {
      const fullTitle = selectedTag ? `${title} [${selectedTag}]` : title;
      const stream = await startStream(fullTitle);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (stream) setHostingStreamId(stream.id);
    } finally { setIsStarting(false); }
  };

  // Combine all CSS filters
  const videoFilter = [
    `brightness(${(brightness / 100) * (fillLightOn ? 1.3 : 1)})`,
    smoothing > 0 ? `blur(${smoothing * 0.3}px)` : "",
    activeColorFilter !== "none" ? COLOR_FILTERS.find(f => f.id === activeColorFilter)?.filter || "" : "",
  ].filter(Boolean).join(" ");

  if (hostingStreamId) return <HostStreamView streamId={hostingStreamId} onEnd={() => navigate("/live")} />;

  return (
    <div className="fixed inset-0 z-50 bg-background studio-page overflow-y-auto">
      <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: facingMode === "user" ? "scaleX(-1)" : "none", filter: videoFilter || undefined }} />
      <div className="absolute inset-0 studio-preview-shade" />

      <button aria-label="Close live studio" onClick={() => { streamRef.current?.getTracks().forEach(t => t.stop()); navigate(-1); }}
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-card/80 backdrop-blur-sm border border-border flex items-center justify-center text-foreground"
        style={{ marginTop: "env(safe-area-inset-top)" }}>
        <X className="h-5 w-5" />
      </button>

      {/* Title card */}
      <div className="absolute top-0 left-0 right-14 p-4 z-10 lg:left-auto lg:right-1/2 lg:w-[min(48%,520px)] lg:p-10" style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}>
        <div className="studio-title-card">
          <div className="flex items-center justify-between mb-5"><div><p className="section-label text-live">Broadcast studio</p><h1 className="mt-2 text-2xl font-semibold text-foreground">Set the room.</h1></div><span className={`studio-ready ${cameraReady ? "studio-ready-on" : ""}`}><span />{cameraReady ? "Camera ready" : "Checking camera"}</span></div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-primary/10 border border-border flex-shrink-0 flex items-center justify-center">
              <CameraIcon size={18} className="text-primary" />
            </div>
            <input aria-label="Stream title" value={title} onChange={e => setTitle(e.target.value)} placeholder="What are you hosting today?"
              className="flex-1 bg-transparent text-foreground text-sm placeholder:text-muted-foreground outline-none" maxLength={60} />
          </div>
          <button onClick={() => setShowTagPicker(!showTagPicker)}
            className="chip py-1.5">
            {selectedTag || "Select tag"} <ChevronDown className="h-3 w-3" />
          </button>
        </div>

        <AnimatePresence>
          {showTagPicker && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mt-2 surface-panel rounded-2xl p-2">
              <div className="flex flex-wrap gap-1.5">
                {STREAM_CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => { setSelectedTag(cat.label); setShowTagPicker(false); }}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all ${
                       selectedTag === cat.label ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>
                    <cat.Icon size={12} />{cat.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {cameraError && <div className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive"><AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} /><span>Camera or microphone access is needed to go live. Check browser permissions and try again.</span></div>}
      </div>

      <aside className="studio-side-panel hidden lg:flex">
        <div className="flex items-center justify-between"><div><p className="section-label">Before you go live</p><h2 className="mt-1 text-lg font-semibold text-foreground">Your room plan</h2></div><Settings2 className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} /></div>
        <div className="studio-check-list"><div><span className={cameraReady ? "studio-check studio-check-done" : "studio-check"}>{cameraReady && <Check className="h-3 w-3" />}</span><div><p className="text-sm font-semibold text-foreground">Camera and mic</p><p className="text-xs text-muted-foreground">Permission check</p></div></div><div><span className="studio-check studio-check-done"><Check className="h-3 w-3" /></span><div><p className="text-sm font-semibold text-foreground">Community room</p><p className="text-xs text-muted-foreground">Everyone can join</p></div></div><div><span className="studio-check"><Users className="h-3 w-3" /></span><div><p className="text-sm font-semibold text-foreground">Guest stage</p><p className="text-xs text-muted-foreground">Invite people after launch</p></div></div></div>
        <div className="studio-mode-grid">{([{ id: "multi", label: "Multi-guest", icon: Users }, { id: "live", label: "Video live", icon: Radio }, { id: "audio", label: "Audio room", icon: Share2 }, { id: "game", label: "Game room", icon: Settings2 }] as const).map(mode => { const Icon = mode.icon; return <button key={mode.id} onClick={() => setStreamMode(mode.id)} className={`studio-mode ${streamMode === mode.id ? "studio-mode-active" : ""}`}><Icon className="h-4 w-4" strokeWidth={1.5} /><span>{mode.label}</span></button>; })}</div>
      </aside>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 z-10 lg:left-1/2 lg:w-1/2" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)" }}>
        <div className="px-6 mb-4">
           <div className="flex items-center justify-around mb-3 studio-controls">
            <ControlButton icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>} label="Flip" onClick={flipCamera} />
            <ControlButton icon={<StarIcon size={18} className="text-white" />} label="Beauty" onClick={() => setShowBeauty(true)} />
            <ControlButton icon={<FlameIcon size={18} className="text-white" />} label="Magic" onClick={() => setShowMagic(true)} />
            <ControlButton icon={<CameraIcon size={18} className={isCameraOn ? "text-white" : "text-destructive"} />}
              label="Camera" onClick={toggleCamera} active={!isCameraOn} />
            <ControlButton icon={<MicIcon size={18} className={isMicOn ? "text-white" : "text-destructive"} />}
              label="Mic" onClick={toggleMic} active={!isMicOn} />
          </div>
          <div className="flex items-center justify-around">
            <ControlButton
              icon={fillLightOn ? <Sun size={18} className="text-amber-400" /> : <SunDim size={18} className="text-white" />}
              label="Fill Light" onClick={toggleFillLight} active={fillLightOn}
            />
            <ControlButton icon={<ShareIcon size={18} className="text-white" />} label="Share"
              onClick={() => navigator.share?.({ title: "Watch me live!", url: window.location.href }).catch(() => {})} />
            <ControlButton icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>}
              label="Settings" onClick={() => setShowSettings(true)} />
          </div>
        </div>

        <div className="px-6 mb-3">
          <button onClick={handleGoLive} disabled={!title.trim() || isStarting}
            className="w-full py-5 rounded-full font-bold text-lg text-primary-foreground disabled:opacity-30 flex items-center justify-center gap-2"
            style={{ background: title.trim() ? "var(--gradient-primary)" : "hsl(var(--muted))" }}>
            {isStarting ? <Loader2 className="h-5 w-5 animate-spin" /> : <BroadcastIcon size={20} className="text-primary-foreground" />}
            {isStarting ? "Starting..." : "GO LIVE"}
          </button>
        </div>

        <div className="flex items-center justify-center gap-6 pb-2">
          {([
            { id: "multi" as StreamMode, label: "Multi-guest" },
            { id: "live" as StreamMode, label: "LIVE" },
            { id: "audio" as StreamMode, label: "Audio" },
            { id: "game" as StreamMode, label: "Game" },
          ]).map(mode => (
            <button key={mode.id} onClick={() => setStreamMode(mode.id)}
              className={`relative text-xs font-medium pb-1 ${streamMode === mode.id ? "text-foreground" : "text-muted-foreground"}`}>
              {mode.label}
              {streamMode === mode.id && (
                <motion.div layoutId="mode-indicator" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Beauty Sheet */}
      <Sheet open={showBeauty} onOpenChange={setShowBeauty}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader><SheetTitle>Beauty</SheetTitle></SheetHeader>
          <div className="space-y-6 py-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-foreground font-medium">Brightness</span>
                <span className="text-sm text-muted-foreground">{brightness}%</span>
              </div>
              <Slider value={[brightness]} onValueChange={([v]) => setBrightness(v)} min={50} max={150} step={1} />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-foreground font-medium">Smoothing</span>
                <span className="text-sm text-muted-foreground">{smoothing}</span>
              </div>
              <Slider value={[smoothing]} onValueChange={([v]) => setSmoothing(v)} min={0} max={5} step={1} />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Magic/Color Filter Sheet */}
      <Sheet open={showMagic} onOpenChange={setShowMagic}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader><SheetTitle>Color Filters</SheetTitle></SheetHeader>
          <div className="grid grid-cols-3 gap-3 py-4">
            {COLOR_FILTERS.map(f => (
              <button key={f.id} onClick={() => setActiveColorFilter(f.id)}
                className={`p-4 rounded-2xl text-center text-sm font-medium transition-all ${
                  activeColorFilter === f.id ? "bg-primary text-primary-foreground ring-2 ring-primary" : "bg-muted text-foreground"
                }`}>
                {f.label}
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      {/* Settings Sheet */}
      <Sheet open={showSettings} onOpenChange={setShowSettings}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader><SheetTitle>Stream Settings</SheetTitle></SheetHeader>
          <div className="space-y-4 py-4">
            <div>
              <span className="text-sm text-foreground font-medium block mb-2">Stream Quality</span>
              <div className="flex gap-2">
                {(["SD", "HD"] as const).map(q => (
                  <button key={q} onClick={() => setStreamQuality(q)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
                      streamQuality === q ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>{q}</button>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

function ControlButton({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${active ? "bg-destructive/50" : "bg-primary/15"} backdrop-blur-sm border border-primary/15`}>
        {icon}
      </div>
      <span className="text-white/60 text-[11px]">{label}</span>
    </button>
  );
}

export default GoLive;
