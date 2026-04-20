import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Heart, X, RotateCcw, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SwipedRow {
  id: string;
  swiped_id: string;
  action: "like" | "pass" | "super_like";
  created_at: string;
  profile?: { display_name: string; photo_url: string | null };
}

const SwipeHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<"like" | "pass">("pass");
  const [items, setItems] = useState<SwipedRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data: swipes } = await supabase
        .from("swipes").select("id, swiped_id, action, created_at")
        .eq("swiper_id", user.id).order("created_at", { ascending: false }).limit(100);
      const ids = (swipes || []).map(s => s.swiped_id);
      if (!ids.length) { setItems([]); setLoading(false); return; }
      const [{ data: profs }, { data: pics }] = await Promise.all([
        supabase.from("profiles").select("user_id, display_name").in("user_id", ids),
        supabase.from("user_photos").select("user_id, photo_url").in("user_id", ids).eq("is_primary", true),
      ]);
      const profMap = new Map((profs || []).map((p: any) => [p.user_id, p.display_name]));
      const picMap = new Map((pics || []).map((p: any) => [p.user_id, p.photo_url]));
      setItems((swipes || []).map((s: any) => ({
        ...s,
        profile: { display_name: profMap.get(s.swiped_id) as string || "User", photo_url: picMap.get(s.swiped_id) as string || null },
      })));
      setLoading(false);
    })();
  }, [user]);

  const filtered = items.filter(i => tab === "like" ? i.action !== "pass" : i.action === "pass");

  const undo = async (row: SwipedRow) => {
    await supabase.from("swipes").delete().eq("id", row.id);
    setItems(prev => prev.filter(i => i.id !== row.id));
    toast({ title: "Removed from history", description: `${row.profile?.display_name} will appear in your discovery again.` });
  };

  return (
    <div className="min-h-screen pb-28" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      <header className="flex items-center gap-3 px-4 pb-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
          <ChevronLeft className="h-5 w-5 text-white" />
        </button>
        <h1 className="text-[18px] font-bold text-white">Swipe History</h1>
      </header>

      <div className="px-4 mb-4 flex gap-2">
        {[{ id: "pass", label: "Passed" }, { id: "like", label: "Liked" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`px-4 h-9 rounded-full text-[13px] font-bold ${tab === t.id ? "text-white" : "text-white/55 bg-white/5"}`}
            style={tab === t.id ? { background: "var(--gradient-primary)", boxShadow: "0 0 20px hsl(var(--primary) / 0.4)" } : undefined}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 text-primary animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 px-8">
          <div className="w-16 h-16 mx-auto rounded-3xl flex items-center justify-center mb-4"
            style={{ background: "var(--gradient-primary)" }}>
            {tab === "like" ? <Heart className="h-7 w-7 text-white" /> : <X className="h-7 w-7 text-white" />}
          </div>
          <p className="text-white/70 font-medium">No {tab === "like" ? "liked" : "passed"} profiles yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 px-3">
          {filtered.map((row, i) => (
            <motion.div key={row.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden">
              {row.profile?.photo_url ? (
                <img src={row.profile.photo_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
                  style={{ background: "var(--gradient-primary)" }}>
                  {row.profile?.display_name?.[0] || "?"}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-2 right-2">
                <p className="text-[12px] font-bold text-white truncate">{row.profile?.display_name}</p>
                <button onClick={() => undo(row)}
                  className="mt-1.5 w-full px-2 py-1.5 rounded-full text-[10px] font-bold text-white flex items-center justify-center gap-1"
                  style={{ background: "var(--gradient-primary)" }}>
                  <RotateCcw className="h-3 w-3" /> Undo
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SwipeHistory;
