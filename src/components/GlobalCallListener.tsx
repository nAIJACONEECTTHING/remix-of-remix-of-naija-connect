import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { IncomingCall } from "@/components/chat/IncomingCall";
import { VideoChat } from "@/components/VideoChat";

interface IncomingCallData {
  caller_id: string;
  caller_name: string;
  caller_photo?: string;
  match_id: string;
  call_type: "video" | "audio";
}

export function GlobalCallListener() {
  const { user } = useAuth();
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [activeCall, setActiveCall] = useState<IncomingCallData | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    // Subscribe to incoming calls for this user
    const channel = supabase.channel(`incoming-calls:${user.id}`)
      .on("broadcast", { event: "incoming_call" }, async (payload) => {
        const callData = payload.payload as IncomingCallData;
        
        // Fetch caller details
        const { data: callerProfile } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("user_id", callData.caller_id)
          .single();

        const { data: callerPhoto } = await supabase
          .from("user_photos")
          .select("photo_url")
          .eq("user_id", callData.caller_id)
          .eq("is_primary", true)
          .single();

        setIncomingCall({
          ...callData,
          caller_name: callerProfile?.display_name || "Unknown",
          caller_photo: callerPhoto?.photo_url,
        });
      })
      .on("broadcast", { event: "call_ended" }, () => {
        setIncomingCall(null);
        setActiveCall(null);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user?.id]);

  const handleAcceptCall = () => {
    if (incomingCall) {
      setActiveCall(incomingCall);
      setIncomingCall(null);
    }
  };

  const handleDeclineCall = async () => {
    if (incomingCall) {
      // Notify caller of decline
      const callerChannel = supabase.channel(`incoming-calls:${incomingCall.caller_id}`);
      await callerChannel.subscribe();
      await callerChannel.send({
        type: "broadcast",
        event: "call_declined",
        payload: { declined_by: user?.id }
      });
      callerChannel.unsubscribe();
      
      setIncomingCall(null);
    }
  };

  const handleEndCall = () => {
    setActiveCall(null);
  };

  return (
    <>
      <AnimatePresence>
        {incomingCall && !activeCall && (
          <IncomingCall
            caller={{
              display_name: incomingCall.caller_name,
              photo_url: incomingCall.caller_photo || null,
            }}
            isVideoCall={incomingCall.call_type === "video"}
            onAccept={handleAcceptCall}
            onDecline={handleDeclineCall}
          />
        )}
      </AnimatePresence>

      {activeCall && (
        <VideoChat
          matchId={activeCall.match_id}
          otherUser={{
            user_id: activeCall.caller_id,
            display_name: activeCall.caller_name,
            photo_url: activeCall.caller_photo || null,
          }}
          onEnd={handleEndCall}
          isVideoCall={activeCall.call_type === "video"}
          isIncoming={true}
        />
      )}
    </>
  );
}
