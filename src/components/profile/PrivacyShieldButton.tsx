import { motion, AnimatePresence } from "framer-motion";
import { Shield, ShieldCheck, ShieldOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";

interface PrivacyShieldButtonProps {
  isPrivate: boolean;
  isUpdating: boolean;
  onToggle: () => Promise<boolean | undefined>;
}

export function PrivacyShieldButton({ isPrivate, isUpdating, onToggle }: PrivacyShieldButtonProps) {
  const [showDialog, setShowDialog] = useState(false);

  const handleToggle = async () => {
    const newState = await onToggle();
    setShowDialog(false);
    
    if (newState !== undefined) {
      toast.success(
        newState 
          ? "Privacy mode enabled. Your profile is now hidden from discovery."
          : "Privacy mode disabled. Your profile is now visible to others."
      );
    }
  };

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowDialog(true)}
        className={`relative p-2 rounded-full transition-colors ${
          isPrivate 
            ? "bg-amber-100 text-amber-600" 
            : "bg-muted text-muted-foreground hover:bg-muted/80"
        }`}
      >
        <AnimatePresence mode="wait">
          {isUpdating ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, rotate: -180 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 180 }}
            >
              <Loader2 className="h-5 w-5 animate-spin" />
            </motion.div>
          ) : isPrivate ? (
            <motion.div
              key="private"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
            >
              <ShieldCheck className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div
              key="public"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
            >
              <Shield className="h-5 w-5" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {isPrivate && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-500 border-2 border-background"
          />
        )}
      </motion.button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {isPrivate ? (
                <>
                  <ShieldCheck className="h-5 w-5 text-amber-600" />
                  Privacy Mode Active
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  Enable Privacy Mode
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {isPrivate 
                ? "Your profile is currently hidden from discovery. Other users won't see you in their swipe deck, but you can still message your existing matches."
                : "When privacy mode is enabled, your profile will be hidden from discovery. You won't appear in other users' swipe decks, but you can still chat with your matches."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <ShieldOff className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Hidden from Discovery</p>
                <p className="text-xs text-muted-foreground">You won't appear in swipe decks</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <Shield className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Matches Preserved</p>
                <p className="text-xs text-muted-foreground">Keep chatting with existing matches</p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleToggle} 
              disabled={isUpdating}
              variant={isPrivate ? "default" : "destructive"}
            >
              {isUpdating && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isPrivate ? "Disable Privacy Mode" : "Enable Privacy Mode"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
