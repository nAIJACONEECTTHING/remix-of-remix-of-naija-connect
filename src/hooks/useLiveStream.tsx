import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type LiveStream = Tables<"live_streams">;
type StreamGift = Tables<"stream_gifts">;

interface GiftWithSender extends StreamGift {
  senderName?: string;
}

export const useLiveStream = (streamId?: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stream, setStream] = useState<LiveStream | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [latestGift, setLatestGift] = useState<GiftWithSender | null>(null);
  const [userCredits, setUserCredits] = useState(0);

  // Fetch user credits
  useEffect(() => {
    if (!user) return;

    const fetchCredits = async () => {
      const { data } = await supabase
        .from("credits")
        .select("balance")
        .eq("user_id", user.id)
        .single();
      
      if (data) {
        setUserCredits(data.balance || 0);
      }
    };

    fetchCredits();
  }, [user]);

  // Fetch stream data
  useEffect(() => {
    if (!streamId) return;

    const fetchStream = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("live_streams")
        .select("*")
        .eq("id", streamId)
        .single();

      if (error) {
        console.error("Error fetching stream:", error);
      } else {
        setStream(data);
        setViewerCount(data.viewer_count || 0);
      }
      setIsLoading(false);
    };

    fetchStream();
  }, [streamId]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!streamId) return;

    // Subscribe to stream updates
    const streamChannel = supabase
      .channel(`stream-${streamId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "live_streams",
          filter: `id=eq.${streamId}`,
        },
        (payload) => {
          setStream(payload.new as LiveStream);
          setViewerCount((payload.new as LiveStream).viewer_count || 0);
        }
      )
      .subscribe();

    // Subscribe to gifts
    const giftChannel = supabase
      .channel(`gifts-${streamId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "stream_gifts",
          filter: `stream_id=eq.${streamId}`,
        },
        async (payload) => {
          const gift = payload.new as StreamGift;
          
          // Fetch sender name
          const { data: profile } = await supabase
            .from("profiles")
            .select("display_name")
            .eq("user_id", gift.sender_id)
            .single();

          setLatestGift({
            ...gift,
            senderName: profile?.display_name || "Someone",
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(streamChannel);
      supabase.removeChannel(giftChannel);
    };
  }, [streamId]);

  // Join stream as viewer
  const joinStream = useCallback(async () => {
    if (!user || !streamId) return;

    await supabase.from("stream_viewers").insert({
      stream_id: streamId,
      viewer_id: user.id,
    });

    // Increment viewer count using direct update
    await supabase
      .from("live_streams")
      .update({ viewer_count: (stream?.viewer_count || 0) + 1 })
      .eq("id", streamId);
  }, [user, streamId, stream?.viewer_count]);

  // Leave stream
  const leaveStream = useCallback(async () => {
    if (!user || !streamId) return;

    await supabase
      .from("stream_viewers")
      .update({ left_at: new Date().toISOString() })
      .eq("stream_id", streamId)
      .eq("viewer_id", user.id)
      .is("left_at", null);

    // Decrement viewer count using direct update
    const currentCount = stream?.viewer_count || 0;
    await supabase
      .from("live_streams")
      .update({ viewer_count: Math.max(0, currentCount - 1) })
      .eq("id", streamId);
  }, [user, streamId]);

  // Start a new stream
  const startStream = useCallback(async (title: string) => {
    if (!user) return null;

    setIsLoading(true);
    const { data, error } = await supabase
      .from("live_streams")
      .insert({
        host_id: user.id,
        title,
        status: "live",
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to start stream",
        variant: "destructive",
      });
      setIsLoading(false);
      return null;
    }

    setStream(data);
    setIsLoading(false);
    return data;
  }, [user, toast]);

  // End stream
  const endStream = useCallback(async () => {
    if (!streamId) return;

    await supabase
      .from("live_streams")
      .update({
        status: "ended",
        ended_at: new Date().toISOString(),
      })
      .eq("id", streamId);

    setStream(null);
  }, [streamId]);

  // Auto-end stream on browser close (host only)
  useEffect(() => {
    if (!streamId || !user || stream?.host_id !== user.id) return;
    const handleUnload = () => {
      navigator.sendBeacon?.(
        `https://qbvihwwenwpikxxbezmm.supabase.co/rest/v1/live_streams?id=eq.${streamId}`,
        JSON.stringify({ status: "ended", ended_at: new Date().toISOString() })
      );
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [streamId, user, stream?.host_id]);

  // Send a gift
  const sendGift = useCallback(async (giftType: string, creditValue: number) => {
    if (!user || !streamId) return false;

    // First, check if user has enough credits
    if (userCredits < creditValue) {
      toast({
        title: "Insufficient credits",
        description: "You don't have enough credits to send this gift.",
        variant: "destructive",
      });
      return false;
    }

    // Spend credits
    const { data: spendResult } = await supabase.rpc("spend_credits", {
      _user_id: user.id,
      _amount: creditValue,
      _description: `Gift sent: ${giftType}`,
      _reference_id: streamId,
    });

    if (!spendResult) {
      toast({
        title: "Error",
        description: "Failed to process gift. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    // Insert the gift
    const { error } = await supabase.from("stream_gifts").insert({
      stream_id: streamId,
      sender_id: user.id,
      gift_type: giftType,
      credit_value: creditValue,
    });

    if (error) {
      console.error("Error sending gift:", error);
      return false;
    }

    // Update local credits
    setUserCredits((prev) => prev - creditValue);

    toast({
      title: "Gift sent! 🎁",
      description: `You sent a ${giftType}!`,
    });

    return true;
  }, [user, streamId, userCredits, toast]);

  // Clear latest gift (after animation completes)
  const clearLatestGift = useCallback(() => {
    setLatestGift(null);
  }, []);

  return {
    stream,
    viewerCount,
    isLoading,
    latestGift,
    userCredits,
    joinStream,
    leaveStream,
    startStream,
    endStream,
    sendGift,
    clearLatestGift,
  };
};

// Hook to fetch all live streams
export const useLiveStreams = () => {
  const [streams, setStreams] = useState<(LiveStream & { hostProfile?: { display_name: string; } })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStreams = useCallback(async () => {
    const { data, error } = await supabase
      .from("live_streams")
      .select("*")
      .eq("status", "live")
      .order("viewer_count", { ascending: false });

    if (error) {
      console.error("Error fetching streams:", error);
    } else {
      const streamData = (data || []).filter(s => {
        // Filter out stale streams (older than 12 hours)
        if (s.started_at) {
          const age = Date.now() - new Date(s.started_at).getTime();
          if (age > 12 * 60 * 60 * 1000) return false;
        }
        return true;
      });
      const hostIds = [...new Set(streamData.map(s => s.host_id))];
      const { data: profiles } = await supabase.from("profiles").select("user_id, display_name").in("user_id", hostIds.length > 0 ? hostIds : ["none"]);
      const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));
      const transformedStreams = streamData.map(stream => ({
        ...stream,
        hostProfile: profileMap.get(stream.host_id) ? { display_name: profileMap.get(stream.host_id)!.display_name } : undefined,
      }));
      setStreams(transformedStreams);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchStreams();

    const channel = supabase
      .channel("live-streams")
      .on("postgres_changes", { event: "*", schema: "public", table: "live_streams" }, () => {
        fetchStreams();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchStreams]);

  return { streams, isLoading, refetch: fetchStreams };
};
