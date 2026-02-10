import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface CallSignal {
  id: string;
  caller_id: string;
  receiver_id: string;
  match_id: string;
  call_type: "audio" | "video";
  status: "ringing" | "answered" | "declined" | "missed" | "ended";
  caller_name?: string;
  caller_photo?: string;
}

interface UseCallSignalingReturn {
  incomingCall: CallSignal | null;
  outgoingCall: CallSignal | null;
  initiateCall: (receiverId: string, matchId: string, callType: "audio" | "video") => Promise<void>;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;
  isCallActive: boolean;
}

export function useCallSignaling(): UseCallSignalingReturn {
  const { user } = useAuth();
  const [incomingCall, setIncomingCall] = useState<CallSignal | null>(null);
  const [outgoingCall, setOutgoingCall] = useState<CallSignal | null>(null);
  const channelRef = useRef<any>(null);

  const isCallActive = !!(incomingCall?.status === "answered" || outgoingCall?.status === "answered");

  // Set up real-time channel for call signaling
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase.channel(`calls:${user.id}`)
      .on("broadcast", { event: "incoming_call" }, (payload) => {
        const callData = payload.payload as CallSignal;
        if (callData.receiver_id === user.id && callData.status === "ringing") {
          setIncomingCall(callData);
        }
      })
      .on("broadcast", { event: "call_answered" }, (payload) => {
        const callData = payload.payload as CallSignal;
        if (callData.caller_id === user.id) {
          setOutgoingCall((prev) => prev ? { ...prev, status: "answered" } : null);
        }
      })
      .on("broadcast", { event: "call_declined" }, (payload) => {
        const callData = payload.payload as CallSignal;
        if (callData.caller_id === user.id) {
          setOutgoingCall(null);
        }
      })
      .on("broadcast", { event: "call_ended" }, () => {
        setIncomingCall(null);
        setOutgoingCall(null);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [user?.id]);

  const initiateCall = useCallback(async (receiverId: string, matchId: string, callType: "audio" | "video") => {
    if (!user?.id) return;

    const callSignal: CallSignal = {
      id: crypto.randomUUID(),
      caller_id: user.id,
      receiver_id: receiverId,
      match_id: matchId,
      call_type: callType,
      status: "ringing",
    };

    setOutgoingCall(callSignal);

    // Broadcast to receiver's channel
    const receiverChannel = supabase.channel(`calls:${receiverId}`);
    await receiverChannel.subscribe();
    await receiverChannel.send({
      type: "broadcast",
      event: "incoming_call",
      payload: callSignal,
    });
    receiverChannel.unsubscribe();

    // Log the call
    await supabase.from("call_logs").insert({
      caller_id: user.id,
      receiver_id: receiverId,
      match_id: matchId,
      call_type: callType,
      status: "ringing",
      started_at: new Date().toISOString(),
    });
  }, [user?.id]);

  const acceptCall = useCallback(async () => {
    if (!incomingCall || !user?.id) return;

    const updatedCall = { ...incomingCall, status: "answered" as const };
    setIncomingCall(updatedCall);

    // Notify caller
    const callerChannel = supabase.channel(`calls:${incomingCall.caller_id}`);
    await callerChannel.subscribe();
    await callerChannel.send({
      type: "broadcast",
      event: "call_answered",
      payload: updatedCall,
    });
    callerChannel.unsubscribe();

    // Update call log
    await supabase
      .from("call_logs")
      .update({ status: "answered", answered_at: new Date().toISOString() })
      .eq("caller_id", incomingCall.caller_id)
      .eq("receiver_id", user.id)
      .eq("status", "ringing");
  }, [incomingCall, user?.id]);

  const declineCall = useCallback(async () => {
    if (!incomingCall || !user?.id) return;

    // Notify caller
    const callerChannel = supabase.channel(`calls:${incomingCall.caller_id}`);
    await callerChannel.subscribe();
    await callerChannel.send({
      type: "broadcast",
      event: "call_declined",
      payload: { ...incomingCall, status: "declined" },
    });
    callerChannel.unsubscribe();

    // Update call log
    await supabase
      .from("call_logs")
      .update({ status: "declined", ended_at: new Date().toISOString() })
      .eq("caller_id", incomingCall.caller_id)
      .eq("receiver_id", user.id)
      .eq("status", "ringing");

    setIncomingCall(null);
  }, [incomingCall, user?.id]);

  const endCall = useCallback(async () => {
    const activeCall = incomingCall || outgoingCall;
    if (!activeCall || !user?.id) return;

    const otherUserId = activeCall.caller_id === user.id 
      ? activeCall.receiver_id 
      : activeCall.caller_id;

    // Notify other party
    const otherChannel = supabase.channel(`calls:${otherUserId}`);
    await otherChannel.subscribe();
    await otherChannel.send({
      type: "broadcast",
      event: "call_ended",
      payload: { ...activeCall, status: "ended" },
    });
    otherChannel.unsubscribe();

    // Update call log
    await supabase
      .from("call_logs")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", activeCall.id);

    setIncomingCall(null);
    setOutgoingCall(null);
  }, [incomingCall, outgoingCall, user?.id]);

  return {
    incomingCall,
    outgoingCall,
    initiateCall,
    acceptCall,
    declineCall,
    endCall,
    isCallActive,
  };
}
