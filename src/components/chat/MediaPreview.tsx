import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Crop, Smile, Type, Pencil, Send, Image as ImageIcon, 
  Clock, Loader2, Check, Undo, Redo, Sparkles, Sticker,
  Palette, RotateCcw, Download, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface MediaPreviewProps {
  file: File;
  previewUrl: string;
  onSend: (caption: string, viewOnce: boolean) => void;
  onClose: () => void;
  isUploading?: boolean;
  recipientName?: string;
}

const filterOptions = [
  { id: "none", name: "Original" },
  { id: "vivid", name: "Vivid" },
  { id: "warm", name: "Warm" },
  { id: "cool", name: "Cool" },
  { id: "bw", name: "B&W" },
  { id: "vintage", name: "Vintage" },
  { id: "dramatic", name: "Dramatic" },
];

const filterStyles: Record<string, string> = {
  none: "",
  vivid: "saturate-150 contrast-110",
  warm: "sepia-[0.3] saturate-110",
  cool: "hue-rotate-[20deg] saturate-90",
  bw: "grayscale",
  vintage: "sepia-[0.4] contrast-90 brightness-90",
  dramatic: "contrast-125 saturate-110 brightness-90",
};

export function MediaPreview({ 
  file, 
  previewUrl, 
  onSend, 
  onClose, 
  isUploading = false,
  recipientName = "User"
}: MediaPreviewProps) {
  const { toast } = useToast();
  const [caption, setCaption] = useState("");
  const [viewOnce, setViewOnce] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [showFilters, setShowFilters] = useState(false);
  const [showTextTool, setShowTextTool] = useState(false);
  const [textOverlay, setTextOverlay] = useState("");
  const [textPosition, setTextPosition] = useState({ x: 50, y: 50 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotation, setRotation] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isVideo = file.type.startsWith("video/");

  const handleSend = () => {
    onSend(caption, viewOnce);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleReset = () => {
    setSelectedFilter("none");
    setBrightness(100);
    setContrast(100);
    setRotation(0);
    setTextOverlay("");
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = file.name;
    link.click();
    toast({ title: "Downloaded!" });
  };

  const handleAddSticker = () => {
    toast({
      title: "Coming Soon",
      description: "Stickers will be available soon!",
    });
  };

  const handleAIEnhance = () => {
    toast({
      title: "AI Enhancement",
      description: "AI photo enhancement coming soon!",
    });
  };

  const imageStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
    transform: `rotate(${rotation}deg)`,
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black flex flex-col"
    >
      {/* Header with tools */}
      <header className="flex items-center justify-between px-4 py-3 absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/70 to-transparent">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose}
          className="text-white hover:bg-white/10"
          disabled={isUploading}
        >
          <X className="h-6 w-6" />
        </Button>

        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleReset}
            className="text-white hover:bg-white/10 rounded-full"
            title="Reset"
          >
            <Undo className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleRotate}
            className="text-white hover:bg-white/10 rounded-full"
            title="Rotate"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={`text-white hover:bg-white/10 rounded-full ${showFilters ? "bg-white/20" : ""}`}
            title="Filters"
          >
            <Palette className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowTextTool(!showTextTool)}
            className={`text-white hover:bg-white/10 rounded-full ${showTextTool ? "bg-white/20" : ""}`}
            title="Add Text"
          >
            <Type className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleAddSticker}
            className="text-white hover:bg-white/10 rounded-full"
            title="Stickers"
          >
            <Sticker className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleAIEnhance}
            className="text-white hover:bg-white/10 rounded-full"
            title="AI Enhance"
          >
            <Sparkles className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleDownload}
            className="text-white hover:bg-white/10 rounded-full"
            title="Download"
          >
            <Download className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Media Preview */}
      <div className="flex-1 flex items-center justify-center overflow-hidden p-4 pt-16">
        {isVideo ? (
          <video 
            src={previewUrl} 
            controls 
            className="max-w-full max-h-full object-contain rounded-2xl"
            style={imageStyle}
          />
        ) : (
          <motion.img 
            src={previewUrl} 
            alt="Preview" 
            className={`max-w-full max-h-full object-contain rounded-2xl transition-all duration-300 ${filterStyles[selectedFilter]}`}
            style={imageStyle}
            animate={{ rotate: rotation }}
            transition={{ type: "spring", stiffness: 200 }}
          />
        )}

        {/* Text Overlay */}
        {textOverlay && (
          <div 
            className="absolute text-white text-2xl font-bold text-center px-4 py-2 bg-black/50 rounded-lg"
            style={{ 
              left: `${textPosition.x}%`, 
              top: `${textPosition.y}%`,
              transform: "translate(-50%, -50%)"
            }}
          >
            {textOverlay}
          </div>
        )}
      </div>

      {/* Text Tool Panel */}
      <AnimatePresence>
        {showTextTool && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute left-4 right-4 top-20 bg-black/80 backdrop-blur-xl rounded-2xl p-4"
          >
            <Input
              value={textOverlay}
              onChange={(e) => setTextOverlay(e.target.value)}
              placeholder="Add text overlay..."
              className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
            />
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-white/60">Position:</span>
              <input
                type="range"
                min="10"
                max="90"
                value={textPosition.y}
                onChange={(e) => setTextPosition({ ...textPosition, y: parseInt(e.target.value) })}
                className="flex-1"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute left-0 right-0 bottom-44 px-4"
          >
            <div className="bg-black/80 backdrop-blur-xl rounded-2xl p-4">
              {/* Filters */}
              <div className="flex gap-3 overflow-x-auto pb-3 mb-3">
                {filterOptions.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setSelectedFilter(filter.id)}
                    className={`flex-shrink-0 text-center ${
                      selectedFilter === filter.id ? "text-white" : "text-white/60"
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl overflow-hidden border-2 mb-1 ${
                      selectedFilter === filter.id ? "border-primary" : "border-transparent"
                    }`}>
                      <img 
                        src={previewUrl} 
                        alt={filter.name}
                        className={`w-full h-full object-cover ${filterStyles[filter.id]}`}
                      />
                    </div>
                    <span className="text-xs">{filter.name}</span>
                  </button>
                ))}
              </div>

              {/* Brightness & Contrast sliders */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/60 w-16">Brightness</span>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-white/60 w-8">{brightness}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/60 w-16">Contrast</span>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-white/60 w-8">{contrast}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent pt-16 pb-safe">
        <div className="px-4 pb-4">
          {/* Caption Input */}
          <div className="flex items-center gap-3 mb-3">
            <button 
              className="p-2 rounded-full bg-white/10 text-white"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Palette className="h-5 w-5" />
            </button>
            <input
              type="text"
              placeholder="Add a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder:text-white/50 outline-none text-base"
              disabled={isUploading}
            />
            <button 
              onClick={() => setViewOnce(!viewOnce)}
              className={`p-2 rounded-full transition-colors ${
                viewOnce ? "bg-primary text-white" : "bg-white/10 text-white"
              }`}
              disabled={isUploading}
              title="View Once"
            >
              <Clock className="h-5 w-5" />
            </button>
          </div>

          {/* View Once indicator */}
          <AnimatePresence>
            {viewOnce && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-primary text-xs mb-3 flex items-center gap-1"
              >
                <Check className="h-3 w-3" />
                View once enabled - photo will disappear after viewing
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter indicator */}
          {selectedFilter !== "none" && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white/60 text-xs mb-3 flex items-center gap-1"
            >
              <Palette className="h-3 w-3" />
              {filterOptions.find(f => f.id === selectedFilter)?.name} filter applied
            </motion.div>
          )}

          {/* Send Button Row */}
          <div className="flex items-center justify-between">
            <span className="text-white/80 text-sm bg-white/10 px-3 py-1.5 rounded-full">
              {recipientName}
            </span>
            
            <Button
              onClick={handleSend}
              disabled={isUploading}
              className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center shadow-lg"
            >
              {isUploading ? (
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              ) : (
                <Send className="h-6 w-6 text-white" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
