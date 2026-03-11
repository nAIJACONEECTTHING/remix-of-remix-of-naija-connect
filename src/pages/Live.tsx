import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Search, Bell, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { LiveDot, EyeIcon, CameraIcon, FlameIcon, MusicNoteIcon, GamepadIcon, ChatBubbleIcon, HeartIcon, StarIcon } from "@/components/icons/StreamIcons";

const TABS = [
  { id: "all", label: "Nearby" },
  { id: "popular", label: "Popular" },
  { id: "featured", label: "Featured" },
  { id: "new", label: "New" },
  { id: "music", label: "Music" },
  { id: "gaming", label: "Gaming" },
];

const Live = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { streams, isLoading } = useLiveStreams();
  const [viewingStreamId, setViewingStreamId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const filtered = streams.filter(s => {
    if (searchQuery && s.title && !s.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (selectedTab === "popular") return (s.viewer_count || 0) > 0;
    if (selectedTab === "music" && s.title && !s.title.toLowerCase().includes("music")) return false;
    if (selectedTab === "gaming" && s.title && !s.title.toLowerCase().includes("gaming")) return false;
    return true;
  });

  const isVerified = profile?.verification_status === "verified";
  const handleGoLive = () => navigate(isVerified ? "/go-live" : "/verification");

  if (viewingStreamId) {
    return <LiveStreamViewer streamId={viewingStreamId} onClose={() => setViewingStreamId(null)} />;
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background border-b border-border/10">
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-foreground tracking-tight">Live</h1>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowSearch(!showSearch)}
                className="w-9 h-9 rounded-full bg-muted/30 flex items-center justify-center">
                {showSearch ? <X className="h-4 w-4 text-muted-foreground" /> : <Search className="h-4 w-4 text-muted-foreground" />}
              </button>
              <button className="w-9 h-9 rounded-full bg-muted/30 flex items-center justify-center relative">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
              </button>
            </div>
          </div>

          {showSearch && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mb-2 overflow-hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search streams..."
                  className="w-full rounded-full pl-10 pr-4 py-2.5 text-sm bg-muted/20 border border-border/15 outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/40" autoFocus />
              </div>
            </motion.div>
          )}

          {/* Filter tabs */}
          <div className="flex gap-1 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setSelectedTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center h-64"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-1 p-1">
          {filtered.map((stream, i) => {
            const hostName = (stream as any).hostProfile?.display_name || "Streamer";
            const viewers = stream.viewer_count || 0;
            const isNew = stream.started_at && (Date.now() - new Date(stream.started_at).getTime()) < 600000; // < 10min

            return (
              <motion.button key={stream.id}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => setViewingStreamId(stream.id)}
                className="relative overflow-hidden rounded-xl aspect-[3/4.5] bg-card text-left group">

                {/* Placeholder gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-muted/40 to-secondary/20" />

                {/* Bottom gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                {/* LIVE indicator - top left */}
                <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
                   <span className="px-2 py-0.5 rounded bg-destructive text-white text-[10px] font-bold flex items-center gap-0.5">
                    <LiveDot size={7} className="text-white" />LIVE
                   </span>
                </div>

                {/* Viewer count - top right */}
                <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/50 z-10">
                   <EyeIcon size={12} className="text-white/80" />
                   <span className="text-white text-[11px] font-bold">{viewers}</span>
                </div>

                {/* New badge */}
                {isNew && (
                  <div className="absolute top-8 left-2 z-10">
                    <span className="px-1.5 py-0.5 rounded bg-green-500 text-white text-[8px] font-bold">NEW</span>
                  </div>
                )}

                {/* Bottom info */}
                <div className="absolute bottom-0 left-0 right-0 p-2 z-10">
                  {/* Category tag */}
                  {stream.title && (
                    <div className="mb-1">
                      <span className="px-1.5 py-0.5 rounded bg-white/20 backdrop-blur-sm text-white text-[8px] font-medium">
                        {stream.title.includes("[") ? stream.title.split("[")[1]?.replace("]", "").split(",")[0] : "Chat"}
                      </span>
                    </div>
                  )}
                  <p className="text-white font-semibold text-[13px] truncate">{hostName}</p>
                  <p className="text-white/50 text-[10px] truncate">{stream.title?.split("[")[0]?.trim() || "Live Stream"}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center px-8">
          <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center mb-4">
            <CameraIcon size={32} className="text-muted-foreground/30" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">No streams right now</h3>
          <p className="text-sm text-muted-foreground mb-6">Be the first to go live and attract viewers!</p>
          {isVerified && (
            <button onClick={handleGoLive}
              className="px-8 py-3 rounded-full font-bold text-sm text-white"
              style={{ background: "var(--gradient-primary)" }}>
              Go Live
            </button>
          )}
        </div>
      )}

      {/* Floating Go Live button */}
      {isVerified && (
        <motion.button whileTap={{ scale: 0.9 }} onClick={handleGoLive}
          className="fixed bottom-24 right-4 z-30 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
          <CameraIcon size={22} className="text-white" />
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-destructive border-2 border-background" />
        </motion.button>
      )}
    </div>
  );
};

export default Live;
