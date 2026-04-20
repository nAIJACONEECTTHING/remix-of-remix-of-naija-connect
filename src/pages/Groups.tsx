import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Plus, Users, Search, Sparkles, Camera, Check, X } from "lucide-react";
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

interface PotentialMember {
  user_id: string;
  display_name: string;
  photo_url: string | null;
}

type CreateStep = "details" | "members";

const Groups = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Create flow state (WhatsApp-style)
  const [showCreate, setShowCreate] = useState(false);
  const [step, setStep] = useState<CreateStep>("details");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [potentialMembers, setPotentialMembers] = useState<PotentialMember[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("group_chats").select("*").eq("is_active", true).order("created_at", { ascending: false });
      setGroups((data as any) || []);
      setLoading(false);
    })();
  }, []);

  // Load matches as potential members when entering "members" step
  useEffect(() => {
    if (step !== "members" || !user) return;
    (async () => {
      const { data: matches } = await supabase.from("matches").select("user_a_id, user_b_id")
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`).eq("is_active", true);
      const ids = (matches || []).map((m: any) => m.user_a_id === user.id ? m.user_b_id : m.user_a_id);
      if (!ids.length) { setPotentialMembers([]); return; }
      const [{ data: profs }, { data: pics }] = await Promise.all([
        supabase.from("profiles").select("user_id, display_name").in("user_id", ids),
        supabase.from("user_photos").select("user_id, photo_url").in("user_id", ids).eq("is_primary", true),
      ]);
      const picMap = new Map((pics || []).map((p: any) => [p.user_id, p.photo_url]));
      setPotentialMembers((profs || []).map((p: any) => ({
        user_id: p.user_id,
        display_name: p.display_name,
        photo_url: picMap.get(p.user_id) as string | null,
      })));
    })();
  }, [step, user]);

  const handleUploadPhoto = async (file: File) => {
    if (!user) return;
    setUploadingPhoto(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/group-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("user-photos").upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from("user-photos").getPublicUrl(path);
      setPhotoUrl(publicUrl);
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const resetCreate = () => {
    setShowCreate(false);
    setStep("details");
    setNewName(""); setNewDesc(""); setPhotoUrl(null);
    setSelectedMembers(new Set()); setMemberSearch("");
  };

  const handleCreate = async () => {
    if (!user || !newName.trim()) return;
    setCreating(true);
    const { data, error } = await supabase.from("group_chats")
      .insert({ name: newName.trim(), description: newDesc.trim() || null, created_by: user.id, photo_url: photoUrl })
      .select().single();
    if (error || !data) {
      toast({ title: "Could not create group", description: error?.message, variant: "destructive" });
      setCreating(false);
      return;
    }
    // Add creator as admin + invited members
    const memberRows = [
      { group_id: data.id, user_id: user.id, role: "admin" as const },
      ...Array.from(selectedMembers).map(uid => ({ group_id: data.id, user_id: uid, role: "member" as const })),
    ];
    await supabase.from("group_members").insert(memberRows);
    toast({ title: "Group created!" });
    setGroups(prev => [data as any, ...prev]);
    resetCreate();
    navigate(`/groups/${data.id}`);
  };

  const filtered = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));
  const filteredMembers = potentialMembers.filter(m => m.display_name.toLowerCase().includes(memberSearch.toLowerCase()));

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
          <span className="text-[12px] font-bold text-white">New</span>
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

      {/* WhatsApp-style Create Flow — full screen */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed inset-0 z-50 flex flex-col"
            style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}
          >
            {/* Header */}
            <header className="flex items-center justify-between px-4 pb-3 border-b border-white/5"
              style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
              <button onClick={step === "details" ? resetCreate : () => setStep("details")}
                className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center">
                {step === "details" ? <X className="h-5 w-5 text-white" /> : <ChevronLeft className="h-5 w-5 text-white" />}
              </button>
              <div className="text-center">
                <h2 className="text-[16px] font-bold text-white">{step === "details" ? "New Group" : "Add Members"}</h2>
                <p className="text-[11px] text-white/45">{step === "details" ? "Step 1 of 2" : `${selectedMembers.size} selected`}</p>
              </div>
              <button
                onClick={step === "details" ? () => setStep("members") : handleCreate}
                disabled={step === "details" ? !newName.trim() : creating}
                className="px-4 h-10 rounded-full text-[12px] font-bold text-white disabled:opacity-40"
                style={{ background: "var(--gradient-primary)" }}
              >
                {step === "details" ? "Next" : creating ? "..." : "Create"}
              </button>
            </header>

            {/* Body */}
            {step === "details" ? (
              <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* Group photo */}
                <div className="flex flex-col items-center mb-6">
                  <label className="relative cursor-pointer">
                    <div className="w-24 h-24 rounded-3xl overflow-hidden flex items-center justify-center"
                      style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
                      {photoUrl ? (
                        <img src={photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : uploadingPhoto ? (
                        <div className="w-7 h-7 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      ) : (
                        <Camera className="h-9 w-9 text-white" strokeWidth={1.8} />
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-lg">
                      <Plus className="h-4 w-4 text-primary" strokeWidth={2.5} />
                    </div>
                    <input type="file" accept="image/*" className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadPhoto(e.target.files[0])} />
                  </label>
                  <p className="text-[11px] text-white/45 mt-2">Tap to add group photo</p>
                </div>

                {/* Name */}
                <label className="text-[11px] uppercase tracking-wider text-white/45 font-semibold mb-2 block">Group Name</label>
                <input
                  value={newName} onChange={e => setNewName(e.target.value)} maxLength={50}
                  placeholder="e.g. Lagos Foodies"
                  className="w-full h-12 px-4 mb-1 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/35 focus:outline-none focus:border-primary/50"
                />
                <p className="text-[10px] text-white/35 text-right mb-5">{newName.length}/50</p>

                {/* Description */}
                <label className="text-[11px] uppercase tracking-wider text-white/45 font-semibold mb-2 block">Description (optional)</label>
                <textarea
                  value={newDesc} onChange={e => setNewDesc(e.target.value)} maxLength={200} rows={3}
                  placeholder="What's this group about?"
                  className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/35 focus:outline-none focus:border-primary/50 resize-none"
                />
                <p className="text-[10px] text-white/35 text-right">{newDesc.length}/200</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                {/* Selected chips */}
                {selectedMembers.size > 0 && (
                  <div className="flex gap-2 px-5 py-3 overflow-x-auto scrollbar-hide border-b border-white/5">
                    {Array.from(selectedMembers).map(uid => {
                      const m = potentialMembers.find(p => p.user_id === uid);
                      if (!m) return null;
                      return (
                        <motion.button
                          key={uid} initial={{ scale: 0 }} animate={{ scale: 1 }}
                          onClick={() => {
                            setSelectedMembers(prev => { const n = new Set(prev); n.delete(uid); return n; });
                          }}
                          className="flex flex-col items-center gap-1 shrink-0"
                        >
                          <div className="relative">
                            <div className="w-12 h-12 rounded-full overflow-hidden">
                              {m.photo_url ? <img src={m.photo_url} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold"
                                    style={{ background: "var(--gradient-primary)" }}>{m.display_name[0]}</div>}
                            </div>
                            <div className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-destructive flex items-center justify-center border-2 border-background">
                              <X className="h-3 w-3 text-white" strokeWidth={3} />
                            </div>
                          </div>
                          <span className="text-[10px] text-white/70 max-w-[60px] truncate">{m.display_name.split(" ")[0]}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {/* Search */}
                <div className="px-5 py-3">
                  <div className="relative flex items-center h-11 rounded-full bg-white/8 border border-white/10">
                    <Search className="absolute left-4 h-4 w-4 text-white/45" strokeWidth={2} />
                    <input
                      value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
                      placeholder="Search matches"
                      className="w-full h-full pl-10 pr-4 bg-transparent text-[14px] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Member list */}
                <div className="px-2">
                  {filteredMembers.length === 0 ? (
                    <div className="text-center py-16 px-8">
                      <Users className="h-10 w-10 text-white/30 mx-auto mb-3" strokeWidth={1.5} />
                      <p className="text-sm text-white/55">No matches available yet.</p>
                      <p className="text-xs text-white/40 mt-1">Match with people first to add them to a group.</p>
                    </div>
                  ) : filteredMembers.map(m => {
                    const sel = selectedMembers.has(m.user_id);
                    return (
                      <button
                        key={m.user_id}
                        onClick={() => setSelectedMembers(prev => {
                          const n = new Set(prev);
                          if (n.has(m.user_id)) n.delete(m.user_id); else n.add(m.user_id);
                          return n;
                        })}
                        className="w-full flex items-center gap-3 px-3 py-2.5 active:bg-white/5 rounded-2xl"
                      >
                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                          {m.photo_url ? <img src={m.photo_url} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-white font-bold"
                                style={{ background: "var(--gradient-primary)" }}>{m.display_name[0]}</div>}
                        </div>
                        <span className="flex-1 text-left text-[15px] font-medium text-white">{m.display_name}</span>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${sel ? "border-transparent" : "border-white/25"}`}
                          style={sel ? { background: "var(--gradient-primary)" } : undefined}>
                          {sel && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="text-center text-[11px] text-white/40 px-8 py-5">
                  You can also create the group with no members and invite people later.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Groups;
