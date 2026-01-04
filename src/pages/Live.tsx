import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  Radio, 
  Gift, 
  Heart, 
  MessageCircle, 
  Users, 
  Loader2, 
  X,
  Video,
  ChevronLeft,
  Send,
  Sparkles,
  Crown,
  Diamond,
  Gem,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface LiveStream {
  id: string;
  user_id: string;
  display_name: string;
  photo_url: string | null;
  viewer_count: number;
  is_live: boolean;
  title?: string;
}

interface VirtualGift {
  id: string;
  name: string;
  icon: React.ReactNode;
  price: number;
  animation: string;
}

const gifts: VirtualGift[] = [
  { id: "heart", name: "Heart", icon: <Heart className="h-6 w-6 text-red-500 fill-red-500" />, price: 10, animation: "heart" },
  { id: "star", name: "Star", icon: <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />, price: 50, animation: "star" },
  { id: "gem", name: "Gem", icon: <Gem className="h-6 w-6 text-purple-500" />, price: 100, animation: "gem" },
  { id: "diamond", name: "Diamond", icon: <Diamond className="h-6 w-6 text-cyan-400" />, price: 500, animation: "diamond" },
  { id: "crown", name: "Crown", icon: <Crown className="h-6 w-6 text-yellow-400" />, price: 1000, animation: "crown" },
  { id: "sparkle", name: "Sparkle", icon: <Sparkles className="h-6 w-6 text-pink-400" />, price: 200, animation: "sparkle" },
];

const Live = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showGiftPanel, setShowGiftPanel] = useState(false);
  const [message, setMessage] = useState("");
  const [floatingGifts, setFloatingGifts] = useState<{ id: number; gift: VirtualGift; x: number }[]>([]);

  // Fetch live streams (mock data for now)
  useEffect(() => {
    const fetchLiveStreams = async () => {
      setIsLoading(true);
      
      // Mock live streams - in production, fetch from Supabase
      const mockStreams: LiveStream[] = [
        {
          id: "1",
          user_id: "user1",
          display_name: "Amara",
          photo_url: "/placeholder.svg",
          viewer_count: 234,
          is_live: true,
          title: "Let's chat! 💕"
        },
        {
          id: "2",
          user_id: "user2",
          display_name: "Chidi",
          photo_url: "/placeholder.svg",
          viewer_count: 156,
          is_live: true,
          title: "Night vibes 🌙"
        },
        {
          id: "3",
          user_id: "user3",
          display_name: "Ngozi",
          photo_url: "/placeholder.svg",
          viewer_count: 89,
          is_live: true,
          title: "Ask me anything!"
        },
        {
          id: "4",
          user_id: "user4",
          display_name: "Emeka",
          photo_url: "/placeholder.svg",
          viewer_count: 312,
          is_live: true,
          title: "Music & chill 🎵"
        },
      ];
      
      setLiveStreams(mockStreams);
      setIsLoading(false);
    };

    fetchLiveStreams();
  }, []);

  const handleSendGift = async (gift: VirtualGift) => {
    if (!activeStream || !user) return;

    // Create floating gift animation
    const newGift = {
      id: Date.now(),
      gift,
      x: Math.random() * 60 + 20, // Random x position 20-80%
    };
    setFloatingGifts(prev => [...prev, newGift]);

    // Remove after animation
    setTimeout(() => {
      setFloatingGifts(prev => prev.filter(g => g.id !== newGift.id));
    }, 3000);

    // Save gift to database
    try {
      await supabase.from("virtual_gifts").insert({
        sender_id: user.id,
        receiver_id: activeStream.user_id,
        gift_type: gift.id,
        message: null,
      });

      toast({
        title: `${gift.name} sent!`,
        description: `You sent a ${gift.name} to ${activeStream.display_name}`,
      });
    } catch (error) {
      console.error("Error sending gift:", error);
    }

    setShowGiftPanel(false);
  };

  const handleGoLive = () => {
    toast({
      title: "Going Live Soon!",
      description: "Live streaming feature coming soon. Stay tuned!",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background pb-24">
        <Loader2 className="h-12 w-12 animate-spin text-[hsl(0,90%,55%)]" />
        <p className="mt-4 text-muted-foreground">Loading live streams...</p>
      </div>
    );
  }

  // Watching a stream
  if (activeStream) {
    return (
      <div className="min-h-screen bg-background relative pb-24">
        {/* Video/Stream Area */}
        <div className="relative h-[70vh] bg-gradient-to-b from-muted to-background">
          <img
            src={activeStream.photo_url || "/placeholder.svg"}
            alt={activeStream.display_name}
            className="w-full h-full object-cover"
          />
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

          {/* Floating Gifts Animation */}
          <AnimatePresence>
            {floatingGifts.map((fg) => (
              <motion.div
                key={fg.id}
                initial={{ y: "100%", x: `${fg.x}%`, scale: 0, opacity: 0 }}
                animate={{ y: "-100%", scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 2.5, ease: "easeOut" }}
                className="absolute bottom-0 gift-float"
                style={{ left: `${fg.x}%` }}
              >
                <div className="w-16 h-16 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center">
                  {fg.gift.icon}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Header */}
          <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 pt-safe">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setActiveStream(null)}
              className="rounded-full bg-background/50 backdrop-blur-sm"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2">
              <div className="live-badge">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </div>
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-background/50 backdrop-blur-sm">
                <Users className="h-4 w-4 text-foreground" />
                <span className="text-sm font-medium">{activeStream.viewer_count}</span>
              </div>
            </div>
          </div>

          {/* Streamer Info */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="avatar-ring-live">
                <img
                  src={activeStream.photo_url || "/placeholder.svg"}
                  alt={activeStream.display_name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{activeStream.display_name}</h3>
                <p className="text-sm text-muted-foreground">{activeStream.title}</p>
              </div>
              <Button variant="hero" size="sm" className="ml-auto">
                Follow
              </Button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 flex items-center gap-3">
          <Input
            placeholder="Say something..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 rounded-full bg-muted border-border"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowGiftPanel(true)}
            className="rounded-full"
          >
            <Gift className="h-5 w-5 text-primary" />
          </Button>
          <Button variant="hero" size="icon" className="rounded-full">
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Gift Panel */}
        <AnimatePresence>
          {showGiftPanel && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-3xl p-4 z-50"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Send a Gift</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowGiftPanel(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {gifts.map((gift) => (
                  <button
                    key={gift.id}
                    onClick={() => handleSendGift(gift)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-muted hover:bg-muted/80 transition-colors haptic"
                  >
                    {gift.icon}
                    <span className="text-sm font-medium text-foreground">{gift.name}</span>
                    <span className="text-xs text-primary">{gift.price} coins</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Live Streams Grid
  return (
    <div className="min-h-screen flex flex-col bg-background pb-24">
      {/* Header */}
      <header className="px-4 py-6 pt-safe">
        <div className="flex items-center justify-between mb-2">
          <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="relative">
              <Radio className="h-8 w-8 text-[hsl(0,90%,55%)]" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[hsl(0,90%,55%)] animate-pulse" />
            </div>
            Live
          </h1>
          <Button
            variant="hero"
            size="sm"
            onClick={handleGoLive}
            className="gap-2"
          >
            <Video className="h-4 w-4" />
            Go Live
          </Button>
        </div>
        <p className="text-muted-foreground">
          Watch live streams & send virtual gifts
        </p>
      </header>

      {/* Live Streams Grid */}
      {liveStreams.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
            <Radio className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">No live streams</h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Be the first to go live and connect with your audience!
          </p>
        </div>
      ) : (
        <div className="flex-1 px-4">
          <div className="grid grid-cols-2 gap-3">
            {liveStreams.map((stream, index) => (
              <motion.button
                key={stream.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setActiveStream(stream)}
                className="relative aspect-[3/4] rounded-2xl overflow-hidden group"
              >
                <img
                  src={stream.photo_url || "/placeholder.svg"}
                  alt={stream.display_name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

                {/* Live Badge */}
                <div className="absolute top-3 left-3 live-badge">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  LIVE
                </div>

                {/* Viewer Count */}
                <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-background/60 backdrop-blur-sm">
                  <Users className="h-3 w-3 text-foreground" />
                  <span className="text-xs font-medium">{stream.viewer_count}</span>
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="avatar-ring-live">
                      <img
                        src={stream.photo_url || "/placeholder.svg"}
                        alt={stream.display_name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    </div>
                    <span className="font-semibold text-foreground text-sm">
                      {stream.display_name}
                    </span>
                  </div>
                  {stream.title && (
                    <p className="text-xs text-muted-foreground truncate">
                      {stream.title}
                    </p>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Live;
