import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Bell, MapPin, Eye, Video } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { supabase } from "@/integrations/supabase/client";

const TABS = [
  { id: "popular", label: "Popular" },
  { id: "spotlight", label: "Spotlight" },
  { id: "new", label: "New Star" },
  { id: "nearby", label: "Nearby" },
];

const Live = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { streams, isLoading } = useLiveStreams();
  const [viewingStreamId, setViewingStreamId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState("popular");
  const [hostPhotos, setHostPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!streams.length) return;
    const hostIds = [...new Set(streams.map(s => s.host_id))];
    supabase
      .from("user_photos")
      .select("user_id, photo_url")
      .in("user_id", hostIds)
      .eq("is_primary", true)
      .then(({ data }) => {
        const map: Record<string, string> = {};
        (data || []).forEach(p => { map[p.user_id] = p.photo_url; });
        setHostPhotos(map);
      });
  }, [streams]);

  const filtered = streams.filter(s => {
    if (selectedTab === "popular") return true;
    if (selectedTab === "new") {
      return s.started_at && (Date.now() - new Date(s.started_at).getTime()) < 1800000;
    }
    if (selectedTab === "spotlight") return (s.viewer_count || 0) >= 10;
    return true;
  });

  const isVerified = profile?.verification_status === "verified";
  const handleGoLive = () => navigate(isVerified ? "/go-live" : "/verification");

  if (viewingStreamId) {
    return <LiveStreamViewer streamId={viewingStreamId} onClose={() => setViewingStreamId(null)} />;
  }

  // Mock countries (rotates through list — display only, no flag emojis)
  const countries = ["Britain", "France", "Thailand", "Turkey", "Greece", "Italy", "Spain", "Brazil"];

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background: "linear-gradient(180deg, hsl(285 60% 14%) 0%, hsl(270 40% 8%) 40%, hsl(260 30% 4%) 100%)",
      }}
    >
      <div className="h-12 pt-safe" />

      {/* Header */}
      <header className="px-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[22px] font-bold text-white tracking-tight">Live</h1>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
              <Search className="h-[17px] w-[17px] text-white/80" strokeWidth={2} />
            </button>
            <button className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
              <Bell className="h-[17px] w-[17px] text-white/80" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Glowing pill tabs */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5">
          {TABS.map(tab => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-all ${
                  isActive ? "text-white" : "text-white/55"
                }`}
                style={isActive ? {
                  background: "var(--gradient-primary)",
                  boxShadow: "0 0 24px hsl(var(--primary) / 0.55), 0 4px 16px hsl(var(--primary) / 0.3)",
                } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-9 h-9 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 px-4">
          {filtered.map((stream, i) => {
            const hostName = (stream as any).hostProfile?.display_name || "Streamer";
            const viewers = stream.viewer_count || 0;
            const isAudio = stream.title?.toLowerCase().includes("audio");
            const photoUrl = hostPhotos[stream.host_id];
            const country = countries[i % countries.length];

            return (
              <motion.button
                key={stream.id}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setViewingStreamId(stream.id)}
                className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-card text-left group"
                style={{ boxShadow: "0 12px 32px hsla(260, 40%, 2%, 0.6)" }}
              >
                {/* Host photo */}
                {photoUrl ? (
                  <img src={photoUrl} alt={hostName} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-secondary/30 to-tertiary/30" />
                )}

                {/* Bottom gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                {/* Top-left: LIVE / AUDIO badge */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  {isAudio ? (
                    <div
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white flex items-center gap-1"
                      style={{ background: "linear-gradient(135deg, hsl(275 80% 60%), hsl(250 75% 58%))" }}
                    >
                      AUDIO
                    </div>
                  ) : (
                    <div
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white flex items-center gap-1"
                      style={{ background: "linear-gradient(135deg, hsl(0 85% 60%), hsl(320 85% 62%))" }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </div>
                  )}
                </div>

                {/* Top-right: country pill (lucide globe + label, no emoji flags) */}
                <div className="absolute top-2.5 right-2.5 z-10">
                  <div className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/15 flex items-center gap-1">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-white/90">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                    <span className="text-[10px] font-medium text-white whitespace-nowrap">{country}</span>
                  </div>
                </div>

                {/* Bottom: name + viewers */}
                <div className="absolute bottom-0 left-0 right-0 z-10 p-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white truncate" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>
                      {hostName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm shrink-0">
                    <Eye className="h-3 w-3 text-white/90" strokeWidth={2.2} />
                    <span className="text-[11px] font-bold text-white">{viewers}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center px-8">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}
          >
            <Video className="h-9 w-9 text-white" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">No streams right now</h3>
          <p className="text-sm text-white/55 mb-6 max-w-[260px]">Be the first to go live and attract viewers</p>
          <button
            onClick={handleGoLive}
            className="px-8 py-3.5 rounded-full font-bold text-sm text-white"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}
          >
            {isVerified ? "Go Live" : "Verify to Go Live"}
          </button>
        </div>
      )}

      {/* Floating Go Live FAB */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleGoLive}
        className="fixed bottom-24 right-5 z-30 w-16 h-16 rounded-full flex items-center justify-center"
        style={{
          background: "var(--gradient-primary)",
          boxShadow: "0 0 32px hsl(var(--primary) / 0.6), 0 12px 28px hsl(var(--primary) / 0.4)",
        }}
      >
        <Video className="h-6 w-6 text-white" strokeWidth={2.2} />
        <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-destructive opacity-70 animate-ping" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-destructive border-2 border-background" />
        </span>
      </motion.button>
    </div>
  );
};

export default Live;
