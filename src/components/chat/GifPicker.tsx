import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Loader2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface Gif {
  id: string;
  title: string;
  url: string;
  preview: string;
  width: number;
  height: number;
}

interface GifPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (gif: Gif) => void;
}

export function GifPicker({ isOpen, onClose, onSelect }: GifPickerProps) {
  const [query, setQuery] = useState("");
  const [gifs, setGifs] = useState<Gif[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGifs = useCallback(async (searchQuery?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: "25",
        offset: "0",
      });

      if (searchQuery && searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      } else {
        params.set("trending", "true");
      }

      const supabaseUrl = "https://qbvihwwenwpikxxbezmm.supabase.co";
      const session = await supabase.auth.getSession();
      const accessToken = session.data.session?.access_token || "";

      const response = await fetch(
        `${supabaseUrl}/functions/v1/giphy-search?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFidmlod3dlbndwaWt4eGJlem1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcyMDY0NDUsImV4cCI6MjA4Mjc4MjQ0NX0.TwMesFnXN923GnF6I4FpF7tLGmAaBE0mUlK9Ta1wgaM",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch GIFs");
      }

      const result = await response.json();
      setGifs(result.gifs || []);
    } catch (err: any) {
      console.error("GIF fetch error:", err);
      setError("Failed to load GIFs. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load trending on open
  useEffect(() => {
    if (isOpen) {
      fetchGifs();
    }
  }, [isOpen, fetchGifs]);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      fetchGifs(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query, isOpen, fetchGifs]);

  const handleSelect = (gif: Gif) => {
    onSelect(gif);
    onClose();
    setQuery("");
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="absolute bottom-full left-0 right-0 mb-2 bg-card rounded-2xl border border-border shadow-xl overflow-hidden z-50"
        style={{ maxHeight: "400px" }}
      >
        {/* Header */}
        <div className="p-3 border-b border-border flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search GIFs..."
              className="pl-9 bg-muted border-0 h-10"
              autoFocus
            />
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-2" style={{ maxHeight: "320px" }}>
          {isLoading && gifs.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>{error}</p>
              <Button variant="ghost" size="sm" onClick={() => fetchGifs(query)} className="mt-2">
                Try again
              </Button>
            </div>
          ) : gifs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No GIFs found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {gifs.map((gif) => (
                <motion.button
                  key={gif.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(gif)}
                  className="relative rounded-lg overflow-hidden bg-muted aspect-video"
                >
                  <img
                    src={gif.preview}
                    alt={gif.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Powered by Giphy */}
        <div className="p-2 border-t border-border flex items-center justify-center">
          <span className="text-xs text-muted-foreground">Powered by GIPHY</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
