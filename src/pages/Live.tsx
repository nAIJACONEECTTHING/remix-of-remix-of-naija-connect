import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Bell, Eye, Flame, Gamepad2, Heart, Music2, Plus, Radio, Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useLiveStreams } from "@/hooks/useLiveStream";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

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
    const hostIds = [...new Set(streams.map((stream) => stream.host_id))];
    supabase.from("user_photos").select("user_id, photo_url").in("user_id", hostIds).eq("is_primary", true).then(({ data }) => {
      const map: Record<string, string> = {};
      (data || []).forEach((photo) => { map[photo.user_id] = photo.photo_url; });
      setHostPhotos(map);
    });
  }, [streams]);

  const filtered = streams.filter((stream) => selectedTab === "foryou" || selectedTab === "live" || (stream.title || "").toLowerCase().includes(selectedTab));
  const isVerified = profile?.verification_status === "verified";
  const handleGoLive = () => navigate(isVerified ? "/go-live" : "/verification");

  if (viewingStreamId) return <LiveStreamViewer streamId={viewingStreamId} onClose={() => setViewingStreamId(null)} />;

  return (
    <div className="min-h-screen pb-28 bg-background live-page">
      <div className="desktop-canvas px-5 pt-safe lg:px-0">
        <header className="live-header flex items-end gap-4 py-6 lg:py-10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3"><span className="live-pulse-dot" /><p className="section-label text-live">Live network</p></div>
            <h1 className="heading-xl text-foreground lg:text-5xl">See who’s on.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground lg:text-base">Drop into real rooms, meet the energy, and stay for the conversation.</p>
          </div>
          <div className="flex items-center gap-2"><Button variant="glass" size="icon-sm" onClick={() => navigate("/explore")} aria-label="Search live rooms"><Search strokeWidth={1.5} /></Button><Button variant="glass" size="icon-sm" onClick={() => navigate("/likes")} aria-label="Open live notifications"><Bell strokeWidth={1.5} /></Button></div>
        </header>

        <div className="live-toolbar flex gap-2 overflow-x-auto scrollbar-hide pb-6">
          {TABS.map((tab) => <button key={tab.id} onClick={() => setSelectedTab(tab.id)} className={`chip ${selectedTab === tab.id ? "chip-active" : ""}`}><tab.icon className="h-3.5 w-3.5" strokeWidth={1.5} />{tab.label}</button>)}
          <button onClick={() => navigate("/discovery-settings")} className="chip ml-auto"><SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />Tune</button>
        </div>

        {isLoading ? <div className="live-loading surface-panel"><div className="w-9 h-9 rounded-full border-2 border-border border-t-primary animate-spin" /><p>Finding rooms around you</p></div> : filtered.length > 0 ? (
          <div className="live-layout pb-8">
            <section className="live-stage-column">
              <RoomHero stream={filtered[0]} photo={hostPhotos[filtered[0].host_id]} onOpen={() => setViewingStreamId(filtered[0].id)} />
              <div className="live-stat-grid">
                <Stat icon={<Users />} value={filtered.reduce((sum, stream) => sum + (stream.viewer_count || 0), 0)} label="People watching now" />
                <Stat icon={<Radio />} value={filtered.length} label="Rooms in this lane" coral />
                <Stat icon={<Sparkles />} value="12h" label="Stale rooms filtered" lime />
              </div>
            </section>
            <aside className="live-room-rail surface-panel"><div className="flex items-center justify-between mb-4"><div><p className="section-label">Browse rooms</p><h2 className="mt-1 text-lg font-semibold text-foreground">Right now</h2></div><ArrowUpRight className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} /></div><div className="space-y-2">{(filtered.slice(1).length ? filtered.slice(1) : filtered).map((stream, index) => <RoomRow key={`${stream.id}-${index}`} stream={stream} photo={hostPhotos[stream.host_id]} onOpen={() => setViewingStreamId(stream.id)} />)}</div></aside>
          </div>
        ) : <EmptyLiveState onGoLive={handleGoLive} isVerified={isVerified} />}

        <div className="live-footer-note surface-row"><div><p className="text-sm font-semibold text-foreground">Your room is one tap away.</p><p className="mt-1 text-xs text-muted-foreground">Camera and microphone permissions are checked before you broadcast.</p></div><Button variant="live" size="sm" onClick={handleGoLive}><Plus className="h-4 w-4" strokeWidth={1.5} />Go live</Button></div>
      </div>
    </div>
  );
};

function RoomHero({ stream, photo, onOpen }: { stream: any; photo?: string; onOpen: () => void }) {
  return <motion.button whileTap={{ scale: .985 }} onClick={onOpen} className="live-hero text-left">{photo ? <img src={photo} alt="" /> : <div className="live-hero-art"><span className="live-hero-orbit live-hero-orbit-one" /><span className="live-hero-orbit live-hero-orbit-two" /><Radio className="h-12 w-12 text-live/80" strokeWidth={1} /></div>}<div className="live-hero-shade" /><div className="absolute top-5 left-5 flex gap-2"><span className="live-pill"><span className="w-1.5 h-1.5 rounded-full bg-secondary-foreground animate-pulse" />Live now</span><span className="stat-pill"><Eye className="h-3 w-3" strokeWidth={1.5} />{stream.viewer_count || 0}</span></div><div className="absolute bottom-0 inset-x-0 p-6"><p className="section-label text-foreground/60">Featured room</p><h2 className="mt-2 text-2xl font-semibold text-foreground lg:text-3xl">{stream.title || "Open conversation"}</h2><p className="mt-2 text-sm text-foreground/65">Join the room and say hello.</p></div></motion.button>;
}

function RoomRow({ stream, photo, onOpen }: { stream: any; photo?: string; onOpen: () => void }) {
  return <motion.button whileTap={{ scale: .98 }} onClick={onOpen} className="live-room-row w-full text-left"><div className="live-room-thumb">{photo ? <img src={photo} alt="" /> : <Radio className="h-5 w-5 text-live" strokeWidth={1.5} />}<span className="live-room-status" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground">{stream.title || "Live room"}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Eye className="h-3 w-3" strokeWidth={1.5} />{stream.viewer_count || 0} watching</p></div><ArrowUpRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} /></motion.button>;
}

function Stat({ icon, value, label, coral, lime }: { icon: React.ReactNode; value: string | number; label: string; coral?: boolean; lime?: boolean }) {
  return <div className="surface-panel p-4"><span className={`live-stat-icon ${coral ? "live-stat-icon-coral" : lime ? "live-stat-icon-lime" : ""}`}>{icon}</span><p className="mt-4 text-2xl font-semibold text-foreground">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>;
}

function EmptyLiveState({ onGoLive, isVerified }: { onGoLive: () => void; isVerified: boolean }) {
  return <div className="live-empty surface-panel"><div className="live-empty-radar"><span /><span /><span /><Radio className="relative z-10 h-8 w-8 text-live" strokeWidth={1.25} /></div><p className="section-label">Quiet for a moment</p><h2 className="mt-2 text-2xl font-semibold text-foreground">No rooms are live yet.</h2><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Be the first voice in the room. Active streams from Supabase will appear here as soon as someone starts broadcasting.</p><Button variant="live" className="mt-6" onClick={onGoLive}><Plus className="h-4 w-4" strokeWidth={1.5} />{isVerified ? "Start a room" : "Verify to go live"}</Button></div>;
}

export default Live;