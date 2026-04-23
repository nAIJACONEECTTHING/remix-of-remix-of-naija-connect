import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, Phone, Video, Image, Mic, 
  Loader2, Smile, Paperclip, MapPin, Camera, X, Check, CheckCheck,
  Play, Pause, Eye, Clock, Sparkles, Upload, Gift, Reply, Forward,
  Star, Trash2, Ban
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
import { MessageActions } from "@/components/chat/MessageActions";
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

// Local reaction state
interface MessageReaction {
  messageId: string;
  emoji: string;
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
  const [mediaPreview, setMediaPreview] = useState<{ file: File; previewUrl: string } | null>(null);
  
  // New WhatsApp features state
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [messageActionsTarget, setMessageActionsTarget] = useState<Message | null>(null);
  const [reactions, setReactions] = useState<MessageReaction[]>([]);
  const [starredMessages, setStarredMessages] = useState<string[]>([]);
  const [deletedMessages, setDeletedMessages] = useState<string[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Online status
  const userIsOnline = presence?.is_online || isOnline(otherUser.last_active_at || null);
  const lastSeenText = presence?.last_seen 
    ? formatLastSeen(presence.last_seen) 
    : formatLastSeen(otherUser.last_active_at || null);

  const handleClearChat = async () => {
    if (!user?.id) return;
    const confirmed = window.confirm(`Clear all messages with ${otherUser.display_name}?`);
    if (!confirmed) return;
    try {
      await supabase.from("messages").delete().eq("match_id", matchId);
      queryClient.invalidateQueries({ queryKey: ["messages", matchId] });
      toast({ title: "Chat cleared" });
    } catch {
      toast({ title: "Failed to clear chat", variant: "destructive" });
    }
  };

  const handleViewProfile = () => navigate(`/encounters?user=${otherUser.user_id}`);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Hide bottom nav while chat is open
  useEffect(() => {
    document.body.dataset.chatOpen = "true";
    window.dispatchEvent(new Event("chat-open-change"));
    return () => {
      document.body.dataset.chatOpen = "false";
      window.dispatchEvent(new Event("chat-open-change"));
    };
  }, []);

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

    // If replying, prepend reply context
    let finalContent = messageContent;
    if (replyingTo) {
      finalContent = `[REPLY:${replyingTo.id}] ${messageContent}`;
      setReplyingTo(null);
    }

    setNewMessage("");
    setIsTyping(false);

    try {
      await sendMessage.mutateAsync({ matchId, content: finalContent });
    } catch {
      setNewMessage(messageContent);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  const handleVoiceSend = async (audioBlob: Blob, duration: number) => {
    try {
      const url = await uploadVoiceNote(audioBlob, matchId);
      if (url) {
        await sendMessage.mutateAsync({ matchId, content: `[VOICE] ${url} ${duration}` });
        setShowVoiceRecorder(false);
        toast({ title: "Voice message sent" });
      } else {
        toast({ title: "Failed to send voice note", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Failed to send voice note", description: String(error), variant: "destructive" });
    }
  };

  const handleImageUpload = async (file: File, caption: string = "", viewOnce: boolean = false) => {
    const isVideo = file.type.startsWith("video/");
    const folder = isVideo ? "chat-videos" : "chat-images";
    const url = await uploadImage(file, folder);
    if (url) {
      let mc: string;
      if (isVideo) mc = caption ? `[VIDEO] ${url} ${caption}` : `[VIDEO] ${url}`;
      else if (viewOnce) mc = `[IMAGE_ONCE] ${url}`;
      else mc = caption ? `[IMAGE] ${url} ${caption}` : `[IMAGE] ${url}`;
      await handleSend(mc);
      setShowAttachments(false);
      setMediaPreview(null);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith("audio/")) {
        if (file.size > 10 * 1024 * 1024) {
          toast({ title: "Audio too large", description: "Max 10MB", variant: "destructive" });
          return;
        }
        const url = await uploadVoiceNote(file, matchId);
        if (url) {
          const dur = Math.round(file.size / 16000);
          await handleSend(`[VOICE] ${url} ${dur}`);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      if (file.type.startsWith("video/") && file.size > 10 * 1024 * 1024) {
        toast({ title: "Video too large", description: "Max 10MB", variant: "destructive" });
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setMediaPreview({ file, previewUrl });
      setShowAttachments(false);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleMediaSend = async (caption: string, viewOnce: boolean) => {
    if (mediaPreview) await handleImageUpload(mediaPreview.file, caption, viewOnce);
  };

  const handleCloseMediaPreview = () => {
    if (mediaPreview) { URL.revokeObjectURL(mediaPreview.previewUrl); setMediaPreview(null); }
  };

  const handleSelectIcebreaker = (message: string) => {
    setNewMessage(message);
    setShowAIPanel(false);
    inputRef.current?.focus();
  };

  const handleGifSelect = async (gif: Gif) => {
    await handleSend(`[GIF] ${gif.url}`);
    setShowGifPicker(false);
    setShowAttachments(false);
  };

  const handleLocationShare = async (latitude: number, longitude: number, duration: string) => {
    if (user?.id) {
      const expiresAt = duration === "indefinite" ? null 
        : new Date(Date.now() + (duration === "1hr" ? 60 : 480) * 60 * 1000).toISOString();
      await supabase.from("shared_locations").insert({
        sender_id: user.id, recipient_id: otherUser.user_id, match_id: matchId,
        latitude, longitude, is_live: true, expires_at: expiresAt,
      });
    }
    await handleSend(`[LOCATION] ${latitude},${longitude}`);
    setShowLocationShare(false);
  };

  // New feature handlers
  const handleReply = (msg: Message) => {
    setReplyingTo(msg);
    setMessageActionsTarget(null);
    inputRef.current?.focus();
  };

  const handleDeleteForEveryone = async (msgId: string) => {
    try {
      await supabase.from("messages").update({ content: "This message was deleted" } as any).eq("id", msgId);
      setDeletedMessages(prev => [...prev, msgId]);
      queryClient.invalidateQueries({ queryKey: ["messages", matchId] });
      toast({ title: "Message deleted" });
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  const handleForward = (msg: Message) => {
    // Copy content for forwarding
    navigator.clipboard.writeText(msg.content.replace(/^\[REPLY:[^\]]+\]\s*/, ""));
    toast({ title: "Message copied", description: "Paste it in another chat to forward" });
  };

  const handleReact = (msgId: string, emoji: string) => {
    setReactions(prev => {
      const existing = prev.find(r => r.messageId === msgId);
      if (existing) return prev.map(r => r.messageId === msgId ? { ...r, emoji } : r);
      return [...prev, { messageId: msgId, emoji }];
    });
  };

  const handleStarMessage = (msgId: string) => {
    setStarredMessages(prev => prev.includes(msgId) ? prev.filter(id => id !== msgId) : [...prev, msgId]);
    toast({ title: starredMessages.includes(msgId) ? "Unstarred" : "Message starred" });
  };

  // Message parsing helpers
  const formatMessageTime = (ts: string) => new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const formatDateHeader = (ts: string) => {
    const d = new Date(ts), t = new Date(), y = new Date(t);
    y.setDate(y.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return "Today";
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  };
  const shouldShowDateHeader = (cur: Message, prev: Message | null) => !prev || new Date(cur.created_at).toDateString() !== new Date(prev.created_at).toDateString();

  const isGifMessage = (c: string) => c.startsWith("[GIF]");
  const getGifUrl = (c: string) => c.replace("[GIF] ", "");
  const isImageMessage = (c: string) => c.startsWith("[IMAGE]") || c.startsWith("[IMAGE_ONCE]");
  const isViewOnceImage = (c: string) => c.startsWith("[IMAGE_ONCE]");
  const getImageUrl = (c: string) => c.replace("[IMAGE_ONCE] ", "").replace("[IMAGE] ", "").split(" ")[0];
  const isVideoMessage = (c: string) => c.startsWith("[VIDEO]");
  const getVideoUrl = (c: string) => c.replace("[VIDEO] ", "").split(" ")[0];
  const isVoiceMessage = (c: string) => c.startsWith("[VOICE]");
  const parseVoiceMessage = (c: string) => { const p = c.replace("[VOICE] ", "").split(" "); return { url: p[0], duration: parseInt(p[1] || "0", 10) }; };
  const isLocationMessage = (c: string) => c.startsWith("[LOCATION]");
  const isReplyMessage = (c: string) => c.startsWith("[REPLY:");
  const getReplyContent = (c: string) => c.replace(/^\[REPLY:[^\]]+\]\s*/, "");
  const getReplyId = (c: string) => { const m = c.match(/^\[REPLY:([^\]]+)\]/); return m ? m[1] : null; };
  const isDeletedMessage = (c: string) => c === "This message was deleted";

  const renderMessageContent = (content: string) => {
    const text = isReplyMessage(content) ? getReplyContent(content) : content;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, i) => 
      part.match(urlRegex) 
        ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-sky-400 underline break-all" onClick={e => e.stopPropagation()}>{part}</a>
        : part
    );
  };

  // Get original message for reply preview
  const getOriginalMessage = (msgId: string) => messages?.find(m => m.id === msgId);

  // Media Preview
  if (mediaPreview) {
    return <MediaPreview file={mediaPreview.file} previewUrl={mediaPreview.previewUrl} onSend={handleMediaSend} onClose={handleCloseMediaPreview} isUploading={isUploadingImage} recipientName={otherUser.display_name} />;
  }

  if (showVideoCall) return <VideoChat matchId={matchId} otherUser={otherUser} onEnd={() => setShowVideoCall(false)} isVideoCall={true} />;
  if (showAudioCall) return <VideoChat matchId={matchId} otherUser={otherUser} onEnd={() => setShowAudioCall(false)} isVideoCall={false} />;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{
        height: "100dvh",
        background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)",
      }}
    >
      {/* Header — glass + gradient ring avatar */}
      <header
        className="flex items-center gap-2 px-2 py-2 border-b border-white/5 backdrop-blur-2xl"
        style={{
          background: "hsla(265, 30%, 6%, 0.85)",
          paddingTop: "max(0.5rem, env(safe-area-inset-top))",
        }}
      >
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0 h-9 w-9 text-white/85">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer" onClick={handleViewProfile}>
          <div className="relative shrink-0">
            <div
              className="w-11 h-11 rounded-full p-[2px]"
              style={{ background: "var(--gradient-ring)" }}
            >
              <div className="w-full h-full rounded-full p-[2px] bg-background">
                <img src={otherUser.photo_url || "/placeholder.svg"} alt={otherUser.display_name}
                  className="w-full h-full rounded-full object-cover" />
              </div>
            </div>
            {userIsOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-background" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-white truncate text-[15px]">{otherUser.display_name}</h2>
            <p className={`text-[11px] ${userIsOnline ? "text-success" : "text-white/55"}`}>
              {otherUserTyping ? (
                <span className="inline-flex items-center gap-1">
                  <span className="inline-flex gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="inline-block w-[3px] h-[3px] rounded-full bg-primary"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -1.5, 0] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                  typing
                </span>
              ) : lastSeenText}
            </p>
          </div>
        </div>
        <div className="flex gap-0.5 shrink-0">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowGiftModal(true)}>
            <Gift className="h-5 w-5 text-amber-400" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowVideoCall(true)}>
            <Video className="h-5 w-5 text-white/80" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowAudioCall(true)}>
            <Phone className="h-5 w-5 text-white/80" />
          </Button>
          <ChatHeaderMenu matchId={matchId} otherUserId={otherUser.user_id} otherUserName={otherUser.display_name}
            onClearChat={handleClearChat} onViewProfile={handleViewProfile} onSendGift={() => setShowGiftModal(true)} />
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-3 py-3 relative z-0"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23808080' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : messages?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <img src={otherUser.photo_url || "/placeholder.svg"} alt={otherUser.display_name}
              className="w-24 h-24 rounded-full object-cover mb-4 ring-4 ring-primary/20" />
            <h3 className="text-lg font-semibold text-foreground mb-2">You matched with {otherUser.display_name}!</h3>
            <p className="text-muted-foreground text-sm max-w-xs mb-4">Say something to start the conversation</p>
            <Button variant="outline" onClick={() => setShowAIPanel(true)} className="rounded-full gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> Get AI Suggestions
            </Button>
          </div>
        ) : (
          <div className="space-y-1">
            <AnimatePresence>
              {messages?.map((message, index) => {
                const isOwn = message.sender_id === user?.id;
                const prevMessage = index > 0 ? messages[index - 1] : null;
                const showDate = shouldShowDateHeader(message, prevMessage);
                const isGif = isGifMessage(message.content);
                const isImage = isImageMessage(message.content);
                const isVoice = isVoiceMessage(message.content);
                const isVideo = isVideoMessage(message.content);
                const isLocation = isLocationMessage(message.content);
                const isDeleted = isDeletedMessage(message.content) || deletedMessages.includes(message.id);
                const isReply = isReplyMessage(message.content);
                const replyId = isReply ? getReplyId(message.content) : null;
                const originalMsg = replyId ? getOriginalMessage(replyId) : null;
                const reaction = reactions.find(r => r.messageId === message.id);
                const isStarred = starredMessages.includes(message.id);

                return (
                  <div key={message.id}>
                    {showDate && (
                      <div className="flex justify-center my-3">
                        <span className="text-xs text-muted-foreground bg-muted/80 px-3 py-1 rounded-full">{formatDateHeader(message.created_at)}</span>
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.15 }}
                      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-0.5 group`}
                    >
                      <div className="relative max-w-[80%]">
                        {/* Long press / click to open actions */}
                        <div
                          onContextMenu={(e) => { e.preventDefault(); if (!isDeleted) setMessageActionsTarget(message); }}
                          onClick={() => { /* single tap does nothing special */ }}
                          onDoubleClick={() => { if (!isDeleted) setMessageActionsTarget(message); }}
                        >
                          {/* Deleted message */}
                          {isDeleted ? (
                            <div className={`px-3 py-2 rounded-2xl ${isOwn ? "bg-muted/50 rounded-br-md" : "bg-muted/50 rounded-bl-md"}`}>
                              <p className="text-sm italic text-muted-foreground flex items-center gap-1.5">
                                <Ban className="h-3.5 w-3.5" /> This message was deleted
                              </p>
                              <span className="text-[10px] text-muted-foreground/50">{formatMessageTime(message.created_at)}</span>
                            </div>
                          ) : isGif ? (
                            <div className={`rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                              <img src={getGifUrl(message.content)} alt="GIF" className="max-w-full h-auto" style={{ maxHeight: "200px" }} />
                              <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                                {formatMessageTime(message.created_at)}
                                {isOwn && (message.is_read ? <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" /> : <Check className="inline-block ml-1 h-3 w-3" />)}
                              </div>
                            </div>
                          ) : isImage ? (
                            <div className={`rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                              <img src={getImageUrl(message.content)} alt="Photo" className="max-w-full h-auto cursor-pointer" style={{ maxHeight: "280px" }}
                                onClick={() => window.open(getImageUrl(message.content), "_blank")} />
                              <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                                {formatMessageTime(message.created_at)}
                                {isOwn && (message.is_read ? <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" /> : <Check className="inline-block ml-1 h-3 w-3" />)}
                              </div>
                            </div>
                          ) : isVoice ? (
                            <div className={`px-3 py-2 rounded-2xl flex items-center gap-2 ${isOwn ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
                              <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center"><Play className="h-5 w-5" /></div>
                              <div className="flex-1">
                                <div className="h-1 bg-secondary/50 rounded-full w-24" />
                                <span className="text-xs opacity-70 mt-1 block">
                                  {Math.floor(parseVoiceMessage(message.content).duration / 60)}:{(parseVoiceMessage(message.content).duration % 60).toString().padStart(2, '0')}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className={`text-[10px] ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{formatMessageTime(message.created_at)}</span>
                                {isOwn && (message.is_read ? <CheckCheck className="h-3 w-3 text-sky-400" /> : <Check className="h-3 w-3 text-primary-foreground/70" />)}
                              </div>
                            </div>
                          ) : isVideo ? (
                            <div className={`rounded-2xl overflow-hidden ${isOwn ? "rounded-br-md" : "rounded-bl-md"}`}>
                              <video src={getVideoUrl(message.content)} controls className="max-w-full h-auto" style={{ maxHeight: "280px" }} preload="metadata" />
                              <div className={`px-3 py-1 text-[10px] ${isOwn ? "bg-primary text-primary-foreground/70 text-right" : "bg-muted text-muted-foreground text-left"}`}>
                                {formatMessageTime(message.created_at)}
                                {isOwn && (message.is_read ? <CheckCheck className="inline-block ml-1 h-3 w-3 text-sky-400" /> : <Check className="inline-block ml-1 h-3 w-3" />)}
                              </div>
                            </div>
                          ) : (
                            <div
                              className={`px-3 py-2 rounded-2xl ${isOwn ? "rounded-br-md text-white" : "rounded-bl-md bg-white/8 backdrop-blur-xl border border-white/8 text-white"}`}
                              style={isOwn ? { background: "var(--gradient-primary)", boxShadow: "0 4px 16px hsl(var(--primary) / 0.3)" } : undefined}
                            >
                              {/* Reply preview */}
                              {isReply && originalMsg && (
                                <div className={`mb-1.5 px-2.5 py-1.5 rounded-xl border-l-2 ${isOwn ? "bg-white/15 border-white/40" : "bg-background/40 border-primary/50"}`}>
                                  <p className="text-[11px] font-medium opacity-80 truncate">
                                    {originalMsg.sender_id === user?.id ? "You" : otherUser.display_name}
                                  </p>
                                  <p className="text-[11px] opacity-65 truncate">
                                    {originalMsg.content.replace(/^\[REPLY:[^\]]+\]\s*/, "").substring(0, 60)}
                                  </p>
                                </div>
                              )}
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {renderMessageContent(message.content)}
                              </p>
                              <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? "justify-end" : "justify-start"}`}>
                                {isStarred && <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />}
                                <span className={`text-[10px] ${isOwn ? "text-white/70" : "text-white/50"}`}>{formatMessageTime(message.created_at)}</span>
                                {isOwn && (message.is_read ? <CheckCheck className="h-3 w-3 text-sky-300" /> : <Check className="h-3 w-3 text-white/70" />)}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Reaction badge */}
                        {reaction && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                            className={`absolute -bottom-2 ${isOwn ? "left-2" : "right-2"} bg-card border border-border/50 rounded-full px-1.5 py-0.5 text-xs shadow-lg`}>
                            {reaction.emoji}
                          </motion.div>
                        )}

                        {/* Quick reply button (visible on hover) */}
                        {!isDeleted && (
                          <button
                            onClick={() => handleReply(message)}
                            className={`absolute top-1/2 -translate-y-1/2 ${isOwn ? "-left-8" : "-right-8"} opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-full bg-muted/80 flex items-center justify-center`}
                          >
                            <Reply className="h-3 w-3 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </AnimatePresence>

            {otherUserTyping && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white/8 backdrop-blur-xl border border-white/8">
                  <div className="flex gap-1.5 items-center">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 rounded-full bg-primary"
                        animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                        transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
                      />
                    ))}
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
            myProfile={{ display_name: myProfile.display_name || "You", bio: myProfile.bio || undefined, occupation: myProfile.occupation || undefined, interests: [] }}
            theirProfile={{ display_name: otherUser.display_name, bio: otherUser.bio, occupation: otherUser.occupation, interests: otherUser.interests?.map(i => i.name) }}
            onSelectMessage={handleSelectIcebreaker} onClose={() => setShowAIPanel(false)}
          />
        )}
      </AnimatePresence>

      {/* Voice Recorder */}
      <AnimatePresence>
        {showVoiceRecorder && (
          <div className="px-3 py-2 border-t border-border bg-background">
            <VoiceNoteRecorder onSend={handleVoiceSend} onCancel={() => setShowVoiceRecorder(false)} />
          </div>
        )}
      </AnimatePresence>

      {/* Attachments */}
      <AnimatePresence>
        {showAttachments && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="px-4 py-3 border-t border-border bg-muted/50">
            <div className="grid grid-cols-4 gap-4">
              <button className="flex flex-col items-center gap-2" onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = "image/*"; fileInputRef.current.click(); } setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center"><Image className="h-5 w-5 text-secondary-foreground" /></div>
                <span className="text-xs text-muted-foreground">Photo</span>
              </button>
              <button className="flex flex-col items-center gap-2" onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = "video/*"; fileInputRef.current.click(); } setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-destructive flex items-center justify-center"><Video className="h-5 w-5 text-destructive-foreground" /></div>
                <span className="text-xs text-muted-foreground">Video</span>
              </button>
              <button className="flex flex-col items-center gap-2" onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = "audio/*,.mp3,.opus,.wav,.m4a,.ogg,.aac"; fileInputRef.current.click(); } setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center"><Upload className="h-5 w-5 text-primary-foreground" /></div>
                <span className="text-xs text-muted-foreground">Audio</span>
              </button>
              <button className="flex flex-col items-center gap-2" onClick={() => { setShowLocationShare(true); setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-success flex items-center justify-center"><MapPin className="h-5 w-5 text-success-foreground" /></div>
                <span className="text-xs text-muted-foreground">Location</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-3">
              <button className="flex flex-col items-center gap-2" onClick={() => { setShowGifPicker(true); setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center"><Smile className="h-5 w-5 text-amber-500" /></div>
                <span className="text-xs text-muted-foreground">GIF</span>
              </button>
              <button className="flex flex-col items-center gap-2" onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = "image/*,video/*,audio/*"; fileInputRef.current.click(); } setShowAttachments(false); }}>
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center"><Paperclip className="h-5 w-5 text-muted-foreground" /></div>
                <span className="text-xs text-muted-foreground">File</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Location Share */}
      <AnimatePresence>
        {showLocationShare && (
          <LocationShareModal matchId={matchId} recipientName={otherUser.display_name} onShare={handleLocationShare} onClose={() => setShowLocationShare(false)} />
        )}
      </AnimatePresence>

      {/* Reply Preview Bar */}
      <AnimatePresence>
        {replyingTo && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="px-4 py-2 border-t border-border bg-muted/30 flex items-center gap-3">
            <div className="w-1 h-8 rounded-full bg-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-primary">
                {replyingTo.sender_id === user?.id ? "You" : otherUser.display_name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {replyingTo.content.replace(/^\[REPLY:[^\]]+\]\s*/, "").substring(0, 80)}
              </p>
            </div>
            <button onClick={() => setReplyingTo(null)} className="shrink-0">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area — glass + magenta send */}
      {!showVoiceRecorder && (
        <div
          className="px-2 py-2 border-t border-white/8 backdrop-blur-2xl relative"
          style={{
            background: "hsla(265, 30%, 6%, 0.88)",
            paddingBottom: "max(0.6rem, env(safe-area-inset-bottom))",
          }}
        >
          <GifPicker isOpen={showGifPicker} onClose={() => setShowGifPicker(false)} onSelect={handleGifSelect} />
          <div className="flex items-end gap-1.5">
            {isAIEnabled && (
              <Button variant="ghost" size="icon" className="shrink-0 h-11 w-11 rounded-full" onClick={() => setShowAIPanel(true)}>
                <Sparkles className="h-5 w-5" style={{ color: "hsl(var(--secondary-glow))" }} />
              </Button>
            )}
            <Button variant="ghost" size="icon" className="shrink-0 h-11 w-11 rounded-full text-white/70"
              onClick={() => { setShowAttachments(!showAttachments); setShowGifPicker(false); }}>
              <Paperclip className="h-5 w-5" />
            </Button>
            <div
              className="flex-1 relative flex items-center min-h-[44px] rounded-3xl px-4"
              style={{
                background: "hsla(0, 0%, 100%, 0.06)",
                border: "1px solid hsla(0, 0%, 100%, 0.08)",
                backdropFilter: "blur(20px)",
              }}
            >
              <input
                ref={inputRef} type="text" placeholder="Message" value={newMessage}
                onChange={handleInputChange} onKeyDown={handleKeyPress}
                className="w-full bg-transparent text-white placeholder:text-white/40 focus:outline-none text-[15px] py-2"
              />
            </div>
            {newMessage.trim() ? (
              <motion.button
                whileTap={{ scale: 0.9 }} onClick={() => handleSend()} disabled={sendMessage.isPending}
                className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center"
                style={{ background: "var(--gradient-primary)", boxShadow: "0 4px 16px hsl(var(--primary) / 0.45)" }}
              >
                {sendMessage.isPending ? <Loader2 className="h-5 w-5 text-white animate-spin" /> : <Send className="h-5 w-5 text-white" />}
              </motion.button>
            ) : (
              <Button variant="ghost" size="icon" className="shrink-0 h-11 w-11 rounded-full text-white/70" onClick={() => setShowVoiceRecorder(true)}>
                <Mic className="h-5 w-5" />
              </Button>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*,video/*,audio/*,.mp3,.opus,.wav,.m4a,.ogg,.aac,.webm" className="hidden" onChange={handleFileSelect} />
          {(isUploadingImage || isUploadingVoice) && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
              <div className="flex items-center gap-2 text-primary"><Loader2 className="h-5 w-5 animate-spin" /><span className="text-sm">Uploading...</span></div>
            </div>
          )}
        </div>
      )}

      {/* Message Actions Modal */}
      <MessageActions
        isOpen={!!messageActionsTarget}
        onClose={() => setMessageActionsTarget(null)}
        messageContent={messageActionsTarget?.content || ""}
        messageId={messageActionsTarget?.id || ""}
        isOwnMessage={messageActionsTarget?.sender_id === user?.id}
        onReply={() => messageActionsTarget && handleReply(messageActionsTarget)}
        onForward={() => messageActionsTarget && handleForward(messageActionsTarget)}
        onDelete={() => messageActionsTarget && handleDeleteForEveryone(messageActionsTarget.id)}
        onStar={() => messageActionsTarget && handleStarMessage(messageActionsTarget.id)}
        onReact={(emoji) => messageActionsTarget && handleReact(messageActionsTarget.id, emoji)}
      />

      {/* Virtual Gift Modal */}
      <VirtualGiftModal isOpen={showGiftModal} onClose={() => setShowGiftModal(false)}
        recipientId={otherUser.user_id} recipientName={otherUser.display_name} recipientPhoto={otherUser.photo_url || undefined} />
    </div>
  );
}
