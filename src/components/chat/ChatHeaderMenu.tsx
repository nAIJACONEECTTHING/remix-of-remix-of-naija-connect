import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MoreVertical, Trash2, Download, Volume2, VolumeX, Flag, 
  UserX, Gift, User, X, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

interface ChatHeaderMenuProps {
  matchId: string;
  otherUserId: string;
  otherUserName: string;
  onClearChat: () => void;
  onViewProfile: () => void;
  onSendGift: () => void;
}

export function ChatHeaderMenu({ 
  matchId, 
  otherUserId, 
  otherUserName,
  onClearChat,
  onViewProfile,
  onSendGift
}: ChatHeaderMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleExportChat = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      const { data: messages } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true });

      if (!messages || messages.length === 0) {
        toast({ title: "No messages to export" });
        setIsOpen(false);
        return;
      }

      const exportText = messages.map(msg => {
        const date = new Date(msg.created_at).toLocaleString();
        const sender = msg.sender_id === user?.id ? "You" : otherUserName;
        return `[${date}] ${sender}: ${msg.content}`;
      }).join("\n");

      const blob = new Blob([exportText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `chat-${otherUserName}-${new Date().toISOString().split("T")[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({ title: "Chat exported successfully!" });
    } catch (error) {
      console.error("Export error:", error);
      toast({ title: "Failed to export chat", variant: "destructive" });
    }
    setIsOpen(false);
  };

  const handleClearChat = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onClearChat();
    setIsOpen(false);
  };

  const handleMuteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsMuted(!isMuted);
    toast({ 
      title: isMuted ? "Notifications unmuted" : "Notifications muted",
      description: isMuted ? `You'll receive notifications from ${otherUserName}` : `Notifications silenced for ${otherUserName}`
    });
    setIsOpen(false);
  };

  const handleBlock = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const confirmed = window.confirm(`Block ${otherUserName}? They won't be able to contact you.`);
    if (!confirmed) return;
    
    try {
      await supabase.from("blocks").insert({
        blocker_id: user?.id,
        blocked_id: otherUserId,
      });
      toast({ 
        title: "User blocked", 
        description: `${otherUserName} has been blocked` 
      });
      navigate("/messages");
    } catch (error) {
      toast({ title: "Failed to block user", variant: "destructive" });
    }
    setIsOpen(false);
  };

  const handleReport = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await supabase.from("user_reports").insert({
        reporter_id: user?.id,
        reported_user_id: otherUserId,
        reason: "Reported from chat",
      });
      toast({ 
        title: "Report submitted", 
        description: "Thank you for keeping our community safe" 
      });
    } catch (error) {
      toast({ title: "Failed to submit report", variant: "destructive" });
    }
    setIsOpen(false);
  };

  const menuItems = [
    { icon: User, label: "View Profile", action: (e: React.MouseEvent) => { e.stopPropagation(); onViewProfile(); setIsOpen(false); } },
    { icon: Gift, label: "Send Gift", action: (e: React.MouseEvent) => { e.stopPropagation(); onSendGift(); setIsOpen(false); } },
    { icon: Download, label: "Export Chat", action: handleExportChat },
    { icon: isMuted ? Volume2 : VolumeX, label: isMuted ? "Unmute" : "Mute Notifications", action: handleMuteToggle },
    { icon: Trash2, label: "Clear Chat", action: handleClearChat, danger: false },
    { icon: Shield, label: "Block User", action: handleBlock, danger: true },
    { icon: Flag, label: "Report", action: handleReport, danger: true },
  ];

  const menuContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Full-screen backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50"
            style={{ zIndex: 99998 }}
            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
          />

          {/* Menu dropdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="fixed right-4 top-14 w-56 bg-popover border border-border rounded-xl shadow-2xl overflow-hidden"
            style={{ zIndex: 99999 }}
            onClick={(e) => e.stopPropagation()}
          >
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm transition-colors ${
                  item.danger 
                    ? "text-destructive hover:bg-destructive/10" 
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative">
      <Button 
        variant="ghost" 
        size="icon" 
        className="h-9 w-9"
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        <MoreVertical className="h-5 w-5 text-muted-foreground" />
      </Button>

      {/* Portal the menu to document.body so it escapes all stacking contexts */}
      {createPortal(menuContent, document.body)}
    </div>
  );
}
