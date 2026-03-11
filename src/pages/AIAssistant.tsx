import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, Send, Sparkles, Image, Palette, User, Heart,
  MessageCircle, Loader2, Bot, Wand2, RefreshCw, Shield,
  Lightbulb, BookOpen, Flame, HeartHandshake, Camera, ImagePlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useProfile, useUserPhotos } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  timestamp: Date;
}

type StyleOption = "anime" | "ghibli" | "lego" | "simpsons" | "pixar" | "cartoon" | "oil-painting";

const styleOptions: { id: StyleOption; label: string; description: string }[] = [
  { id: "ghibli", label: "Ghibli", description: "Studio Ghibli dreamy watercolor" },
  { id: "pixar", label: "Pixar", description: "Pixar 3D character render" },
  { id: "anime", label: "Anime", description: "Japanese anime style" },
  { id: "cartoon", label: "Cartoon", description: "Fun cartoon illustration" },
  { id: "lego", label: "Lego", description: "Lego minifigure style" },
  { id: "simpsons", label: "Simpsons", description: "The Simpsons character" },
  { id: "oil-painting", label: "Oil Painting", description: "Classical oil painting" },
];

const quickActions = [
  { id: "advice", label: "Relationship Advice", icon: HeartHandshake, color: "text-secondary" },
  { id: "opener", label: "Conversation Opener", icon: MessageCircle, color: "text-primary" },
  { id: "profile", label: "Improve Profile", icon: User, color: "text-tertiary" },
  { id: "bio", label: "Write My Bio", icon: BookOpen, color: "text-amber-400" },
  { id: "generateImage", label: "Generate Image", icon: ImagePlus, color: "text-primary" },
  { id: "style", label: "Style My Photo", icon: Palette, color: "text-secondary" },
  { id: "redflags", label: "Red Flag Check", icon: Shield, color: "text-destructive" },
  { id: "dateIdeas", label: "Date Ideas", icon: Lightbulb, color: "text-success" },
];

const AIAssistant = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: photos } = useUserPhotos();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hey! I'm your Meet&Fvck AI — your personal relationship coach and creative assistant.\n\nI can help you with:\n• Relationship advice & dating tips\n• Transform your photos into art styles\n• Generate custom illustrations\n• Write killer bios and openers\n• Red flag detection & date ideas\n\nWhat's on your mind?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showStyles, setShowStyles] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          type: type === "profile" ? "profile-help" : type === "analyze" ? "analyze-swipes" : type === "generate-image" ? "generate-image" : "chat",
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

      if (data.imageUrl) {
        addMessage("assistant", data.message || "Here's what I created!", data.imageUrl);
      } else {
        addMessage("assistant", data.message || "I couldn't process that. Try again!");
      }
    } catch (error: any) {
      console.error("AI Assistant error:", error);
      toast({ title: "AI Error", description: error.message || "Something went wrong", variant: "destructive" });
      addMessage("assistant", "Sorry, something went wrong. Please try again!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      toast({ title: "Invalid file", description: "Please upload an image or video", variant: "destructive" });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" });
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `ai-uploads/${user.id}/${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("user-photos")
        .upload(path, file, { cacheControl: "3600" });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("user-photos").getPublicUrl(uploadData.path);
      const publicUrl = urlData.publicUrl;

      addMessage("user", "Analyze this image", publicUrl);

      // Send to AI for analysis
      const { data, error } = await supabase.functions.invoke("ai-assistant", {
        body: {
          type: "analyze-image",
          imageUrl: publicUrl,
          message: "Analyze this image and provide feedback"
        }
      });

      if (error) throw error;
      addMessage("assistant", data.message || "Here's my analysis of the image.");
    } catch (error: any) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleStylePhoto = async (style: StyleOption) => {
    if (!selectedPhoto) {
      toast({ title: "No photo selected", description: "Pick a photo to transform", variant: "destructive" });
      return;
    }

    addMessage("user", `Transform my photo to ${style} style`);
    setShowStyles(false);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("ai-assistant", {
        body: { type: "style-image", imageUrl: selectedPhoto, style }
      });

      if (error) throw error;
      if (data.imageUrl) {
        addMessage("assistant", data.message || `Your ${style} style is ready!`, data.imageUrl);
      } else {
        throw new Error("No image returned");
      }
    } catch (error: any) {
      toast({ title: "Styling failed", description: error.message, variant: "destructive" });
      addMessage("assistant", "Photo styling failed. Try another photo or style.");
    } finally {
      setIsLoading(false);
      setSelectedPhoto(null);
    }
  };

  const handleQuickAction = (actionId: string) => {
    switch (actionId) {
      case "advice":
        sendMessage("Give me relationship advice. How to build a healthy connection with someone I'm dating.", "chat");
        break;
      case "opener":
        sendMessage("Help me write a great conversation opener for a dating app match.", "chat");
        break;
      case "profile":
        sendMessage("Please analyze and improve my dating profile", "profile");
        break;
      case "bio":
        sendMessage("Help me write an amazing, authentic bio for my dating profile", "chat");
        break;
      case "generateImage":
        sendMessage("Generate a beautiful romantic illustration that I could use as a conversation starter", "generate-image");
        break;
      case "style":
        if (photos && photos.length > 0) {
          setSelectedPhoto(photos[0].photo_url);
          setShowStyles(true);
        } else {
          toast({ title: "No photos", description: "Upload a profile photo first", variant: "destructive" });
        }
        break;
      case "redflags":
        sendMessage("What are the biggest red flags to watch for when dating someone new?", "chat");
        break;
      case "dateIdeas":
        sendMessage("Give me creative and unique date ideas. Mix of budget-friendly and special occasions.", "chat");
        break;
    }
  };

  const renderMessageContent = (content: string) => {
    // Simple markdown-like rendering
    return content.split('\n').map((line, i) => {
      let processedLine = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');

      if (line.startsWith('• ') || line.startsWith('- ')) {
        processedLine = `<span class="text-primary mr-1">•</span>${processedLine.slice(2)}`;
      }

      return (
        <span key={i} className="block" dangerouslySetInnerHTML={{ __html: processedLine || '&nbsp;' }} />
      );
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background" style={{ paddingBottom: "calc(80px + env(safe-area-inset-bottom))" }}>
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border/30 sticky top-0 z-10"
        style={{ background: "linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background) / 0.95) 100%)", backdropFilter: "blur(20px)" }}>
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">Meet&Fvck AI Coach</h1>
            <p className="text-xs text-success flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Always available
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setMessages([messages[0]])} className="rounded-full">
          <RefreshCw className="h-4 w-4 text-muted-foreground" />
        </Button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                  ? "rounded-2xl rounded-br-sm px-4 py-3"
                  : "bg-muted/60 text-foreground rounded-2xl rounded-bl-sm px-4 py-3"
              }`}
              style={msg.role === "user" ? { background: "var(--gradient-primary)", color: "white" } : undefined}>
                {msg.imageUrl && (
                  <img src={msg.imageUrl} alt="AI Generated" className="rounded-xl mb-2 max-w-full" />
                )}
                <div className="text-sm leading-relaxed">
                  {renderMessageContent(msg.content)}
                </div>
                <span className={`text-[10px] ${msg.role === "user" ? "text-white/50" : "text-muted-foreground"} mt-1 block`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-muted/60 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end" onClick={() => setShowStyles(false)}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              onClick={(e) => e.stopPropagation()} className="w-full bg-card rounded-t-3xl p-6 border-t border-border/30">
              <div className="w-12 h-1 bg-muted rounded-full mx-auto mb-4" />
              <h3 className="text-lg font-bold text-foreground mb-1">Transform Your Photo</h3>
              <p className="text-sm text-muted-foreground mb-4">Choose an art style</p>

              {selectedPhoto && (
                <div className="mb-4 flex justify-center">
                  <img src={selectedPhoto} alt="Selected" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-primary/50" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mb-4">
                {styleOptions.map((style) => (
                  <motion.button key={style.id} whileTap={{ scale: 0.95 }}
                    onClick={() => handleStylePhoto(style.id)}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted border border-border/20 transition-colors text-left">
                    <Palette className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <span className="text-sm font-medium text-foreground block">{style.label}</span>
                      <span className="text-[10px] text-muted-foreground">{style.description}</span>
                    </div>
                  </motion.button>
                ))}
              </div>

              {photos && photos.length > 1 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Pick another photo:</p>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {photos.map((photo) => (
                      <button key={photo.id} onClick={() => setSelectedPhoto(photo.photo_url)}
                        className={`w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 transition-all ${
                          selectedPhoto === photo.photo_url ? "ring-2 ring-primary scale-105" : "opacity-60"
                        }`}>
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
          <p className="text-xs text-muted-foreground mb-2 font-medium">Quick Actions</p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <motion.button
                key={action.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuickAction(action.id)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-muted/30 hover:bg-muted border border-border/20 text-sm font-medium text-foreground transition-colors text-left"
              >
                <action.icon className={`h-4 w-4 ${action.color} shrink-0`} />
                <span className="truncate text-xs">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-border/30 bg-background sticky bottom-0 z-10" style={{ bottom: "calc(64px + env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*,video/*"
            onChange={handleImageUpload}
          />
          <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10 rounded-full"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingImage}>
            {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-5 w-5 text-primary" />}
          </Button>
          <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10 rounded-full"
            onClick={() => { if (photos && photos.length > 0) { setSelectedPhoto(photos[0].photo_url); setShowStyles(true); } }}>
            <Wand2 className="h-5 w-5 text-secondary" />
          </Button>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask me anything..."
            className="flex-1 px-4 py-2.5 rounded-full bg-muted/50 border border-border/20 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            disabled={isLoading}
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-30"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Send className="h-5 w-5 text-white" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
