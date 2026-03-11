import { motion } from "framer-motion";
import { Megaphone, X } from "lucide-react";
import { useState } from "react";
import { usePremium } from "@/hooks/usePremium";

interface AdBannerProps {
  slotId: string;
  variant?: "banner" | "native" | "inline";
  className?: string;
}

export function AdBanner({ slotId, variant = "banner", className = "" }: AdBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const { isGold, isPlatinum } = usePremium();

  // Premium users don't see ads
  if (isGold || isPlatinum || dismissed) return null;

  if (variant === "native") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-2xl border border-border/30 bg-muted/20 backdrop-blur-sm p-4 ${className}`}
        data-ad-slot={slotId}
      >
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-2 right-2 w-5 h-5 rounded-full bg-muted/60 flex items-center justify-center"
        >
          <X className="w-3 h-3 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground mb-0.5">Sponsored</p>
            <p className="text-sm font-medium text-foreground truncate">Ad space available</p>
            <p className="text-xs text-muted-foreground">Place your ad here — contact us</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (variant === "inline") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/15 border border-border/10 ${className}`}
        data-ad-slot={slotId}
      >
        <Megaphone className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <p className="text-[11px] text-muted-foreground flex-1">Sponsored · Ad space available</p>
        <button onClick={() => setDismissed(true)}>
          <X className="w-3 h-3 text-muted-foreground" />
        </button>
      </motion.div>
    );
  }

  // Default banner
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary/5 via-muted/30 to-secondary/5 border border-border/20 backdrop-blur-sm p-4 ${className}`}
      data-ad-slot={slotId}
    >
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-muted/60 flex items-center justify-center z-10"
      >
        <X className="w-3 h-3 text-muted-foreground" />
      </button>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
          <Megaphone className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Sponsored</p>
          <p className="text-sm font-medium text-foreground">Advertise on Meet&Fvck</p>
          <p className="text-xs text-muted-foreground">Contact: ASAPWAVY100@gmail.com</p>
        </div>
      </div>
    </motion.div>
  );
}
