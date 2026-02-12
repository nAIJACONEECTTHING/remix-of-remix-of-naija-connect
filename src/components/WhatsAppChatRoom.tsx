import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, Phone, Video, Image, Mic, 
  Loader2, Smile, Paperclip, MapPin, Camera, X, Check, CheckCheck,
  Play, Pause, Eye, Clock, Sparkles, Upload, Gift
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMessages, useSendMessage, Message } from "@/hooks/useMessages";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { VoiceNoteRecorder, VoiceNotePlayer } from "@/components/VoiceNote";
import { VideoChat } from "@/components/VideoChat";
import { AIIcebreakerPanel } from "@/components/AIIcebreakerPanel";
import { useProfile } from "@/hooks/useProfile";
import { GifPicker } from "@/components/chat/GifPicker";
import { MediaPreview } from "@/components/chat/MediaPreview";
import { LocationShareModal, LocationMessage } from "@/components/chat/LocationShare";
import { ChatHeaderMenu } from "@/components/chat/ChatHeaderMenu";
import { VirtualGiftModal } from "@/components/VirtualGiftModal";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useVoiceNoteUpload } from "@/hooks/useVoiceNoteUpload";
import { useToast } from "@/hooks/use-toast";
import { useAIPreferences } from "@/hooks/useAIPreferences";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { formatLastSeen, isOnline } from "@/hooks/useLastSeen";
import { useUserPresence } from "@/hooks/usePresence";

interface WhatsAppChatRoomProps {
  matchId: string;
  otherUser: {
    user_id: string;
    display_name: string;
    photo_url: string | null;
    bio?: string;
    occupation?: string;
    interests?: { id: string; name: string }[];
    last_active_at?: string;
  };
  onBack: () => void;
}

type AttachmentType = "photo" | "camera" | "location" | "gif" | null;

interface Gif {
  id: string;
  title: string;
  url: string;
  preview: string;
  width: number;
  height: number;
}

export function WhatsAppChatRoom({ matchId, otherUser, onBack }: WhatsAppChatRoomProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: myProfile } = useProfile();
  const { data: messages, isLoading } = useMessages(matchId);
  const sendMessage = useSendMessage();
  const { uploadImage, isUploading: isUploadingImage } = useImageUpload();
  const { uploadVoiceNote, isUploading: isUploadingVoice } = useVoiceNoteUpload();
  const { toast } = useToast();
  const { isAIEnabled } = useAIPreferences();
  const presence = useUserPresence(otherUser.user_id);
  
  const [newMessage, setNewMessage] = useState("");
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showAudioCall, setShowAudioCall] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showLocationShare, setShowLocationShare] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Online status
  const userIsOnline = presence?.is_online || isOnline(otherUser.last_active_at || null);
  const lastSeenText = presence?.last_seen 
    ? formatLastSeen(presence.last_seen) 
    : formatLastSeen(otherUser.last_active_at || null);

  // Clear chat handler
  const handleClearChat = async () => {
    if (!user?.id) return;
    
    const confirmed = window.confirm(`Are you sure you want to clear all messages with ${otherUser.display_name}?`);
    if (!confirmed) return;

    try {
      await supabase
        .from("messages")
        .delete()
        .eq("match_id", matchId);
      
      queryClient.invalidateQueries({ queryKey: ["messages", matchId] });
      toast({ title: "Chat cleared", description: "All messages have been deleted" });
    } catch (error) {
      toast({ title: "Failed to clear chat", variant: "destructive" });
    }
  };

  // Navigate to user profile
  const handleViewProfile = () => {
    navigate(`/encounters?user=${otherUser.user_id}`);
  };

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Simulate typing indicator from other user
  useEffect(() => {
    if (messages && messages.length > 0) {
      const timer = setTimeout(() => {
        if (Math.random() > 0.7) {
          setOtherUserTyping(true);
          setTimeout(() => setOtherUserTyping(false), 2000 + Math.random() * 2000);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [messages?.length]);

  const handleSend = async (content?: string) => {
    const messageContent = content || newMessage.trim();
    if (!messageContent || sendMessage.isPending) return;

    setNewMessage("");
    setIsTyping(false);

    try {
      await sendMessage.mutateAsync({
        matchId,
        content: messageContent,
      });
    } catch (error) {
      setNewMessage(messageContent);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  const handleVoiceSend = async (audioBlob: Blob, duration: number) => {
    console.log("handleVoiceSend called, blob size:", audioBlob.size, "duration:", duration);
    try {
      const url = await uploadVoiceNote(audioBlob, matchId);
      console.log("Voice upload result:", url);
      if (url) {
        await sendMessage.mutateAsync({
          matchId,
          content: `[VOICE] ${url} ${duration}`,
        });
        setShowVoiceRecorder(false);
        toast({ title: "Voice message sent" });
      } else {
        toast({
          title: "Failed to send voice note",
          description: "Upload returned no URL. Check storage bucket permissions.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Voice note send error:", error);
      toast({
        title: "Failed to send voice note",
        description: String(error),
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (file: File, caption: string = "", viewOnce: boolean = false) => {
    const isVideo = file.type.startsWith("video/");
    const folder = isVideo ? "chat-videos" : "chat-images";
    const url = await uploadImage(file, folder);
    if (url) {
      let messageContent: string;
      if (isVideo) {
        messageContent = caption ? `[VIDEO] ${url} ${caption}` : `[VIDEO] ${url}`;
      } else if (viewOnce) {
        messageContent = `[IMAGE_ONCE] ${url}`;
      } else {
        messageContent = caption ? `[IMAGE] ${url} ${caption}` : `[IMAGE] ${url}`;
      }
      await handleSend(messageContent);
      setShowAttachments(false);
      setMediaPreview(null);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Handle audio files - upload directly as voice/audio message
      if (file.type.startsWith("audio/")) {
        const maxAudioSize = 10 * 1024 * 1024;
        if (file.size > maxAudioSize) {
          toast({ title: "Audio too large", description: "Please select a file under 10MB", variant: "destructive" });
          return;
        }
        try {
          const url = await uploadVoiceNote(file, matchId);
          if (url) {
            const durationEstimate = Math.round(file.size / 16000); // rough estimate
            await handleSend(`[VOICE] ${url} ${durationEstimate}`);
            toast({ title: "Audio sent!" });
          }
        } catch (error) {
          toast({ title: "Failed to send audio", variant: "destructive" });
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      // Check if it's a video file
      if (file.type.startsWith("video/")) {
        const maxVideoSize = 10 * 1024 * 1024;
        if (file.size > maxVideoSize) {
          toast({ title: "Video too large", description: "Please select a video under 10MB", variant: "destructive" });
          return;
        }
      }
      
      // Show media preview for images and videos
      const previewUrl = URL.createObjectURL(file);
      setMediaPreview({ file, previewUrl });
      setShowAttachments(false);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleMediaSend = async (caption: string, viewOnce: boolean) => {
    if (mediaPreview) {
      await handleImageUpload(mediaPreview.file, caption, viewOnce);
    }
  };

  const handleCloseMediaPreview = () => {
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview.previewUrl);
      setMediaPreview(null);
    }
  };

  const handleSelectIcebreaker = (message: string) => {
    setNewMessage(message);
    setShowAIPanel(false);
    inputRef.current?.focus();
  };

  const handleGifSelect = async (gif: Gif) => {
    // Send GIF as a message with the GIF URL embedded
    await handleSend(`[GIF] ${gif.url}`);
    setShowGifPicker(false);
    setShowAttachments(false);
  };

  const handleLocationShare = async (latitude: number, longitude: number, duration: string) => {
    // Save to shared_locations table
    if (user?.id) {
      const expiresAt = duration === "indefinite" 
        ? null 
        : new Date(Date.now() + (duration === "1hr" ? 60 : 480) * 60 * 1000).toISOString();
      
      await supabase.from("shared_locations").insert({
        sender_id: user.id,
        recipient_id: otherUser.user_id,
        match_id: matchId,
        latitude,
        longitude,
        is_live: true,
        expires_at: expiresAt,
      });
    }
    
    // Send location message
    await handleSend(`[LOCATION] ${latitude},${longitude}`);
    setShowLocationShare(false);
  };

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  const formatDateHeader = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  };

  // Check if we need to show a date header
  const shouldShowDateHeader = (currentMsg: Message, prevMsg: Message | null) => {
    if (!prevMsg) return true;
    const currentDate = new Date(currentMsg.created_at).toDateString();
    const prevDate = new Date(prevMsg.created_at).toDateString();
    return currentDate !== prevDate;
  };

  // Check if message is a GIF, Image, Video, Voice note, or Location
  const isGifMessage = (content: string) => content.startsWith("[GIF]");
  const getGifUrl = (content: string) => content.replace("[GIF] ", "");
  
  const isImageMessage = (content: string) => content.startsWith("[IMAGE]") || content.startsWith("[IMAGE_ONCE]");
  const isViewOnceImage = (content: string) => content.startsWith("[IMAGE_ONCE]");
  const getImageUrl = (content: string) => {
    const cleaned = content.replace("[IMAGE_ONCE] ", "").replace("[IMAGE] ", "");
    return cleaned.split(" ")[0]; // Get just the URL, ignore caption
  };
  const getImageCaption = (content: string) => {
    const cleaned = content.replace("[IMAGE_ONCE] ", "").replace("[IMAGE] ", "");
    const parts = cleaned.split(" ");
    return parts.slice(1).join(" "); // Everything after the URL
  };
  
  const isVideoMessage = (content: string) => content.startsWith("[VIDEO]");
  const getVideoUrl = (content: string) => content.replace("[VIDEO] ", "").split(" ")[0];
  
  const isVoiceMessage = (content: string) => content.startsWith("[VOICE]");
  const parseVoiceMessage = (content: string) => {
    const parts = content.replace("[VOICE] ", "").split(" ");
    return { url: parts[0], duration: parseInt(parts[1] || "0", 10) };
  };
  
  const isLocationMessage = (content: string) => content.startsWith("[LOCATION]");
  const parseLocation = (content: string) => {
    const coords = content.replace("[LOCATION] ", "").split(",");
    return { lat: parseFloat(coords[0]), lng: parseFloat(coords[1]) };
  };
  
  // Link detection and rendering
  const renderMessageContent = (content: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = content.split(urlRegex);
    
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 underline break-all"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  // Media Preview View
  if (mediaPreview) {
    return (
      <MediaPreview
        file={mediaPreview.file}
        previewUrl={mediaPreview.previewUrl}
        onSend={handleMediaSend}
        onClose={handleCloseMediaPreview}
        isUploading={isUploadingImage}
        recipientName={otherUser.display_name}
      />
    );
  }

  // Video/Audio call views
  if (showVideoCall) {
    return (
      <VideoChat
        matchId={matchId}
        otherUser={otherUser}
        onEnd={() => setShowVideoCall(false)}
        isVideoCall={true}
      />
    );
  }

  if (showAudioCall) {
    return (
      <VideoChat
        matchId={matchId}
        otherUser={otherUser}
        onEnd={() => setShowAudioCall(false)}
        isVideoCall={false}
      />
    );
  }

  return (
    <div 
      className="fixed inset-0 bg-background z-[100] flex flex-col"
      style={{ height: "100dvh" }}
    >
      {/* Header */}
      <header 
        className="flex items-center gap-2 px-2 py-2 border-b border-border bg-background/95 backdrop-blur-xl"
        style={{ paddingTop: "max(0.5rem, env(safe-area-inset-top))" }}
      >
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0 h-9 w-9">
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer" onClick={handleViewProfile}>
          <div className="relative shrink-0">
            <img
              src={otherUser.photo_url || "/placeholder.svg"}
              alt={otherUser.display_name}
              className="w-10 h-10 rounded-full object-cover"
            />
            {userIsOnline ? (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-background" />
            ) : (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-muted-foreground rounded-full border-2 border-background" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-foreground truncate text-sm">{otherUser.display_name}</h2>
            <p className={`text-xs ${userIsOnline ? "text-success" : "text-muted-foreground"}`}>
              {otherUserTyping ? "typing..." : lastSeenText}
            </p>
          </div>
        </div>

        <div className="flex gap-0.5 shrink-0">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowGiftModal(true)}>
            <Gift className="h-5 w-5 text-amber-500" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowVideoCall(true)}>
            <Video className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowAudioCall(true)}>
            <Phone className="h-5 w-5 text-muted-foreground" />
          </Button>
          <ChatHeaderMenu
            matchId={matchId}
            otherUserId={otherUser.user_id}
            otherUserName={otherUser.display_name}
            onClearChat={handleClearChat}
            onViewProfile={handleViewProfile}
            onSendGift={() => setShowGiftModal(true)}
          />
        </div>
      </header>

      {/* Messages Area - z-index lower than header menu */}
      <div 
        className="flex-1 overflow-y-auto px-3 py-3 relative z-0"
        style={{ 
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23808080' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"
        }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : messages?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <img
              src={otherUser.photo_url || "/placeholder.svg"}
              alt={otherUser.display_name}
              className="w-24 h-24 rounded-full object-cover mb-4 ring-4 ring-primary/20"
            />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              You matched with {otherUser.display_name}! 🎉
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs mb-4">
              Say something to start the conversation
            </p>
            <Button 
              variant="outline" 
              onClick={() => setShowAIPanel(true)}
              className="rounded-full gap-2"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              Get AI Suggestions
            </Button>
          </div>
        ) : (
          <div className="space-y-1">
            <AnimatePresence>
              {messages?.map((message, index) => {
                const isOwn = message.sender_id === user?.id;
                const prevMessage = index > 0 ? messages[index - 1] : null;
                const showDate = shouldShowDateHeader(message, prevMessage);
                const showTime = 
                  index === 0 || 
                  new Date(message.created_at).getTime() - 
                  new Date(messages[index - 1].created_at).getTime() > 300000;
                const isGif = isGifMessage(message.content);
                const isImage = isImageMessage(message.content);
                const isVoice = isVoiceMessage(message.content);

                return (
                  <div key={message.id}>
                    {/* Date header */}
                    {showDate && (
                      <div className="flex justify-center my-3">
                        <span className="text-xs text-muted-foreground bg-muted/80 px-3 py-1 rounded-full">
                          {formatDateHeader(message.created_at)}
                        </span>
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.15 }}
                      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-0.5`}
                    >
                      {/* GIF Message */}
                      {isGif && (
                        <div className={`max-w-[80%] rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                          <img 
                            src={getGifUrl(message.content)} 
                            alt="GIF" 
                            className="max-w-full h-auto"
                            style={{ maxHeight: "200px" }}
                          />
                          <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                            {formatMessageTime(message.created_at)}
                            {isOwn && (
                              message.is_read ? (
                                <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" />
                              ) : (
                                <Check className="inline-block ml-1 h-3 w-3" />
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Image Message */}
                      {isImage && (
                        <div className={`max-w-[80%] rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                          <img 
                            src={getImageUrl(message.content)} 
                            alt="Shared image" 
                            className="max-w-full h-auto cursor-pointer"
                            style={{ maxHeight: "280px" }}
                            onClick={() => window.open(getImageUrl(message.content), "_blank")}
                          />
                          <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                            {formatMessageTime(message.created_at)}
                            {isOwn && (
                              message.is_read ? (
                                <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" />
                              ) : (
                                <Check className="inline-block ml-1 h-3 w-3" />
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Voice Message */}
                      {isVoice && (
                        <div className={`max-w-[80%] px-3 py-2 rounded-2xl relative flex items-center gap-2 ${
                          isOwn ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"
                        }`}>
                          <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center">
                            <Play className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <div className="h-1 bg-secondary/50 rounded-full w-24" />
                            <span className="text-xs opacity-70 mt-1 block">
                              {Math.floor(parseVoiceMessage(message.content).duration / 60)}:{(parseVoiceMessage(message.content).duration % 60).toString().padStart(2, '0')}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className={`text-[10px] ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                              {formatMessageTime(message.created_at)}
                            </span>
                            {isOwn && (
                              message.is_read ? (
                                <CheckCheck className="h-3 w-3 text-sky-400" />
                              ) : (
                                <Check className="h-3 w-3 text-primary-foreground/70" />
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Video Message */}
                      {isVideoMessage(message.content) && (
                        <div className={`max-w-[80%] rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                          <video 
                            src={getVideoUrl(message.content)} 
                            controls
                            className="max-w-full h-auto"
                            style={{ maxHeight: "280px" }}
                            preload="metadata"
                          />
                          <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                            {formatMessageTime(message.created_at)}
                            {isOwn && (
                              message.is_read ? (
                                <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" />
                              ) : (
                                <Check className="inline-block ml-1 h-3 w-3" />
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Text Message */}
                      {!isGif && !isImage && !isVoice && !isVideoMessage(message.content) && !isLocationMessage(message.content) && (
                        <div 
                          className={`max-w-[80%] px-3 py-2 rounded-2xl relative ${
                            isOwn 
                              ? "bg-primary text-primary-foreground rounded-br-md" 
                              : "bg-muted text-foreground rounded-bl-md"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">
                            {renderMessageContent(message.content)}
                          </p>
                          <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? "justify-end" : "justify-start"}`}>
                            <span className={`text-[10px] ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                              {formatMessageTime(message.created_at)}
                            </span>
                            {isOwn && (
                              message.is_read ? (
                                <CheckCheck className="h-3 w-3 text-sky-400" />
                              ) : (
                                <Check className="h-3 w-3 text-primary-foreground/70" />
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>
                );
              })}
            </AnimatePresence>

            {/* Typing indicator */}
            {otherUserTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex justify-start"
              >
                <div className="bg-muted px-4 py-3 rounded-2xl rounded-bl-md">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* AI Panel */}
      <AnimatePresence>
        {showAIPanel && myProfile && (
          <AIIcebreakerPanel
            myProfile={{
              display_name: myProfile.display_name || "You",
              bio: myProfile.bio || undefined,
              occupation: myProfile.occupation || undefined,
              interests: [],
            }}
            theirProfile={{
              display_name: otherUser.display_name,
              bio: otherUser.bio,
              occupation: otherUser.occupation,
              interests: otherUser.interests?.map(i => i.name),
            }}
            onSelectMessage={handleSelectIcebreaker}
            onClose={() => setShowAIPanel(false)}
          />
        )}
      </AnimatePresence>

      {/* Voice Recorder */}
      <AnimatePresence>
        {showVoiceRecorder && (
          <div className="px-3 py-2 border-t border-border bg-background">
            <VoiceNoteRecorder 
              onSend={handleVoiceSend}
              onCancel={() => setShowVoiceRecorder(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Attachment Options */}
      <AnimatePresence>
        {showAttachments && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="px-4 py-3 border-t border-border bg-muted/50"
          >
            <div className="grid grid-cols-4 gap-4">
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "image/*";
                    fileInputRef.current.click();
                  }
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                  <Image className="h-5 w-5 text-secondary-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">Photo</span>
              </button>
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "video/*";
                    fileInputRef.current.click();
                  }
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-destructive flex items-center justify-center">
                  <Video className="h-5 w-5 text-destructive-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">Video</span>
              </button>
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "audio/*,.mp3,.opus,.wav,.m4a,.ogg,.aac";
                    fileInputRef.current.click();
                  }
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                  <Upload className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">Audio</span>
              </button>
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  setShowLocationShare(true);
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-success flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-success-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">Location</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-3">
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  setShowGifPicker(true);
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center">
                  <Smile className="h-5 w-5 text-gold-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">GIF</span>
              </button>
              <button 
                className="flex flex-col items-center gap-2"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "image/*,video/*,audio/*";
                    fileInputRef.current.click();
                  }
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <Paperclip className="h-5 w-5 text-muted-foreground" />
                </div>
                <span className="text-xs text-muted-foreground">File</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Location Share Modal */}
      <AnimatePresence>
        {showLocationShare && (
          <LocationShareModal
            matchId={matchId}
            recipientName={otherUser.display_name}
            onShare={handleLocationShare}
            onClose={() => setShowLocationShare(false)}
          />
        )}
      </AnimatePresence>

      {/* Input Area */}
      {!showVoiceRecorder && (
        <div 
          className="px-2 py-2 border-t border-border bg-background/95 backdrop-blur-xl relative"
          style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
        >
          {/* GIF Picker */}
          <GifPicker
            isOpen={showGifPicker}
            onClose={() => setShowGifPicker(false)}
            onSelect={handleGifSelect}
          />

          <div className="flex items-center gap-1">
            {/* AI Suggestion Button - only show when AI is enabled */}
            {isAIEnabled && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="shrink-0 h-10 w-10 text-primary"
                onClick={() => setShowAIPanel(true)}
              >
                <Sparkles className="h-5 w-5" />
              </Button>
            )}

            {/* Attachment Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="shrink-0 h-10 w-10 text-muted-foreground"
              onClick={() => {
                setShowAttachments(!showAttachments);
                setShowGifPicker(false);
              }}
            >
              <Paperclip className="h-5 w-5" />
            </Button>
            
            {/* Message Input */}
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                placeholder="Message"
                value={newMessage}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                className="w-full px-4 py-2.5 rounded-full bg-muted border-0 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all text-sm"
              />
            </div>

            {/* Voice / Send Button */}
            {newMessage.trim() ? (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSend()}
                disabled={sendMessage.isPending}
                className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-primary"
              >
                {sendMessage.isPending ? (
                  <Loader2 className="h-5 w-5 text-primary-foreground animate-spin" />
                ) : (
                  <Send className="h-5 w-5 text-primary-foreground" />
                )}
              </motion.button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 h-10 w-10 text-muted-foreground"
                onClick={() => setShowVoiceRecorder(true)}
              >
                <Mic className="h-5 w-5" />
              </Button>
            )}
          </div>

          {/* Hidden file input - accepts images, videos, and audio */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*,.mp3,.opus,.wav,.m4a,.ogg,.aac,.webm"
            className="hidden"
            onChange={handleFileSelect}
          />

          {/* Upload indicator */}
          {(isUploadingImage || isUploadingVoice) && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
              <div className="flex items-center gap-2 text-primary">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-sm">Uploading...</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Virtual Gift Modal */}
      <VirtualGiftModal
        isOpen={showGiftModal}
        onClose={() => setShowGiftModal(false)}
        recipientId={otherUser.user_id}
        recipientName={otherUser.display_name}
        recipientPhoto={otherUser.photo_url || undefined}
      />
    </div>
  );
}
