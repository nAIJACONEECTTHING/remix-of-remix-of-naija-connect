import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Phone, 
  PhoneOff, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  RotateCcw,
  Maximize2,
  Minimize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface VideoChatProps {
  matchId: string;
  otherUser: {
    user_id: string;
    display_name: string;
    photo_url: string | null;
  };
  onEnd: () => void;
  isVideoCall?: boolean;
}

// Free STUN servers for NAT traversal
const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun.stunprotocol.org:3478" },
  ],
};

type CallState = "connecting" | "ringing" | "connected" | "ended";

export function VideoChat({ matchId, otherUser, onEnd, isVideoCall = true }: VideoChatProps) {
  const { toast } = useToast();
  const [callState, setCallState] = useState<CallState>("connecting");
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(isVideoCall);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize WebRTC connection
  const initializeCall = useCallback(async () => {
    try {
      // Get local media stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isVideoCall,
        audio: true,
      });
      
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Create peer connection
      const pc = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionRef.current = pc;

      // Add local stream tracks to peer connection
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      // Handle incoming tracks
      pc.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0];
          setCallState("connected");
          startTimer();
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          // In a real app, send this to signaling server
          console.log("ICE candidate:", event.candidate);
        }
      };

      // Handle connection state changes
      pc.onconnectionstatechange = () => {
        console.log("Connection state:", pc.connectionState);
        if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
          endCall();
        }
      };

      // Simulate connection after 2 seconds (demo mode)
      setTimeout(() => {
        setCallState("ringing");
        // Simulate call being answered after another 2 seconds
        setTimeout(() => {
          setCallState("connected");
          startTimer();
        }, 2000);
      }, 1000);

    } catch (error) {
      console.error("Failed to initialize call:", error);
      toast({
        title: "Call failed",
        description: "Could not access camera/microphone",
        variant: "destructive",
      });
      onEnd();
    }
  }, [isVideoCall, onEnd, toast]);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !isVideoEnabled;
      });
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const switchCamera = async () => {
    try {
      const currentTrack = localStreamRef.current?.getVideoTracks()[0];
      if (!currentTrack) return;

      const constraints = currentTrack.getConstraints();
      const facingMode = (constraints.facingMode as string) === "user" ? "environment" : "user";

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: true,
      });

      // Replace the video track
      const newVideoTrack = newStream.getVideoTracks()[0];
      if (peerConnectionRef.current) {
        const sender = peerConnectionRef.current.getSenders().find(
          (s) => s.track?.kind === "video"
        );
        if (sender) {
          sender.replaceTrack(newVideoTrack);
        }
      }

      // Update local preview
      localStreamRef.current?.getVideoTracks().forEach((track) => track.stop());
      localStreamRef.current = newStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = newStream;
      }
    } catch (error) {
      console.error("Failed to switch camera:", error);
    }
  };

  const endCall = useCallback(() => {
    // Stop timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Stop local stream
    localStreamRef.current?.getTracks().forEach((track) => track.stop());

    // Close peer connection
    peerConnectionRef.current?.close();

    setCallState("ended");
    onEnd();
  }, [onEnd]);

  useEffect(() => {
    initializeCall();
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      peerConnectionRef.current?.close();
    };
  }, [initializeCall]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 bg-black z-[200] flex flex-col ${
        isFullscreen ? "" : "p-4"
      }`}
    >
      {/* Remote Video (Full Screen) */}
      <div className="flex-1 relative bg-gray-900 rounded-2xl overflow-hidden">
        {callState === "connected" && isVideoCall ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <img
              src={otherUser.photo_url || "/placeholder.svg"}
              alt={otherUser.display_name}
              className="w-32 h-32 rounded-full object-cover mb-4 ring-4 ring-white/20"
            />
            <h2 className="text-2xl font-bold text-white mb-2">{otherUser.display_name}</h2>
            <p className="text-white/60">
              {callState === "connecting" && "Connecting..."}
              {callState === "ringing" && "Ringing..."}
              {callState === "connected" && "Audio call connected"}
            </p>
          </div>
        )}

        {/* Call Duration */}
        {callState === "connected" && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/50 backdrop-blur-sm rounded-full">
            <span className="text-white font-mono">{formatDuration(callDuration)}</span>
          </div>
        )}

        {/* Local Video (PIP) */}
        {isVideoCall && isVideoEnabled && (
          <div className="absolute top-4 right-4 w-28 h-40 rounded-xl overflow-hidden shadow-lg ring-2 ring-white/20">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover mirror"
            />
          </div>
        )}

        {/* Fullscreen toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="absolute top-4 left-4 text-white hover:bg-white/20"
        >
          {isFullscreen ? (
            <Minimize2 className="h-5 w-5" />
          ) : (
            <Maximize2 className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Controls */}
      <div className="py-6 px-4">
        <div className="flex items-center justify-center gap-4">
          {/* Mute */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleMute}
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isMuted ? "bg-red-500" : "bg-white/10"
            }`}
          >
            {isMuted ? (
              <MicOff className="h-6 w-6 text-white" />
            ) : (
              <Mic className="h-6 w-6 text-white" />
            )}
          </motion.button>

          {/* Video Toggle */}
          {isVideoCall && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleVideo}
              className={`w-14 h-14 rounded-full flex items-center justify-center ${
                !isVideoEnabled ? "bg-red-500" : "bg-white/10"
              }`}
            >
              {isVideoEnabled ? (
                <Video className="h-6 w-6 text-white" />
              ) : (
                <VideoOff className="h-6 w-6 text-white" />
              )}
            </motion.button>
          )}

          {/* Switch Camera */}
          {isVideoCall && isVideoEnabled && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={switchCamera}
              className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center"
            >
              <RotateCcw className="h-6 w-6 text-white" />
            </motion.button>
          )}

          {/* End Call */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={endCall}
            className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center"
          >
            <PhoneOff className="h-7 w-7 text-white" />
          </motion.button>
        </div>
      </div>

      <style>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </motion.div>
  );
}
