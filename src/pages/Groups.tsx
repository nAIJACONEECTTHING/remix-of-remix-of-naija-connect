import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Plus, Users, Search, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Group {
  id: string;
  name: string;
  description: string | null;
  photo_url: string | null;
  created_at: string | null;
  member_count?: number;
}

const Groups = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("group_chats").select("*").eq("is_active", true).order("created_at", { ascending: false });
      setGroups((data as any) || []);
      setLoading(false);
    })();
  }, []);

  const handleCreate = async () => {
    if (!user || !newName.trim()) return;
    const { data, error } = await supabase.from("group_chats").insert({ name: newName, description: newDesc || null, created_by: user.id }).select().single();
    if (error) { toast({ title: "Could not create", variant: "destructive" }); return; }
    if (data) {
      await supabase.from("group_members").insert({ group_id: data.id, user_id: user.id, role: "admin" });
      setGroups(prev => [data as any, ...prev]);
      setShowCreate(false);
      setNewName(""); setNewDesc("");
      toast({ title: "Group created!" });
    }
  };

  const filtered = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen pb-28" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      <header className="flex items-center justify-between px-5 pb-4" style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
            <ChevronLeft className="h-5 w-5 text-white" strokeWidth={2} />
          </motion.button>
          <h1 className="text-[20px] font-bold text-white tracking-tight">Groups</h1>
        </div>
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => setShowCreate(true)}
          className="px-4 h-10 rounded-full flex items-center gap-1.5"
          style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 20px hsl(var(--primary) / 0.35)" }}>
          <Plus className="h-4 w-4 text-white" strokeWidth={2.5} />
          <span className="text-[12px] font-bold text-white">Create</span>
        </motion.button>
      </header>

      <div className="px-5 pb-4">
        <div className="relative flex items-center h-12 rounded-full bg-white/8 backdrop-blur-2xl border border-white/10">
          <Search className="absolute left-4 h-[18px] w-[18px] text-white/50" strokeWidth={2} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search groups"
            className="w-full h-full pl-11 pr-4 bg-transparent text-[15px] text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-9 h-9 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
            <Users className="h-9 w-9 text-white" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">No groups yet</h3>
          <p className="text-sm text-white/55 mb-6 max-w-[260px]">Create the first interest circle and start connecting</p>
          <button onClick={() => setShowCreate(true)} className="px-8 py-3.5 rounded-full font-bold text-sm text-white"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
            Create a Group
          </button>
        </div>
      ) : (
        <div className="px-5 space-y-2">
          {filtered.map((g, i) => (
            <motion.button
              key={g.id}
              onClick={() => navigate(`/groups/${g.id}`)}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/8"
            >
              <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0" style={{ background: "var(--gradient-primary)" }}>
                {g.photo_url ? (
                  <img src={g.photo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Users className="h-7 w-7 text-white" strokeWidth={2} />
                  </div>
                )}
              </div>
              <div className="flex-1 text-left min-w-0">
                <h3 className="text-[15px] font-semibold text-white truncate">{g.name}</h3>
                <p className="text-[12px] text-white/55 truncate">{g.description || "Tap to join the conversation"}</p>
              </div>
              <Sparkles className="h-4 w-4 text-primary/70" strokeWidth={2} />
            </motion.button>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowCreate(false)} />
          <motion.div
            initial={{ opacity: 0, y: "100%" }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl p-6 border-t border-white/10"
            style={{ background: "linear-gradient(180deg, hsl(265 30% 10%), hsl(260 30% 5%))" }}
          >
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-4">Create Group</h3>
            <input
              value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="Group name"
              className="w-full h-12 px-4 mb-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50"
            />
            <textarea
              value={newDesc} onChange={e => setNewDesc(e.target.value)}
              placeholder="What's this group about?"
              rows={3}
              className="w-full px-4 py-3 mb-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 resize-none"
            />
            <button onClick={handleCreate} disabled={!newName.trim()}
              className="w-full py-3.5 rounded-full text-white font-bold disabled:opacity-40"
              style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
              Create Group
            </button>
            <button onClick={() => setShowCreate(false)} className="w-full py-3 mt-2 text-white/55 text-sm font-medium">
              Cancel
            </button>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default Groups;
