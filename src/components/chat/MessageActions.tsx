import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Reply, Forward, Star, Trash2, Copy, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MessageActionsProps {
  isOpen: boolean;
  onClose: () => void;
  messageContent: string;
  messageId: string;
  isOwnMessage: boolean;
  onReply: () => void;
  onForward: () => void;
  onDelete: () => void;
  onStar: () => void;
  onReact: (emoji: string) => void;
}

const REACTION_EMOJIS = ["❤️", "😂", "😮", "😢", "🙏", "👍"];

export function MessageActions({
  isOpen, onClose, messageContent, messageId, isOwnMessage,
  onReply, onForward, onDelete, onStar, onReact
}: MessageActionsProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(messageContent);
    toast({ title: "Copied to clipboard" });
    onClose();
  };

  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            style={{ zIndex: 99998 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-4 right-4 bottom-8 z-[99999] bg-card border border-border/50 rounded-3xl p-4 shadow-2xl"
          >
            {/* Reaction bar */}
            <div className="flex justify-center gap-3 mb-4 pb-3 border-b border-border/30">
              {REACTION_EMOJIS.map(emoji => (
                <motion.button
                  key={emoji}
                  whileTap={{ scale: 1.3 }}
                  onClick={() => { onReact(emoji); onClose(); }}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => { onReply(); onClose(); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-foreground hover:bg-muted/50 transition-colors">
                <Reply className="h-4 w-4 text-primary" /> Reply
              </button>
              <button onClick={() => { onForward(); onClose(); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-foreground hover:bg-muted/50 transition-colors">
                <Forward className="h-4 w-4 text-primary" /> Forward
              </button>
              <button onClick={() => { onStar(); onClose(); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-foreground hover:bg-muted/50 transition-colors">
                <Star className="h-4 w-4 text-amber-400" /> Star
              </button>
              <button onClick={handleCopy}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-foreground hover:bg-muted/50 transition-colors">
                <Copy className="h-4 w-4 text-muted-foreground" /> Copy
              </button>
              {isOwnMessage && (
                <button onClick={() => { onDelete(); onClose(); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors col-span-2">
                  <Trash2 className="h-4 w-4" /> Delete for Everyone
                </button>
              )}
            </div>

            <button onClick={onClose} className="w-full mt-2 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors">
              Cancel
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
}
