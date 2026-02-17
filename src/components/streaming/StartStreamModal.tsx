import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, X, Sparkles, DollarSign, Gift, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StartStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (title: string) => void;
  isLoading?: boolean;
}

const streamingTips = [
  "Good lighting makes you look great ✨",
  "Engage with viewers through comments 💬",
  "Receive virtual gifts and earn money! 💰",
  "You keep 70% of all gifts received 🎁",
  "Stream regularly to build your audience 📈",
];

const giftExamples = [
  { name: "Rose", coins: 10, usd: "$0.10" },
  { name: "Heart", coins: 50, usd: "$0.50" },
  { name: "Diamond", coins: 500, usd: "$5.00" },
  { name: "Crown", coins: 1000, usd: "$10.00" },
];

const STREAM_CATEGORIES = [
  { id: "dating", label: "Dating", emoji: "💕" },
  { id: "casual", label: "Casual", emoji: "😎" },
  { id: "entertainment", label: "Entertainment", emoji: "🎭" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "chat", label: "Just Chatting", emoji: "💬" },
];

export const StartStreamModal = ({ isOpen, onClose, onStart, isLoading }: StartStreamModalProps) => {
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("dating");

  const handleStart = () => {
    if (title.trim()) {
      onStart(title.trim());
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-4 right-4 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 max-w-md mx-auto shadow-xl overflow-hidden max-h-[85vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: "var(--gradient-live)" }}
                >
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">Go Live</h3>
                  <p className="text-sm text-muted-foreground">Share your moment & earn</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview */}
            <div className="relative w-full aspect-video rounded-2xl bg-muted mb-6 overflow-hidden">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                <Video className="w-12 h-12 mb-2 opacity-50" />
                <p className="text-sm">Camera preview</p>
              </div>
              <div className="absolute top-3 left-3">
                <span 
                  className="px-2 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1"
                  style={{ background: "var(--gradient-live)" }}
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
              </div>
            </div>

            {/* Category selector */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
              <div className="flex flex-wrap gap-2">
                {STREAM_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-2 rounded-xl text-sm flex items-center gap-1.5 transition-all ${
                      selectedCategory === cat.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title input */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Stream Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What's happening?"
                className="h-12 rounded-xl"
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground mt-1 text-right">
                {title.length}/100
              </p>
            </div>

            {/* Earnings Info */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">Earn Real Money</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Receive virtual gifts from viewers and keep <span className="font-bold text-foreground">70%</span> of their value in USD!
              </p>
              <div className="grid grid-cols-4 gap-2">
                {giftExamples.map((gift) => (
                  <div key={gift.name} className="text-center p-2 bg-background rounded-xl">
                    <Gift className="w-5 h-5 mx-auto text-primary mb-1" />
                    <p className="text-xs font-medium text-foreground">{gift.name}</p>
                    <p className="text-[10px] text-muted-foreground">{gift.usd}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="bg-muted/50 rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                <span className="text-sm font-medium text-foreground">Tips for going live</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                {streamingTips.map((tip, index) => (
                  <li key={index}>• {tip}</li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 h-12 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleStart}
                disabled={!title.trim() || isLoading}
                className="flex-1 h-12 rounded-xl text-white"
                style={{ background: "var(--gradient-live)" }}
              >
                {isLoading ? "Starting..." : "Go Live"}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
