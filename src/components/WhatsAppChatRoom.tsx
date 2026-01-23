import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, MoreVertical, Phone, Video, Image, Mic, 
  Loader2, Smile, Paperclip, MapPin, Camera, X, Check, CheckCheck,
  Play, Pause, Eye, Clock, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMessages, useSendMessage, Message } from "@/hooks/useMessages";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { VoiceNoteRecorder, VoiceNotePlayer } from "@/components/VoiceNote";
import { VideoChat } from "@/components/VideoChat";
import { AIIcebreakerPanel } from "@/components/AIIcebreakerPanel";
import { useProfile } from "@/hooks/useProfile";

interface WhatsAppChatRoomProps {
  matchId: string;
  otherUser: {
    user_id: string;
    display_name: string;
    photo_url: string | null;
    bio?: string;
    occupation?: string;
    interests?: { id: string; name: string }[];
  };
  onBack: () => void;
}

type AttachmentType = "photo" | "camera" | "location" | "gif" | null;

export function WhatsAppChatRoom({ matchId, otherUser, onBack }: WhatsAppChatRoomProps) {
  const { user } = useAuth();
  const { data: myProfile } = useProfile();
  const { data: messages, isLoading } = useMessages(matchId);
  const sendMessage = useSendMessage();
  
  const [newMessage, setNewMessage] = useState("");
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showAudioCall, setShowAudioCall] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    // In a real app, upload to storage and send URL
    console.log("Voice note recorded:", { duration, size: audioBlob.size });
    setShowVoiceRecorder(false);
    // For demo, send a placeholder message
    await handleSend(`🎤 Voice message (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`);
  };

  const handleSelectIcebreaker = (message: string) => {
    setNewMessage(message);
    setShowAIPanel(false);
    inputRef.current?.focus();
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

        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative shrink-0">
            <img
              src={otherUser.photo_url || "/placeholder.svg"}
              alt={otherUser.display_name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-background" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-foreground truncate text-sm">{otherUser.display_name}</h2>
            <p className="text-xs text-success">
              {otherUserTyping ? "typing..." : "Online"}
            </p>
          </div>
        </div>

        <div className="flex gap-0.5 shrink-0">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowVideoCall(true)}>
            <Video className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowAudioCall(true)}>
            <Phone className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <MoreVertical className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Messages Area */}
      <div 
        className="flex-1 overflow-y-auto px-3 py-3"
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
                      <div 
                        className={`max-w-[80%] px-3 py-2 rounded-2xl relative ${
                          isOwn 
                            ? "bg-primary text-primary-foreground rounded-br-md" 
                            : "bg-muted text-foreground rounded-bl-md"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                        <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? "justify-end" : "justify-start"}`}>
                          <span className={`text-[10px] ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {formatMessageTime(message.created_at)}
                          </span>
                          {isOwn && (
                            message.is_read ? (
                              <CheckCheck className="h-3 w-3 text-blue-400" />
                            ) : (
                              <Check className="h-3 w-3 text-primary-foreground/70" />
                            )
                          )}
                        </div>
                      </div>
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
                  fileInputRef.current?.click();
                  setShowAttachments(false);
                }}
              >
                <div className="w-12 h-12 rounded-full bg-violet-500 flex items-center justify-center">
                  <Image className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">Gallery</span>
              </button>
              <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center">
                  <Camera className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">Camera</span>
              </button>
              <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">Location</span>
              </button>
              <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center">
                  <Smile className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">GIF</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      {!showVoiceRecorder && (
        <div 
          className="px-2 py-2 border-t border-border bg-background/95 backdrop-blur-xl"
          style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-center gap-1">
            {/* AI Suggestion Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="shrink-0 h-10 w-10 text-primary"
              onClick={() => setShowAIPanel(true)}
            >
              <Sparkles className="h-5 w-5" />
            </Button>

            {/* Attachment Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="shrink-0 h-10 w-10 text-muted-foreground"
              onClick={() => setShowAttachments(!showAttachments)}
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

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                console.log("File selected:", file.name);
                // Handle file upload
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
