import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bug, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLocation } from "react-router-dom";

const SEVERITIES = [
  { id: "low", label: "Low", color: "bg-blue-500/20 text-blue-400" },
  { id: "medium", label: "Medium", color: "bg-amber-500/20 text-amber-400" },
  { id: "high", label: "High", color: "bg-destructive/20 text-destructive" },
];

export const BugReportButton = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const handleSubmit = async () => {
    if (!description.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from("bug_reports" as any).insert({
      user_id: user.id,
      description: description.trim(),
      page_url: location.pathname,
      severity,
    } as any);
    setSubmitting(false);
    if (error) {
      toast({ title: "Failed to submit", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Bug reported! 🐛", description: "Thank you for helping us improve." });
      setDescription("");
      setOpen(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-24 left-4 z-40 w-12 h-12 rounded-full bg-card border border-border shadow-lg flex items-center justify-center"
      >
        <Bug className="h-5 w-5 text-muted-foreground" />
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50" onClick={() => setOpen(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl p-6 border-t border-border/20">
              <div className="w-12 h-1 rounded-full bg-muted mx-auto mb-4" />
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Bug className="h-5 w-5" /> Report a Bug
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <p className="text-xs text-muted-foreground mb-1">Page: {location.pathname}</p>

              <Textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe what went wrong..."
                className="mb-4 min-h-[100px]"
              />

              <div className="flex gap-2 mb-4">
                {SEVERITIES.map(s => (
                  <button key={s.id} onClick={() => setSeverity(s.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      severity === s.id ? s.color + " border-current" : "border-border text-muted-foreground"
                    }`}>
                    {s.label}
                  </button>
                ))}
              </div>

              <Button className="w-full" onClick={handleSubmit} disabled={submitting || !description.trim()}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Submit Report
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
