import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, Type, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useCreateStory } from "@/hooks/useStories";
import { toast } from "sonner";

interface PhotoStoryUploaderProps {
  onClose: () => void;
  onSuccess: () => void;
}

const TEXT_COLORS = ["#ffffff", "#000000", "#ef4444", "#3b82f6", "#10b981", "#f59e0b"];
const TEXT_POSITIONS = ["top", "center", "bottom"] as const;

export function PhotoStoryUploader({ onClose, onSuccess }: PhotoStoryUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [textOverlay, setTextOverlay] = useState("");
  const [showTextInput, setShowTextInput] = useState(false);
  const [textColor, setTextColor] = useState("#ffffff");
  const [textPosition, setTextPosition] = useState<typeof TEXT_POSITIONS[number]>("center");

  const { uploadImage, isUploading } = useImageUpload();
  const createStory = useCreateStory();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!selectedFile) return;

    try {
      const url = await uploadImage(selectedFile, "stories");
      if (!url) throw new Error("Upload failed");

      await createStory.mutateAsync({
        contentType: "image",
        contentUrl: url,
        textContent: textOverlay || undefined,
      });

      toast.success("Story posted!");
      onSuccess();
    } catch (error) {
      toast.error("Failed to post story");
    }
  };

  if (!selectedImage) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 px-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => fileInputRef.current?.click()}
          className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center border-2 border-dashed border-white/30"
        >
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-primary flex items-center justify-center mb-2">
              <Type className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-white text-sm">Select Photo</span>
          </div>
        </motion.button>

        <p className="text-white/50 text-sm text-center">
          Choose a photo or video<br />from your gallery
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full flex flex-col">
      {/* Preview */}
      <div className="flex-1 relative">
        <img
          src={selectedImage}
          alt="Story preview"
          className="w-full h-full object-contain"
        />

        {/* Text overlay preview */}
        {textOverlay && (
          <div
            className={`absolute left-0 right-0 p-4 text-center ${
              textPosition === "top" ? "top-20" : textPosition === "bottom" ? "bottom-20" : "top-1/2 -translate-y-1/2"
            }`}
          >
            <p
              className="text-2xl font-bold drop-shadow-lg"
              style={{ color: textColor }}
            >
              {textOverlay}
            </p>
          </div>
        )}

        {/* Text overlay input */}
        {showTextInput && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-20 left-4 right-4 space-y-3"
          >
            <Input
              value={textOverlay}
              onChange={(e) => setTextOverlay(e.target.value)}
              placeholder="Add text..."
              className="bg-black/50 border-white/30 text-white placeholder:text-white/50"
              maxLength={100}
            />

            {/* Color picker */}
            <div className="flex justify-center gap-2">
              {TEXT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setTextColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    textColor === color ? "scale-125 border-white" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            {/* Position selector */}
            <div className="flex justify-center gap-2">
              {TEXT_POSITIONS.map((pos) => (
                <Button
                  key={pos}
                  variant={textPosition === pos ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTextPosition(pos)}
                  className="capitalize"
                >
                  {pos}
                </Button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Tools */}
      <div className="absolute right-4 top-1/3 flex flex-col gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowTextInput(!showTextInput)}
          className="bg-black/30 text-white hover:bg-black/50"
        >
          <Type className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSelectedImage(null);
            setSelectedFile(null);
            setTextOverlay("");
          }}
          className="bg-black/30 text-white hover:bg-black/50"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Post button */}
      <div className="absolute bottom-0 left-0 right-0 p-4 pb-safe bg-gradient-to-t from-black/80 to-transparent">
        <Button
          onClick={handlePost}
          disabled={isUploading || createStory.isPending}
          className="w-full h-12 bg-primary text-primary-foreground rounded-full font-semibold"
        >
          {isUploading || createStory.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Posting...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Share to Story
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
