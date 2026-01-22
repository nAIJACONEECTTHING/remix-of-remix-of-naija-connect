import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Lightbulb, Send, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAIIcebreakers } from "@/hooks/useAI";

interface AIIcebreakerPanelProps {
  myProfile: {
    display_name: string;
    bio?: string;
    occupation?: string;
    interests?: string[];
  };
  theirProfile: {
    display_name: string;
    bio?: string;
    occupation?: string;
    interests?: string[];
  };
  onSelectMessage: (message: string) => void;
  onClose: () => void;
}

type ToneType = "funny" | "flirty" | "casual" | "intellectual" | "bold";

export function AIIcebreakerPanel({ 
  myProfile, 
  theirProfile, 
  onSelectMessage, 
  onClose 
}: AIIcebreakerPanelProps) {
  const { generateIcebreakers, isLoading } = useAIIcebreakers();
  const [icebreakers, setIcebreakers] = useState<string[]>([]);
  const [selectedTone, setSelectedTone] = useState<ToneType>("casual");
  const [hasGenerated, setHasGenerated] = useState(false);

  const tones: { value: ToneType; label: string; emoji: string }[] = [
    { value: "casual", label: "Casual", emoji: "😊" },
    { value: "funny", label: "Funny", emoji: "😄" },
    { value: "flirty", label: "Flirty", emoji: "😏" },
    { value: "intellectual", label: "Smart", emoji: "🧠" },
    { value: "bold", label: "Bold", emoji: "🔥" },
  ];

  const handleGenerate = async () => {
    const result = await generateIcebreakers(myProfile, theirProfile, selectedTone);
    if (result?.icebreakers) {
      setIcebreakers(result.icebreakers);
      setHasGenerated(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed inset-x-0 bottom-0 z-50 bg-background border-t border-border rounded-t-3xl shadow-2xl max-h-[70vh] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">AI Icebreakers</h3>
            <p className="text-xs text-muted-foreground">
              Personalized for {theirProfile.display_name}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <div className="p-4 overflow-y-auto max-h-[calc(70vh-120px)]">
        {/* Tone Selection */}
        <div className="mb-4">
          <p className="text-sm font-medium text-foreground mb-2">Choose a tone:</p>
          <div className="flex flex-wrap gap-2">
            {tones.map((tone) => (
              <button
                key={tone.value}
                onClick={() => setSelectedTone(tone.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1 ${
                  selectedTone === tone.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                <span>{tone.emoji}</span>
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        {!hasGenerated && (
          <Button
            variant="hero"
            size="lg"
            className="w-full mb-4"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Lightbulb className="h-4 w-4 mr-2" />
                Generate Icebreakers
              </>
            )}
          </Button>
        )}

        {/* Icebreaker Suggestions */}
        <AnimatePresence>
          {icebreakers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">Suggestions:</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="text-primary"
                >
                  <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>

              {icebreakers.map((icebreaker, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => onSelectMessage(icebreaker)}
                  className="w-full p-4 bg-muted/50 hover:bg-muted rounded-2xl text-left transition-colors group"
                >
                  <p className="text-foreground text-sm leading-relaxed mb-2">
                    "{icebreaker}"
                  </p>
                  <div className="flex items-center gap-2 text-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    <Send className="h-3 w-3" />
                    Tap to use this message
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tips */}
        {!hasGenerated && (
          <div className="mt-6 p-4 bg-muted/30 rounded-2xl">
            <p className="text-sm text-muted-foreground">
              💡 <strong>Tip:</strong> The AI analyzes both profiles to create 
              personalized conversation starters based on shared interests and 
              profile details.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
