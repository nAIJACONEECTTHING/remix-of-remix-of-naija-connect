import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Eye, Send, Pause, Volume2, VolumeX } from "lucide-react";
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

// Cube transition variants
const cubeVariants = {
  enter: (direction: number) => ({
    rotateY: direction > 0 ? 90 : -90,
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    scale: 0.8,
  }),
  center: {
    rotateY: 0,
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
  exit: (direction: number) => ({
    rotateY: direction > 0 ? -90 : 90,
    x: direction > 0 ? -300 : 300,
    opacity: 0,
    scale: 0.8,
    transition: {
      duration: 0.4,
      ease: "easeIn" as const,
    },
  }),
};

export function StoryViewer({ users, initialUserIndex, onClose }: StoryViewerProps) {
  const { user } = useAuth();
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [direction, setDirection] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showViewers, setShowViewers] = useState(false);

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
    if (isPaused || isHolding || !currentStory) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNextStory();
          return 0;
        }
        return prev + (100 / (STORY_DURATION / 50));
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPaused, isHolding, currentStory, currentStoryIndex, currentUserIndex]);

  const goToNextStory = useCallback(() => {
    if (currentStoryIndex < currentUser.stories.length - 1) {
      setDirection(1);
      setCurrentStoryIndex((prev) => prev + 1);
      setProgress(0);
    } else if (currentUserIndex < users.length - 1) {
      setDirection(1);
      setCurrentUserIndex((prev) => prev + 1);
      setCurrentStoryIndex(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentStoryIndex, currentUserIndex, currentUser, users.length, onClose]);

  const goToPrevStory = useCallback(() => {
    setDirection(-1);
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
    const isLeftHalf = x < rect.width / 3;
    const isRightHalf = x > (rect.width * 2) / 3;

    if (isLeftHalf) {
      goToPrevStory();
    } else if (isRightHalf) {
      goToNextStory();
    }
  };

  const handleDragEnd = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x > threshold) {
      goToPrevStory();
    } else if (info.offset.x < -threshold) {
      goToNextStory();
    }
  };

  const handleHoldStart = () => {
    setIsHolding(true);
    setIsPaused(true);
  };

  const handleHoldEnd = () => {
    setIsHolding(false);
    setIsPaused(false);
  };

  if (!currentStory) return null;

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={`${currentUserIndex}-${currentStoryIndex}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
        style={{ perspective: "1000px" }}
      >
        <div className="relative w-full h-full max-w-lg mx-auto overflow-hidden">
          {/* Progress bars */}
          <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2 pt-safe">
            {currentUser.stories.map((_, idx) => (
              <div key={idx} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width:
                      idx < currentStoryIndex
                        ? "100%"
                        : idx === currentStoryIndex
                        ? `${progress}%`
                        : "0%",
                  }}
                  transition={{ duration: 0.1, ease: "linear" }}
                />
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="absolute top-8 left-0 right-0 z-20 flex items-center gap-3 px-4 pt-safe">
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
            
            {/* Mute button for video stories */}
            {currentStory.content_type === "video" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                className="text-white hover:bg-white/20"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Paused indicator */}
          <AnimatePresence>
            {isHolding && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
              >
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-4">
                  <Pause className="w-8 h-8 text-white" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Story content with cube transition */}
          <motion.div
            key={`story-${currentUserIndex}-${currentStoryIndex}`}
            custom={direction}
            variants={cubeVariants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            className="w-full h-full flex items-center justify-center"
            onClick={handleTap}
            onMouseDown={handleHoldStart}
            onMouseUp={handleHoldEnd}
            onMouseLeave={handleHoldEnd}
            onTouchStart={handleHoldStart}
            onTouchEnd={handleHoldEnd}
            style={{ transformStyle: "preserve-3d" }}
          >
            {currentStory.content_type === "text" ? (
              <div
                className="w-full h-full flex items-center justify-center p-8"
                style={{ backgroundColor: currentStory.background_color || "hsl(var(--primary))" }}
              >
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-white text-2xl font-bold text-center"
                  style={{ textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}
                >
                  {currentStory.text_content}
                </motion.p>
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
                muted={isMuted}
                loop
                playsInline
              />
            )}
          </motion.div>

          {/* Navigation arrows - larger touch targets */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
            onClick={(e) => {
              e.stopPropagation();
              goToPrevStory();
            }}
          />
          <div 
            className="absolute right-0 top-0 bottom-0 w-1/3 z-10"
            onClick={(e) => {
              e.stopPropagation();
              goToNextStory();
            }}
          />

          {/* Navigation indicators */}
          {currentUserIndex > 0 && (
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={goToPrevStory}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </motion.button>
          )}
          {currentUserIndex < users.length - 1 && (
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={goToNextStory}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </motion.button>
          )}

          {/* View count (for own stories) */}
          {currentUser.user_id === user?.id && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setShowViewers(!showViewers)}
              className="absolute bottom-24 left-4 z-20 flex items-center gap-2 text-white bg-black/30 backdrop-blur-sm px-3 py-2 rounded-full"
            >
              <Eye className="w-5 h-5" />
              <span className="text-sm font-medium">{currentStory.view_count} views</span>
            </motion.button>
          )}

          {/* Reply input (for others' stories) */}
          {currentUser.user_id !== user?.id && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-0 left-0 right-0 z-20 p-4 pb-safe bg-gradient-to-t from-black/60 to-transparent"
            >
              <div className="flex gap-2">
                <Input
                  placeholder={`Reply to ${currentUser.display_name.split(" ")[0]}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 backdrop-blur-sm"
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                />
                <Button 
                  size="icon" 
                  className="bg-primary shrink-0 hover:bg-primary/90"
                  disabled={!replyText.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
