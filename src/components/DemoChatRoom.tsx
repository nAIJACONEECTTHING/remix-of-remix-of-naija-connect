import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Send, 
  MoreVertical, 
  Phone, 
  Video, 
  Image, 
  Mic, 
  Sparkles,
  Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { DemoConversation, demoMessages, demoIcebreakers } from "@/data/demoProfiles";

interface DemoChatRoomProps {
  conversation: DemoConversation;
  onBack: () => void;
}

interface ChatMessage {
  id: string;
  content: string;
  isMe: boolean;
  timestamp: Date;
}

export function DemoChatRoom({ conversation, onBack }: DemoChatRoomProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => 
    conversation.messages.map((msg, i) => ({
      id: `msg-${i}`,
      content: msg.content,
      isMe: msg.isMe,
      timestamp: msg.timestamp,
    }))
  );
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showIcebreakers, setShowIcebreakers] = useState(messages.length === 0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Random icebreakers for this conversation
  const icebreakers = useMemo(() => {
    const shuffled = [...demoIcebreakers].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const simulateReply = () => {
    setIsTyping(true);
    
    // Simulate typing delay
    const delay = 1500 + Math.random() * 2000;
    
    setTimeout(() => {
      setIsTyping(false);
      const randomReply = demoMessages[Math.floor(Math.random() * demoMessages.length)];
      
      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}`,
        content: randomReply,
        isMe: false,
        timestamp: new Date(),
      }]);
    }, delay);
  };

  const handleSend = (content?: string) => {
    const messageContent = content || newMessage.trim();
    if (!messageContent) return;

    // Add user message
    setMessages(prev => [...prev, {
      id: `msg-${Date.now()}`,
      content: messageContent,
      isMe: true,
      timestamp: new Date(),
    }]);
    
    setNewMessage("");
    setShowIcebreakers(false);

    // Simulate reply with 70% chance
    if (Math.random() > 0.3) {
      simulateReply();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessageTime = (timestamp: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return timestamp.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return formatDistanceToNow(timestamp, { addSuffix: true });
  };

  const { profile } = conversation;
  const profilePhotoUrl = profile.photos[0]?.photo_url || "/placeholder.svg";
  const profileName = profile.display_name;

  return (
    <div 
      className="fixed inset-0 bg-background z-[100] flex flex-col"
      style={{ height: "100dvh" }}
    >
      {/* Header */}
      <header 
        className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background/95 backdrop-blur-xl"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative shrink-0">
            <img
              src={profilePhotoUrl}
              alt={profileName}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="online-dot" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-foreground truncate">{profileName}</h2>
            <p className="text-xs text-muted-foreground">
              {isTyping ? "Typing..." : "Online now"}
            </p>
          </div>
        </div>

        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="icon">
            <Phone className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon">
            <Video className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <img
              src={profilePhotoUrl}
              alt={profileName}
              className="w-24 h-24 rounded-full object-cover mb-4 ring-4 ring-primary/20"
            />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              You matched with {profileName}!
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Say something nice to start the conversation
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {messages.map((message, index) => {
                const showTimestamp = 
                  index === 0 || 
                  message.timestamp.getTime() - messages[index - 1].timestamp.getTime() > 300000;

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${message.isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[75%] ${message.isMe ? "items-end" : "items-start"}`}>
                      {showTimestamp && (
                        <p className="text-xs text-muted-foreground mb-1.5 text-center w-full px-2">
                          {formatMessageTime(message.timestamp)}
                        </p>
                      )}
                      <div className={message.isMe ? "message-sent" : "message-received"}>
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="message-received flex items-center gap-1 py-3 px-4">
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Icebreaker suggestions */}
      <AnimatePresence>
        {showIcebreakers && messages.length < 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="px-4 py-2 border-t border-border bg-muted/30"
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-foreground">AI Icebreakers</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {icebreakers.map((icebreaker, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSend(icebreaker)}
                  className="shrink-0 text-xs h-auto py-2 px-3 whitespace-normal text-left max-w-[200px]"
                >
                  {icebreaker}
                </Button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div 
        className="px-4 py-3 border-t border-border bg-background/95 backdrop-blur-xl"
        style={{ 
          paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))"
        }}
      >
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
            <Image className="h-5 w-5" />
          </Button>
          
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              className="w-full px-4 py-3 pr-12 rounded-full bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              <Mic className="h-5 w-5" />
            </Button>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSend()}
            disabled={!newMessage.trim()}
            className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center disabled:opacity-40"
            style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)" }}
          >
            <Send className="h-5 w-5 text-white" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
