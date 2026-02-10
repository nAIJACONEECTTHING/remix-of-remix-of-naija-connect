import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Eye, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Story, StoryUser, useViewStory } from "@/hooks/useStories";
import { useAuth } from "@/hooks/useAuth";

interface StoryViewerProps {
  users: StoryUser[];
  initialUserIndex: number;
  onClose: () => void;
}

export function StoryViewer({ users, initialUserIndex, onClose }: StoryViewerProps) {
  const { user } = useAuth();
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState("");

  const viewStory = useViewStory();

  const currentUser = users[currentUserIndex];
  const currentStory = currentUser?.stories[currentStoryIndex];

  const STORY_DURATION = 5000; // 5 seconds per story

  // Mark story as viewed
  useEffect(() => {
    if (currentStory && currentUser.user_id !== user?.id) {
      viewStory.mutate(currentStory.id);
    }
  }, [currentStory?.id]);

  // Progress timer
  useEffect(() => {
    if (isPaused || !currentStory) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNextStory();
          return 0;
        }
        return prev + (100 / (STORY_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPaused, currentStory, currentStoryIndex, currentUserIndex]);

  const goToNextStory = useCallback(() => {
    if (currentStoryIndex < currentUser.stories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1);
      setProgress(0);
    } else if (currentUserIndex < users.length - 1) {
      setCurrentUserIndex((prev) => prev + 1);
      setCurrentStoryIndex(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentStoryIndex, currentUserIndex, currentUser, users.length, onClose]);

  const goToPrevStory = useCallback(() => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
      setProgress(0);
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex((prev) => prev - 1);
      const prevUser = users[currentUserIndex - 1];
      setCurrentStoryIndex(prevUser.stories.length - 1);
      setProgress(0);
    }
  }, [currentStoryIndex, currentUserIndex, users]);

  const handleTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isLeftHalf = x < rect.width / 2;

    if (isLeftHalf) {
      goToPrevStory();
    } else {
      goToNextStory();
    }
  };

  if (!currentStory) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      >
        <div className="relative w-full h-full max-w-lg mx-auto">
          {/* Progress bars */}
          <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 p-2 pt-safe">
            {currentUser.stories.map((_, idx) => (
              <div key={idx} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width:
                      idx < currentStoryIndex
                        ? "100%"
                        : idx === currentStoryIndex
                        ? `${progress}%`
                        : "0%",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="absolute top-8 left-0 right-0 z-10 flex items-center gap-3 px-4 pt-safe">
            <img
              src={currentUser.photo_url || "/placeholder.svg"}
              alt={currentUser.display_name}
              className="w-10 h-10 rounded-full object-cover border-2 border-white"
            />
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">
                {currentUser.user_id === user?.id ? "Your Story" : currentUser.display_name}
              </p>
              <p className="text-white/70 text-xs">
                {formatDistanceToNow(new Date(currentStory.created_at), { addSuffix: true })}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Story content */}
          <div
            className="w-full h-full flex items-center justify-center"
            onClick={handleTap}
            onMouseDown={() => setIsPaused(true)}
            onMouseUp={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            {currentStory.content_type === "text" ? (
              <div
                className="w-full h-full flex items-center justify-center p-8"
                style={{ backgroundColor: currentStory.background_color || "#6366f1" }}
              >
                <p className="text-white text-2xl font-bold text-center">
                  {currentStory.text_content}
                </p>
              </div>
            ) : currentStory.content_type === "image" ? (
              <img
                src={currentStory.content_url || ""}
                alt="Story"
                className="w-full h-full object-contain"
              />
            ) : (
              <video
                src={currentStory.content_url || ""}
                className="w-full h-full object-contain"
                autoPlay
                muted
                loop
              />
            )}
          </div>

          {/* Navigation arrows */}
          {currentUserIndex > 0 && (
            <button
              onClick={goToPrevStory}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/30 text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          {currentUserIndex < users.length - 1 && (
            <button
              onClick={goToNextStory}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/30 text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* View count (for own stories) */}
          {currentUser.user_id === user?.id && (
            <div className="absolute bottom-24 left-4 z-10 flex items-center gap-2 text-white">
              <Eye className="w-5 h-5" />
              <span className="text-sm">{currentStory.view_count} views</span>
            </div>
          )}

          {/* Reply input (for others' stories) */}
          {currentUser.user_id !== user?.id && (
            <div className="absolute bottom-0 left-0 right-0 z-10 p-4 pb-safe">
              <div className="flex gap-2">
                <Input
                  placeholder={`Reply to ${currentUser.display_name.split(" ")[0]}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50"
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                />
                <Button size="icon" className="bg-primary shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
