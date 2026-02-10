import { useState } from "react";
import { motion } from "framer-motion";
import { X, Camera, Type, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateStory } from "@/hooks/useStories";
import { toast } from "sonner";

interface CreateStoryModalProps {
  onClose: () => void;
}

const BACKGROUND_COLORS = [
  "#6366f1", // Indigo
  "#ec4899", // Pink
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#3b82f6", // Blue
  "#8b5cf6", // Violet
  "#ef4444", // Red
  "#14b8a6", // Teal
];

export function CreateStoryModal({ onClose }: CreateStoryModalProps) {
  const [mode, setMode] = useState<"select" | "text" | "photo">("select");
  const [textContent, setTextContent] = useState("");
  const [backgroundColor, setBackgroundColor] = useState(BACKGROUND_COLORS[0]);
  
  const createStory = useCreateStory();

  const handleCreateTextStory = async () => {
    if (!textContent.trim()) {
      toast.error("Please enter some text");
      return;
    }

    try {
      await createStory.mutateAsync({
        contentType: "text",
        textContent: textContent.trim(),
        backgroundColor,
      });
      toast.success("Story posted!");
      onClose();
    } catch (error) {
      toast.error("Failed to create story");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black"
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 pt-safe">
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white">
          <X className="w-6 h-6" />
        </Button>
        <h1 className="text-white font-semibold">Create Story</h1>
        <div className="w-10" />
      </div>

      {mode === "select" && (
        <div className="flex flex-col items-center justify-center h-full gap-6 px-8">
          <h2 className="text-white text-xl font-bold mb-4">What would you like to share?</h2>
          
          <Button
            onClick={() => setMode("text")}
            className="w-full max-w-xs h-20 bg-gradient-to-r from-primary to-accent text-white rounded-2xl"
          >
            <Type className="w-6 h-6 mr-3" />
            Text Story
          </Button>

          <Button
            onClick={() => setMode("photo")}
            className="w-full max-w-xs h-20 bg-white/10 text-white rounded-2xl hover:bg-white/20"
          >
            <Camera className="w-6 h-6 mr-3" />
            Photo Story
          </Button>

          <p className="text-white/50 text-sm text-center mt-4">
            Stories disappear after 24 hours
          </p>
        </div>
      )}

      {mode === "text" && (
        <div
          className="flex flex-col h-full pt-20 pb-safe"
          style={{ backgroundColor }}
        >
          <div className="flex-1 flex items-center justify-center p-8">
            <Textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Type your story..."
              className="bg-transparent border-none text-white text-2xl font-bold text-center placeholder:text-white/50 resize-none focus-visible:ring-0"
              rows={4}
              maxLength={200}
            />
          </div>

          <div className="px-4 pb-4">
            {/* Color picker */}
            <div className="flex justify-center gap-3 mb-4">
              {BACKGROUND_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setBackgroundColor(color)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    backgroundColor === color ? "scale-125 ring-2 ring-white" : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <Button
              onClick={handleCreateTextStory}
              disabled={createStory.isPending || !textContent.trim()}
              className="w-full h-12 bg-white text-black rounded-full font-semibold"
            >
              {createStory.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Share Story"
              )}
            </Button>
          </div>
        </div>
      )}

      {mode === "photo" && (
        <div className="flex flex-col items-center justify-center h-full gap-6 px-8">
          <Camera className="w-16 h-16 text-white/50" />
          <p className="text-white/70 text-center">
            Photo upload coming soon!<br />
            Use text stories for now.
          </p>
          <Button
            variant="outline"
            onClick={() => setMode("select")}
            className="text-white border-white/30"
          >
            Go Back
          </Button>
        </div>
      )}
    </motion.div>
  );
}
