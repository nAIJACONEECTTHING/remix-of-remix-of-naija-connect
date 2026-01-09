import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoryRingProps {
  photoUrl: string | null;
  name: string;
  hasStory: boolean;
  hasUnviewed: boolean;
  isOwnStory?: boolean;
  onClick: () => void;
  size?: "sm" | "md" | "lg";
}

export function StoryRing({
  photoUrl,
  name,
  hasStory,
  hasUnviewed,
  isOwnStory = false,
  onClick,
  size = "md",
}: StoryRingProps) {
  const sizeClasses = {
    sm: "w-14 h-14",
    md: "w-16 h-16",
    lg: "w-20 h-20",
  };

  const ringClasses = {
    sm: "p-[2px]",
    md: "p-[3px]",
    lg: "p-[3px]",
  };

  return (
    <motion.button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 min-w-[72px] haptic"
      whileTap={{ scale: 0.95 }}
    >
      <div className="relative">
        {/* Gradient ring for stories */}
        <div
          className={cn(
            "rounded-full",
            ringClasses[size],
            hasStory && hasUnviewed
              ? "bg-gradient-to-tr from-primary via-accent to-primary"
              : hasStory
              ? "bg-muted-foreground/30"
              : "bg-transparent"
          )}
        >
          <div className="bg-background rounded-full p-[2px]">
            <img
              src={photoUrl || "/placeholder.svg"}
              alt={name}
              className={cn(
                "rounded-full object-cover",
                sizeClasses[size]
              )}
            />
          </div>
        </div>

        {/* Add button for own story */}
        {isOwnStory && (
          <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-background">
            <Plus className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
        )}
      </div>

      <span className="text-xs font-medium text-foreground truncate max-w-[72px]">
        {isOwnStory ? "Your Story" : name.split(" ")[0]}
      </span>
    </motion.button>
  );
}
