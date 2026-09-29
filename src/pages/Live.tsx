import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Bell, Eye, Video, Radio, Flame, Music2, Gamepad2, Heart, Plus } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { supabase } from "@/integrations/supabase/client";

const TABS = [
  { id: "foryou", label: "For you", icon: Flame },
  { id: "live", label: "Live now", icon: Radio },
  { id: "music", label: "Music", icon: Music2 },
  { id: "gaming", label: "Gaming", icon: Gamepad2 },
  { id: "dating", label: "Dating", icon: Heart },
];

const Live = () => {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const { streams, isLoading } = useLiveStreams();
  const [viewingStreamId, setViewingStreamId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState("foryou");
  const [hostPhotos, setHostPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!streams.length) return;
    const hostIds = [...new Set(streams.map((s) => s.host_id))];
    supabase
      .from("user_photos")
      .select("user_id, photo_url")
      .in("user_id", hostIds)
      .eq("is_primary", true)
      .then(({ data }) => {
        const map: Record<string, string> = {};
        (data || []).forEach((p) => { map[p.user_id] = p.photo_url; });
        setHostPhotos(map);
      });
  }, [streams]);

  const matchesTag = (title: string | null, tag: string) =>
    (title || "").toLowerCase().includes(tag);

  const filtered = streams.filter((s) => {
    if (selectedTab === "foryou") return true;
    if (selectedTab === "live") return (s.viewer_count || 0) >= 0;
    return matchesTag(s.title, selectedTab);
  });

  const isVerified = profile?.verification_status === "verified";
  const handleGoLive = () => navigate(isVerified ? "/go-live" : "/verification");

  if (viewingStreamId) {
    return <LiveStreamViewer streamId={viewingStreamId} onClose={() => setViewingStreamId(null)} />;
  }

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen pb-28 bg-background">
      <div style={{ height: "calc(env(safe-area-inset-top) + 10px)" }} />

      <header className="px-5 pt-2 pb-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Intimate</p>
          <h1 className="text-[24px] font-extrabold text-foreground">Live rooms</h1>
        </div>
        <button onClick={() => navigate("/explore")} aria-label="Search live rooms" className="disc-btn w-11 h-11">
          <Search className="h-[18px] w-[18px] text-foreground/80" strokeWidth={1.5} />
        </button>
        <button onClick={() => navigate("/likes")} aria-label="Notifications" className="disc-btn w-11 h-11">
          <Bell className="h-[18px] w-[18px] text-foreground/80" strokeWidth={1.5} />
        </button>
      </header>

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide px-5 pb-5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`chip ${selectedTab === tab.id ? "chip-active" : ""}`}
          >
            <tab.icon className="h-3.5 w-3.5" strokeWidth={1.5} />
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-9 h-9 rounded-full border-2 border-border border-t-primary animate-spin" />
        </div>
      ) : filtered.length > 0 ? (
        <>
          {/* Featured hero room */}
          {featured && (
            <div className="px-5 mb-5">
              <motion.button
                whileTap={{ scale: 0.985 }}
                onClick={() => setViewingStreamId(featured.id)}
                className="relative w-full aspect-[16/11] rounded-[28px] overflow-hidden text-left"
                style={{ boxShadow: "0 24px 56px -22px hsl(var(--secondary) / 0.6)" }}
              >
                {hostPhotos[featured.host_id] ? (
                  <img src={hostPhotos[featured.host_id]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0" style={{ background: "var(--gradient-primary)" }} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="live-pill">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary-foreground animate-pulse" /> Live
                  </span>
                  <span className="stat-pill">
                    <Eye className="h-3 w-3" strokeWidth={1.5} /> {featured.viewer_count || 0}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h2 className="text-[20px] font-extrabold text-foreground mb-1 truncate">
                    {featured.title || "Live right now"}
                  </h2>
                  <p className="text-[12px] text-muted-foreground">Tap to join the room</p>
                </div>
              </motion.button>
            </div>
          )}

          {/* Grid of remaining rooms */}
          {rest.length > 0 && (
            <div className="grid grid-cols-2 gap-3 px-5">
              {rest.map((stream, i) => (
                <motion.button
                  key={stream.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setViewingStreamId(stream.id)}
                  className="relative aspect-[3/4] rounded-[24px] overflow-hidden text-left bg-card"
                >
                  {hostPhotos[stream.host_id] ? (
                    <img src={hostPhotos[stream.host_id]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-secondary/30" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/15 to-transparent" />

                  <span className="absolute top-2.5 left-2.5 live-pill">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary-foreground animate-pulse" /> Live
                  </span>

                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-[13px] font-bold text-foreground truncate">{stream.title || "Live room"}</p>
                    <span className="mt-1.5 stat-pill">
                      <Eye className="h-3 w-3" strokeWidth={1.5} /> {stream.viewer_count || 0}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center px-8">
          <svg width="128" height="128" viewBox="0 0 128 128" fill="none" className="mb-6">
            <circle cx="64" cy="64" r="30" stroke="hsl(var(--primary) / 0.55)" strokeWidth="1.5" />
            <circle cx="64" cy="64" r="46" stroke="hsl(var(--primary) / 0.25)" strokeWidth="1.5" />
            <circle cx="64" cy="64" r="12" fill="hsl(var(--secondary) / 0.35)" />
            <path d="M64 34v-14M64 108v-14M34 64H20M108 64H94" stroke="hsl(var(--tertiary) / 0.6)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h3 className="text-[17px] font-bold text-foreground mb-1.5">No one is live yet</h3>
          <p className="text-[13px] text-muted-foreground mb-6 max-w-[260px]">
            Start your own room and bring the audience in.
          </p>
          <button
            onClick={handleGoLive}
            className="px-7 h-12 rounded-full font-bold text-[13px] text-primary-foreground"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}
          >
            {isVerified ? "Go live" : "Verify to go live"}
          </button>
        </div>
      )}

      {/* Go live button */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={handleGoLive}
        aria-label="Go live"
        className="fixed bottom-28 right-5 z-30 h-14 px-5 rounded-full flex items-center gap-2 lg:right-[calc(50%-14rem)]"
        style={{ background: "var(--gradient-primary)", boxShadow: "0 16px 40px hsl(var(--primary) / 0.55)" }}
      >
        <Plus className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
        <span className="text-[13px] font-bold text-primary-foreground">Go live</span>
      </motion.button>
    </div>
  );
};

export default Live;
