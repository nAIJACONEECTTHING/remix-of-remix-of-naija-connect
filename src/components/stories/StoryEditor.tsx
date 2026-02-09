import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Type, Sticker, Pencil, Palette, Save, Undo, 
  Smile, MapPin, Clock, Hash, Sparkles, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

interface StoryEditorProps {
  imageUrl: string;
  onSave: (editedImageUrl: string, overlays: StoryOverlay[]) => void;
  onClose: () => void;
}

interface StoryOverlay {
  id: string;
  type: "text" | "sticker" | "poll" | "question" | "location" | "time";
  content: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
}

interface DrawingPath {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: "pen" | "marker" | "highlighter";
}

const DRAWING_COLORS = [
  "#ffffff", "#000000", "#ef4444", "#f97316", "#eab308", 
  "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899"
];

const FONTS = [
  { name: "Space Grotesk", value: "'Space Grotesk', sans-serif" },
  { name: "Arial", value: "Arial, sans-serif" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Courier", value: "'Courier New', monospace" },
];

const STICKERS = [
  "❤️", "🔥", "😍", "✨", "💯", "🎉", "😂", "🥰", 
  "💪", "🙌", "👀", "💕", "🌟", "💖", "😘", "🤩",
  "📍", "🎵", "☀️", "🌙", "🦋", "🌈", "💫", "⭐"
];

type EditorMode = "none" | "text" | "draw" | "stickers" | "filters";

export function StoryEditor({ imageUrl, onSave, onClose }: StoryEditorProps) {
  const [mode, setMode] = useState<EditorMode>("none");
  const [overlays, setOverlays] = useState<StoryOverlay[]>([]);
  const [drawings, setDrawings] = useState<DrawingPath[]>([]);
  const [currentDrawing, setCurrentDrawing] = useState<DrawingPath | null>(null);
  const [selectedOverlay, setSelectedOverlay] = useState<string | null>(null);
  
  // Drawing state
  const [drawColor, setDrawColor] = useState("#ffffff");
  const [drawWidth, setDrawWidth] = useState(4);
  const [drawTool, setDrawTool] = useState<"pen" | "marker" | "highlighter">("pen");
  
  // Text state
  const [textInput, setTextInput] = useState("");
  const [textColor, setTextColor] = useState("#ffffff");
  const [textFont, setTextFont] = useState(FONTS[0].value);
  const [textSize, setTextSize] = useState(24);
  
  // Filter state
  const [filter, setFilter] = useState("none");
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDrawingRef = useRef(false);

  // Drawing handlers
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (mode !== "draw") return;
    
    const point = getPoint(e);
    if (!point) return;
    
    isDrawingRef.current = true;
    setCurrentDrawing({
      points: [point],
      color: drawColor,
      width: drawWidth,
      tool: drawTool,
    });
  };

  const continueDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current || mode !== "draw" || !currentDrawing) return;
    
    const point = getPoint(e);
    if (!point) return;
    
    setCurrentDrawing({
      ...currentDrawing,
      points: [...currentDrawing.points, point],
    });
  };

  const endDrawing = () => {
    if (currentDrawing && currentDrawing.points.length > 1) {
      setDrawings([...drawings, currentDrawing]);
    }
    setCurrentDrawing(null);
    isDrawingRef.current = false;
  };

  const getPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    
    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // Render drawings on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const allPaths = currentDrawing ? [...drawings, currentDrawing] : drawings;
    
    allPaths.forEach((path) => {
      if (path.points.length < 2) return;
      
      ctx.beginPath();
      ctx.strokeStyle = path.color;
      ctx.lineWidth = path.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      
      if (path.tool === "highlighter") {
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = path.width * 3;
      } else if (path.tool === "marker") {
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = path.width * 2;
      } else {
        ctx.globalAlpha = 1;
      }
      
      ctx.moveTo(path.points[0].x, path.points[0].y);
      path.points.forEach((point) => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }, [drawings, currentDrawing]);

  // Add text overlay
  const addText = () => {
    if (!textInput.trim()) return;
    
    const newOverlay: StoryOverlay = {
      id: Date.now().toString(),
      type: "text",
      content: textInput,
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
      color: textColor,
      fontSize: textSize,
      fontFamily: textFont,
    };
    
    setOverlays([...overlays, newOverlay]);
    setTextInput("");
    setMode("none");
  };

  // Add sticker
  const addSticker = (emoji: string) => {
    const newOverlay: StoryOverlay = {
      id: Date.now().toString(),
      type: "sticker",
      content: emoji,
      x: 50,
      y: 50,
      scale: 1,
      rotation: 0,
    };
    setOverlays([...overlays, newOverlay]);
  };

  // Add location tag
  const addLocationTag = () => {
    const newOverlay: StoryOverlay = {
      id: Date.now().toString(),
      type: "location",
      content: "Lagos, Nigeria",
      x: 10,
      y: 80,
      scale: 1,
      rotation: 0,
    };
    setOverlays([...overlays, newOverlay]);
  };

  // Add time tag
  const addTimeTag = () => {
    const newOverlay: StoryOverlay = {
      id: Date.now().toString(),
      type: "time",
      content: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      x: 10,
      y: 10,
      scale: 1,
      rotation: 0,
    };
    setOverlays([...overlays, newOverlay]);
  };

  // Undo last action
  const handleUndo = () => {
    if (drawings.length > 0) {
      setDrawings(drawings.slice(0, -1));
    } else if (overlays.length > 0) {
      setOverlays(overlays.slice(0, -1));
    }
  };

  // Get filter CSS
  const getFilterStyle = () => {
    switch (filter) {
      case "vivid": return "saturate(1.3) contrast(1.1)";
      case "warm": return "sepia(0.2) saturate(1.2)";
      case "cool": return "hue-rotate(20deg) saturate(0.9)";
      case "bw": return "grayscale(1)";
      case "vintage": return "sepia(0.4) contrast(0.9)";
      case "dramatic": return "contrast(1.3) saturate(0.8)";
      default: return "none";
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      {/* Top toolbar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4 pt-safe bg-gradient-to-b from-black/50 to-transparent">
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white">
          <X className="w-6 h-6" />
        </Button>
        
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleUndo}
            className="text-white"
            disabled={drawings.length === 0 && overlays.length === 0}
          >
            <Undo className="w-5 h-5" />
          </Button>
          <Button 
            onClick={() => onSave(imageUrl, overlays)}
            className="bg-primary text-white rounded-full px-4"
          >
            <Save className="w-4 h-4 mr-2" />
            Done
          </Button>
        </div>
      </div>

      {/* Canvas area */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden"
        onMouseDown={startDrawing}
        onMouseMove={continueDrawing}
        onMouseUp={endDrawing}
        onMouseLeave={endDrawing}
        onTouchStart={startDrawing}
        onTouchMove={continueDrawing}
        onTouchEnd={endDrawing}
      >
        {/* Background image */}
        <img 
          src={imageUrl} 
          alt="Story" 
          className="w-full h-full object-contain"
          style={{ filter: getFilterStyle() }}
        />
        
        {/* Drawing canvas */}
        <canvas
          ref={canvasRef}
          width={containerRef.current?.offsetWidth || 400}
          height={containerRef.current?.offsetHeight || 800}
          className="absolute inset-0 pointer-events-none"
        />
        
        {/* Overlays */}
        {overlays.map((overlay) => (
          <motion.div
            key={overlay.id}
            drag={mode === "none"}
            dragMomentum={false}
            className="absolute cursor-move"
            style={{
              left: `${overlay.x}%`,
              top: `${overlay.y}%`,
              transform: `translate(-50%, -50%) scale(${overlay.scale}) rotate(${overlay.rotation}deg)`,
            }}
            onClick={() => setSelectedOverlay(overlay.id)}
          >
            {overlay.type === "text" && (
              <p 
                style={{ 
                  color: overlay.color,
                  fontSize: overlay.fontSize,
                  fontFamily: overlay.fontFamily,
                  textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                }}
                className="font-bold whitespace-nowrap"
              >
                {overlay.content}
              </p>
            )}
            {overlay.type === "sticker" && (
              <span className="text-4xl">{overlay.content}</span>
            )}
            {overlay.type === "location" && (
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-sm">
                <MapPin className="w-4 h-4" />
                {overlay.content}
              </div>
            )}
            {overlay.type === "time" && (
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-sm">
                <Clock className="w-4 h-4" />
                {overlay.content}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Bottom toolbar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 pb-safe bg-gradient-to-t from-black/80 to-transparent">
        {/* Mode-specific controls */}
        <AnimatePresence>
          {mode === "text" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-4 space-y-3"
            >
              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your text..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                autoFocus
              />
              <div className="flex gap-2 overflow-x-auto">
                {DRAWING_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setTextColor(color)}
                    className={`w-8 h-8 rounded-full border-2 shrink-0 ${textColor === color ? "border-white" : "border-transparent"}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <Button onClick={addText} className="w-full bg-primary">
                Add Text
              </Button>
            </motion.div>
          )}

          {mode === "draw" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-4 space-y-3"
            >
              <div className="flex gap-2 justify-center">
                {(["pen", "marker", "highlighter"] as const).map((tool) => (
                  <Button
                    key={tool}
                    variant={drawTool === tool ? "default" : "outline"}
                    onClick={() => setDrawTool(tool)}
                    className="capitalize"
                  >
                    {tool}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2 overflow-x-auto justify-center">
                {DRAWING_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setDrawColor(color)}
                    className={`w-8 h-8 rounded-full border-2 shrink-0 ${drawColor === color ? "border-white scale-110" : "border-transparent"}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white text-sm">Size:</span>
                <Slider
                  value={[drawWidth]}
                  onValueChange={([val]) => setDrawWidth(val)}
                  min={2}
                  max={20}
                  className="flex-1"
                />
              </div>
            </motion.div>
          )}

          {mode === "stickers" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-4"
            >
              <div className="grid grid-cols-8 gap-2 max-h-32 overflow-y-auto">
                {STICKERS.map((sticker, i) => (
                  <button
                    key={i}
                    onClick={() => addSticker(sticker)}
                    className="text-2xl p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {sticker}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <Button variant="outline" onClick={addLocationTag} className="flex-1 text-white border-white/20">
                  <MapPin className="w-4 h-4 mr-2" />
                  Location
                </Button>
                <Button variant="outline" onClick={addTimeTag} className="flex-1 text-white border-white/20">
                  <Clock className="w-4 h-4 mr-2" />
                  Time
                </Button>
              </div>
            </motion.div>
          )}

          {mode === "filters" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-4"
            >
              <div className="flex gap-3 overflow-x-auto">
                {["none", "vivid", "warm", "cool", "bw", "vintage", "dramatic"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`flex flex-col items-center gap-1 ${filter === f ? "opacity-100" : "opacity-60"}`}
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-white/20">
                      <img 
                        src={imageUrl} 
                        alt={f}
                        className="w-full h-full object-cover"
                        style={{ 
                          filter: f === "none" ? "none" : 
                            f === "vivid" ? "saturate(1.3)" :
                            f === "warm" ? "sepia(0.2)" :
                            f === "cool" ? "hue-rotate(20deg)" :
                            f === "bw" ? "grayscale(1)" :
                            f === "vintage" ? "sepia(0.4)" :
                            "contrast(1.3)"
                        }}
                      />
                    </div>
                    <span className="text-white text-xs capitalize">{f}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main tool buttons */}
        <div className="flex justify-center gap-4">
          <Button
            variant={mode === "text" ? "default" : "ghost"}
            size="icon"
            onClick={() => setMode(mode === "text" ? "none" : "text")}
            className="w-12 h-12 rounded-full text-white"
          >
            <Type className="w-5 h-5" />
          </Button>
          <Button
            variant={mode === "draw" ? "default" : "ghost"}
            size="icon"
            onClick={() => setMode(mode === "draw" ? "none" : "draw")}
            className="w-12 h-12 rounded-full text-white"
          >
            <Pencil className="w-5 h-5" />
          </Button>
          <Button
            variant={mode === "stickers" ? "default" : "ghost"}
            size="icon"
            onClick={() => setMode(mode === "stickers" ? "none" : "stickers")}
            className="w-12 h-12 rounded-full text-white"
          >
            <Smile className="w-5 h-5" />
          </Button>
          <Button
            variant={mode === "filters" ? "default" : "ghost"}
            size="icon"
            onClick={() => setMode(mode === "filters" ? "none" : "filters")}
            className="w-12 h-12 rounded-full text-white"
          >
            <Sparkles className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
