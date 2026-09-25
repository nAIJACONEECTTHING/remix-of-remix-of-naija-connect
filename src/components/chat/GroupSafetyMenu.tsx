import { useState } from "react";
import { MoreVertical, Flag, Ban, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface Member { user_id: string; display_name: string; photo_url: string | null }
const REASONS = ["Harassment", "Inappropriate media", "Spam or scam", "Fake profile", "Underage"];

export function GroupSafetyMenu({ members }: { members: Member[] }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"report" | "block" | null>(null);
  const [target, setTarget] = useState<Member | null>(null);

  const close = () => { setOpen(false); setMode(null); setTarget(null); };

  const report = async (reason: string) => {
    if (!user || !target) return;
    const { error } = await supabase.from("user_reports").insert({
      reporter_id: user.id, reported_user_id: target.user_id, reason, description: "Reported from group chat",
    } as any);
    toast(error ? { title: "Could not report", description: error.message, variant: "destructive" } : { title: `${target.display_name} reported`, description: "Our team will review this." });
    close();
  };

  const block = async (m: Member) => {
    if (!user) return;
    const { error } = await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: m.user_id } as any);
    toast(error ? { title: "Could not block", description: error.message, variant: "destructive" } : { title: `${m.display_name} blocked` });
    close();
  };

  return (
    <>
      <button aria-label="Safety options" onClick={() => setOpen(true)}
        className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center shrink-0">
        <MoreVertical className="h-5 w-5 text-white" strokeWidth={1.8} />
      </button>
      {open && (
        <div className="fixed inset-0 z-[200] bg-background/70 backdrop-blur-sm flex items-end" onClick={close}>
          <div className="w-full rounded-t-3xl bg-card border-t border-border p-5 max-h-[75dvh] overflow-y-auto"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 20px)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold text-foreground">
                {!mode ? "Safety" : target ? `Why report ${target.display_name}?` : mode === "report" ? "Report a member" : "Block a member"}
              </h3>
              <button onClick={close} aria-label="Close"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            {!mode && (
              <div className="space-y-2">
                <button onClick={() => setMode("report")} className="w-full h-14 rounded-2xl bg-muted flex items-center gap-3 px-4 text-foreground font-semibold"><Flag className="h-5 w-5 text-secondary" strokeWidth={1.8} />Report a member</button>
                <button onClick={() => setMode("block")} className="w-full h-14 rounded-2xl bg-muted flex items-center gap-3 px-4 text-destructive font-semibold"><Ban className="h-5 w-5" strokeWidth={1.8} />Block a member</button>
              </div>
            )}
            {mode && !target && (
              <div className="space-y-2">
                {members.length === 0 && <p className="text-muted-foreground text-sm">No other members yet.</p>}
                {members.map((m) => (
                  <button key={m.user_id} onClick={() => (mode === "block" ? block(m) : setTarget(m))}
                    className="w-full h-14 rounded-2xl bg-muted flex items-center gap-3 px-3 text-foreground font-medium">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-primary/30 flex items-center justify-center text-sm font-bold">
                      {m.photo_url ? <img src={m.photo_url} alt="" className="w-full h-full object-cover" /> : m.display_name?.[0]}
                    </div>
                    {m.display_name}
                  </button>
                ))}
              </div>
            )}
            {mode === "report" && target && (
              <div className="space-y-2">
                {REASONS.map((r) => (
                  <button key={r} onClick={() => report(r)} className="w-full h-12 rounded-2xl bg-muted text-left px-4 text-foreground font-medium">{r}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
