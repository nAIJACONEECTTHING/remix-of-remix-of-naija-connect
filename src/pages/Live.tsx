import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Video, 
  Users, 
  Coins, 
  ChevronRight,
  Sparkles,
  TrendingUp,
  Star,
  Crown,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLiveStreams, useLiveStream } from "@/hooks/useLiveStream";
import { StartStreamModal } from "@/components/streaming/StartStreamModal";
import { LiveStreamViewer } from "@/components/streaming/LiveStreamViewer";
import { HostStreamView } from "@/components/streaming/HostStreamView";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useCredits } from "@/hooks/useEarnings";

const STREAM_CATEGORIES = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "dating", label: "Dating", icon: Star },
  { id: "casual", label: "Casual", icon: Users },
  { id: "entertainment", label: "Entertainment", icon: Crown },
];

const Live = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { streams, isLoading } = useLiveStreams();
  const { startStream, isLoading: isStarting } = useLiveStream();
  const { data: credits } = useCredits();

  const [showStartModal, setShowStartModal] = useState(false);
  const [viewingStreamId, setViewingStreamId] = useState<string | null>(null);
  const [hostingStreamId, setHostingStreamId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const isVerified = profile?.is_verified || profile?.verification_status === "verified";

  const handleStartStream = async (title: string) => {
    const stream = await startStream(title);
    if (stream) {
      setShowStartModal(false);
      setHostingStreamId(stream.id);
    }
  };

  const handleGoLive = () => {
    if (!isVerified) {
      // Show verification required message
      return;
    }
    setShowStartModal(true);
  };

  // Filter streams by category
  const filteredStreams = selectedCategory === "all" 
    ? streams 
    : streams.filter((s: any) => s.category === selectedCategory);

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
          onClick={handleGoLive}
          className="rounded-full text-white"
          style={{ background: "var(--gradient-live)" }}
          disabled={!isVerified}
        >
          <Video className="w-4 h-4 mr-2" />
          Go Live
        </Button>
      </div>

      {/* Verification notice */}
      {!isVerified && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-2xl bg-warning/10 border border-warning/20"
        >
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-warning mt-0.5" />
            <div>
              <p className="font-semibold text-warning">Verification Required</p>
              <p className="text-sm text-muted-foreground mt-1">
                Only verified users (18+) can go live. Complete verification to start streaming.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2 border-warning text-warning hover:bg-warning/10"
                onClick={() => window.location.href = "/verification"}
              >
                Verify Now
              </Button>
            </div>
          </div>
        </motion.div>
      )}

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
              <p className="text-2xl font-bold">₦{(credits?.lifetimeEarned || 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Your earnings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 scrollbar-hide">
        {STREAM_CATEGORIES.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? "default" : "outline"}
            size="sm"
            className="rounded-full whitespace-nowrap"
            onClick={() => setSelectedCategory(cat.id)}
          >
            <cat.icon className="w-4 h-4 mr-1.5" />
            {cat.label}
          </Button>
        ))}
      </div>

      {/* Featured section */}
      {filteredStreams.length > 0 && (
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
            onClick={() => setViewingStreamId(filteredStreams[0].id)}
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
                {filteredStreams[0].viewer_count}
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-white font-semibold text-lg">{filteredStreams[0].title || "Untitled Stream"}</p>
                {(filteredStreams[0] as any).hostProfile?.is_verified && (
                  <Badge variant="secondary" className="bg-primary/20 text-primary text-xs">
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-white/70 text-sm">
                {(filteredStreams[0] as any).hostProfile?.display_name || "Unknown"}
              </p>
            </div>
          </motion.button>
        </section>
      )}

      {/* All live streams */}
      <section>
        <div className="section-header">
          <h2 className="section-title">All Live Streams</h2>
          <span className="text-sm text-muted-foreground">{filteredStreams.length} live</span>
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
        ) : filteredStreams.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-medium mb-1">No live streams</p>
            <p className="text-sm text-muted-foreground mb-4">
              {isVerified ? "Be the first to go live!" : "Verify your account to start streaming"}
            </p>
            {isVerified ? (
              <Button
                onClick={() => setShowStartModal(true)}
                className="rounded-full text-white"
                style={{ background: "var(--gradient-live)" }}
              >
                <Video className="w-4 h-4 mr-2" />
                Go Live
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => window.location.href = "/verification"}
              >
                <Shield className="w-4 h-4 mr-2" />
                Get Verified
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStreams.map((stream) => (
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
                  <div className="flex items-center gap-2">
                    <p className="font-semibold truncate">{stream.title || "Untitled"}</p>
                    {(stream as any).hostProfile?.is_verified && (
                      <Shield className="w-4 h-4 text-primary shrink-0" />
                    )}
                  </div>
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

      {/* Earnings info */}
      <section className="mt-6 mb-8">
        <div className="card-modern p-4 bg-gradient-to-r from-gold/10 to-primary/10 border-gold/20">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
              <Crown className="w-5 h-5 text-gold" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Earn from streaming!</p>
              <p className="text-sm text-muted-foreground mt-1">
                Receive virtual gifts from viewers and earn 70% of their value. Withdraw to your bank anytime.
              </p>
            </div>
          </div>
        </div>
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
