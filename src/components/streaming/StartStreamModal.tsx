import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StartStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (title: string) => void;
  isLoading?: boolean;
}

export const StartStreamModal = ({ isOpen, onClose, onStart, isLoading }: StartStreamModalProps) => {
  const [title, setTitle] = useState("");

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
            className="fixed left-4 right-4 top-1/2 -translate-y-1/2 z-50 bg-card rounded-3xl p-6 max-w-md mx-auto"
            style={{ boxShadow: "var(--shadow-xl)" }}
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
                  <h3 className="font-semibold text-lg">Go Live</h3>
                  <p className="text-sm text-muted-foreground">Share your moment</p>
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
              <div className="absolute top-3 left-3 live-badge">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </div>
            </div>

            {/* Title input */}
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Stream Title</label>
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

            {/* Tips */}
            <div className="bg-muted/50 rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span className="text-sm font-medium">Tips for going live</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Good lighting makes you look great</li>
                <li>• Engage with viewers through comments</li>
                <li>• Receive gifts from your fans!</li>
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
