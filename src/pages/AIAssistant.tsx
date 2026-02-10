import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, Send, Sparkles, Image, Palette, User, 
  MessageCircle, Loader2, Bot, Camera, Wand2, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  timestamp: Date;
}

type StyleOption = "anime" | "ghibli" | "lego" | "simpsons" | "pixar" | "cartoon" | "oil-painting";

const styleOptions: { id: StyleOption; label: string; emoji: string }[] = [
  { id: "anime", label: "Anime", emoji: "🎌" },
  { id: "ghibli", label: "Ghibli", emoji: "🏯" },
  { id: "lego", label: "Lego", emoji: "🧱" },
  { id: "simpsons", label: "Simpsons", emoji: "💛" },
  { id: "pixar", label: "Pixar", emoji: "🎬" },
  { id: "cartoon", label: "Cartoon", emoji: "🎨" },
  { id: "oil-painting", label: "Oil Painting", emoji: "🖼️" },
];

const quickActions = [
  { id: "profile", label: "Improve my profile", icon: User },
  { id: "bio", label: "Write my bio", icon: MessageCircle },
  { id: "style", label: "Style my photo", icon: Palette },
  { id: "analyze", label: "Analyze my swipes", icon: Sparkles },
];

const AIAssistant = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: profile } = useProfile();
  const { data: photos } = useUserPhotos();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hey there! 👋 I'm your LinkUp AI assistant. I dey here to help you level up your dating game! \n\nWetin you wan do today? You fit ask me to:\n• Improve your profile\n• Write a fire bio 🔥\n• Transform your photo to different styles (Anime, Ghibli, Lego, etc.)\n• Analyze your swipe patterns\n\nJust ask, and e go be! 💪",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showStyles, setShowStyles] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (role: "user" | "assistant", content: string, imageUrl?: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role,
      content,
      imageUrl,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  };

  const sendMessage = async (messageText?: string, type: string = "chat") => {
    const text = messageText || input.trim();
    if (!text && type === "chat") return;
    
    if (type === "chat") {
      addMessage("user", text);
      setInput("");
    }
    
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("ai-assistant", {
        body: {
          type: type === "profile" ? "profile-help" : type === "analyze" ? "analyze-swipes" : "chat",
          message: text,
          messages: messages.filter(m => m.id !== "welcome").map(m => ({
            role: m.role,
            content: m.content
          })),
          profileData: {
            display_name: profile?.display_name,
            bio: profile?.bio,
            occupation: profile?.occupation,
          }
        }
      });

      if (error) throw error;

      addMessage("assistant", data.message || "I no fit respond now. Abeg try again!");
    } catch (error: any) {
      console.error("AI Assistant error:", error);
      toast({
        title: "AI Error",
        description: error.message || "Something went wrong",
        variant: "destructive"
      });
      addMessage("assistant", "Wahala dey o! Something go wrong. Abeg try again. 🙏");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStylePhoto = async (style: StyleOption) => {
    if (!selectedPhoto) {
      toast({
        title: "No photo selected",
        description: "Pick a photo to transform",
        variant: "destructive"
      });
      return;
    }

    addMessage("user", `Transform my photo to ${style} style`);
    setShowStyles(false);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("ai-assistant", {
        body: {
          type: "style-image",
          imageUrl: selectedPhoto,
          style: style
        }
      });

      if (error) throw error;

      if (data.imageUrl) {
        addMessage("assistant", data.message || `Your ${style} style is ready!`, data.imageUrl);
      } else {
        throw new Error("No image returned");
      }
    } catch (error: any) {
      console.error("Style error:", error);
      toast({
        title: "Styling failed",
        description: error.message || "Could not transform photo",
        variant: "destructive"
      });
      addMessage("assistant", "E no work o! The photo styling fail. Make you try another photo or style. 🎨");
    } finally {
      setIsLoading(false);
      setSelectedPhoto(null);
    }
  };

  const handleQuickAction = (actionId: string) => {
    switch (actionId) {
      case "profile":
        sendMessage("Please analyze and improve my dating profile", "profile");
        break;
      case "bio":
        sendMessage("Help me write an amazing bio for my dating profile", "chat");
        break;
      case "style":
        if (photos && photos.length > 0) {
          setSelectedPhoto(photos[0].photo_url);
          setShowStyles(true);
        } else {
          toast({
            title: "No photos",
            description: "Upload a profile photo first",
            variant: "destructive"
          });
        }
        break;
      case "analyze":
        sendMessage("Analyze my swipe patterns and preferences", "analyze");
        break;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background" style={{ paddingBottom: "calc(80px + env(safe-area-inset-bottom))" }}>
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background/95 backdrop-blur-xl sticky top-0 z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">LinkUp AI</h1>
            <p className="text-xs text-success flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Online
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setMessages([messages[0]])}>
          <RefreshCw className="h-5 w-5" />
        </Button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] ${
                msg.role === "user" 
                  ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm" 
                  : "bg-muted text-foreground rounded-2xl rounded-bl-sm"
              } px-4 py-3`}>
                {msg.imageUrl && (
                  <img 
                    src={msg.imageUrl} 
                    alt="Generated" 
                    className="rounded-xl mb-2 max-w-full"
                  />
                )}
                <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                <span className={`text-[10px] ${msg.role === "user" ? "text-primary-foreground/60" : "text-muted-foreground"} mt-1 block`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Style Picker Modal */}
      <AnimatePresence>
        {showStyles && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-end"
            onClick={() => setShowStyles(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-background rounded-t-3xl p-6"
            >
              <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Choose a Style</h3>
              <p className="text-sm text-muted-foreground mb-4">Transform your photo into different art styles</p>
              
              {selectedPhoto && (
                <div className="mb-4">
                  <img 
                    src={selectedPhoto} 
                    alt="Selected" 
                    className="w-24 h-24 rounded-xl object-cover mx-auto border-2 border-primary"
                  />
                </div>
              )}

              <div className="grid grid-cols-4 gap-3 mb-4">
                {styleOptions.map((style) => (
                  <motion.button
                    key={style.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleStylePhoto(style.id)}
                    className="flex flex-col items-center p-3 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
                  >
                    <span className="text-2xl mb-1">{style.emoji}</span>
                    <span className="text-xs text-foreground">{style.label}</span>
                  </motion.button>
                ))}
              </div>

              {photos && photos.length > 1 && (
                <div className="mb-4">
                  <p className="text-sm text-muted-foreground mb-2">Or pick another photo:</p>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {photos.map((photo) => (
                      <button
                        key={photo.id}
                        onClick={() => setSelectedPhoto(photo.photo_url)}
                        className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 ${
                          selectedPhoto === photo.photo_url ? "ring-2 ring-primary" : ""
                        }`}
                      >
                        <img src={photo.photo_url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {quickActions.map((action) => (
              <motion.button
                key={action.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuickAction(action.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 text-sm font-medium text-foreground whitespace-nowrap"
              >
                <action.icon className="h-4 w-4 text-primary" />
                {action.label}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input - positioned above bottom nav */}
      <div className="p-4 border-t border-border bg-background sticky bottom-0 z-10" style={{ bottom: "calc(64px + env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (photos && photos.length > 0) {
                setSelectedPhoto(photos[0].photo_url);
                setShowStyles(true);
              }
            }}
            className="shrink-0"
          >
            <Wand2 className="h-5 w-5 text-primary" />
          </Button>
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask me anything..."
            className="flex-1 rounded-full bg-muted border-0"
            disabled={isLoading}
          />
          <Button
            size="icon"
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="shrink-0 rounded-full bg-primary hover:bg-primary/90"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
