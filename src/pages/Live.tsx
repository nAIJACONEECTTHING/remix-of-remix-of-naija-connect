import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Video, 
  Users, 
  Coins, 
  ChevronRight,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useLiveStreams, useLiveStream } from "@/hooks/useLiveStream";
import { StartStreamModal } from "@/components/streaming/StartStreamModal";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { HostStreamView } from "@/components/streaming/HostStreamView";
import { useAuth } from "@/hooks/useAuth";

const Live = () => {
  const { user } = useAuth();
  const { streams, isLoading } = useLiveStreams();
  const { startStream, isLoading: isStarting } = useLiveStream();

  const [showStartModal, setShowStartModal] = useState(false);
  const [viewingStreamId, setViewingStreamId] = useState<string | null>(null);
  const [hostingStreamId, setHostingStreamId] = useState<string | null>(null);

  const handleStartStream = async (title: string) => {
    const stream = await startStream(title);
    if (stream) {
      setShowStartModal(false);
      setHostingStreamId(stream.id);
    }
  };

  // If hosting a stream, show the host view
  if (hostingStreamId) {
    return (
      <HostStreamView 
        streamId={hostingStreamId} 
        onEnd={() => setHostingStreamId(null)} 
      />
    );
  }

  // If viewing a stream, show the viewer
  if (viewingStreamId) {
    return (
      <LiveStreamViewer 
        streamId={viewingStreamId} 
        onClose={() => setViewingStreamId(null)} 
      />
    );
  }

  return (
    <div className="page-container px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Live</h1>
        <Button
          onClick={() => setShowStartModal(true)}
          className="rounded-full text-white"
          style={{ background: "var(--gradient-live)" }}
        >
          <Video className="w-4 h-4 mr-2" />
          Go Live
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="card-modern p-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--gradient-live)" }}
            >
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{streams.length}</p>
              <p className="text-xs text-muted-foreground">Live now</p>
            </div>
          </div>
        </div>
        <div className="card-modern p-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--gradient-gold)" }}
            >
              <Coins className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-xs text-muted-foreground">Your earnings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Featured section */}
      {streams.length > 0 && (
        <section className="mb-6">
          <div className="section-header">
            <h2 className="section-title flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" />
              Featured
            </h2>
          </div>

          {/* Featured stream - first one */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setViewingStreamId(streams[0].id)}
            className="w-full relative aspect-[16/9] rounded-3xl overflow-hidden mb-4"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Video className="w-8 h-8 text-white" />
              </div>
            </div>
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="live-badge">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
              <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm text-white text-xs flex items-center gap-1">
                <Users className="w-3 h-3" />
                {streams[0].viewer_count}
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <p className="text-white font-semibold text-lg">{streams[0].title || "Untitled Stream"}</p>
              <p className="text-white/70 text-sm">
                {(streams[0] as any).hostProfile?.display_name || "Unknown"}
              </p>
            </div>
          </motion.button>
        </section>
      )}

      {/* All live streams */}
      <section>
        <div className="section-header">
          <h2 className="section-title">All Live Streams</h2>
          <span className="text-sm text-muted-foreground">{streams.length} live</span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-modern p-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl shimmer" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 shimmer rounded" />
                  <div className="h-3 w-20 shimmer rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : streams.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-medium mb-1">No live streams</p>
            <p className="text-sm text-muted-foreground mb-4">
              Be the first to go live!
            </p>
            <Button
              onClick={() => setShowStartModal(true)}
              className="rounded-full text-white"
              style={{ background: "var(--gradient-live)" }}
            >
              <Video className="w-4 h-4 mr-2" />
              Go Live
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {streams.map((stream) => (
              <motion.button
                key={stream.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setViewingStreamId(stream.id)}
                className="w-full card-modern p-4 flex items-center gap-4 text-left"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center overflow-hidden">
                    <Video className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="absolute -top-1 -left-1 live-badge text-[8px] px-1.5 py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    LIVE
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{stream.title || "Untitled"}</p>
                  <p className="text-sm text-muted-foreground">
                    {(stream as any).hostProfile?.display_name || "Unknown"}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {stream.viewer_count} watching
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Coins className="w-3 h-3 text-gold" />
                      {stream.total_gifts_received}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* Start Stream Modal */}
      <StartStreamModal
        isOpen={showStartModal}
        onClose={() => setShowStartModal(false)}
        onStart={handleStartStream}
        isLoading={isStarting}
      />
    </div>
  );
};

export default Live;
