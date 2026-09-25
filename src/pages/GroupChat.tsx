import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Send, Users, Smile, Image as ImageIcon, Plus, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { GroupSafetyMenu } from "@/components/chat/GroupSafetyMenu";

interface GroupMessage {
  id: string;
  content: string | null;
  content_type: string | null;
  media_url?: string | null;
  sender_id: string;
  created_at: string | null;
  sender?: { display_name: string; photo_url: string | null };
}

interface GroupInfo {
  id: string;
  name: string;
  description: string | null;
  photo_url: string | null;
}

const REACTIONS = ["❤️", "😂", "😮", "😢", "🙏", "🔥"];
type ReactionMap = Record<string, Record<string, string[]>>; // messageId -> emoji -> userIds

const GroupChat = () => {
  const { id: groupId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [members, setMembers] = useState<{ user_id: string; display_name: string; photo_url: string | null }[]>([]);
  const [text, setText] = useState("");
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [reactions, setReactions] = useState<ReactionMap>({});
  const [reactionTarget, setReactionTarget] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const longPressTimer = useRef<number | null>(null);

  const enrichSenders = async (msgs: GroupMessage[]) => {
    const ids = Array.from(new Set(msgs.map(m => m.sender_id)));
    if (!ids.length) return msgs;
    const [{ data: profs }, { data: pics }] = await Promise.all([
      supabase.from("profiles").select("user_id, display_name").in("user_id", ids),
      supabase.from("user_photos").select("user_id, photo_url").in("user_id", ids).eq("is_primary", true),
    ]);
    const profMap = new Map((profs || []).map((p: any) => [p.user_id, p.display_name as string]));
    const picMap = new Map((pics || []).map((p: any) => [p.user_id, p.photo_url as string]));
    return msgs.map(m => ({
      ...m,
      sender: { display_name: profMap.get(m.sender_id) || "Member", photo_url: picMap.get(m.sender_id) || null },
    }));
  };

  useEffect(() => {
    if (!groupId || !user) return;
    (async () => {
      const { data: g } = await supabase.from("group_chats").select("*").eq("id", groupId).single();
      setGroup(g as any);

      const { data: existing } = await supabase
        .from("group_members").select("id").eq("group_id", groupId).eq("user_id", user.id).maybeSingle();
      if (!existing) {
        await supabase.from("group_members").insert({ group_id: groupId, user_id: user.id, role: "member" });
      }

      const { data: mem } = await supabase.from("group_members").select("user_id").eq("group_id", groupId);
      const ids = (mem || []).map(m => m.user_id);
      setMemberCount(ids.length);
      if (ids.length) {
        const [{ data: profs }, { data: pics }] = await Promise.all([
          supabase.from("profiles").select("user_id, display_name").in("user_id", ids),
          supabase.from("user_photos").select("user_id, photo_url").in("user_id", ids).eq("is_primary", true),
        ]);
        const picMap = new Map((pics || []).map((p: any) => [p.user_id, p.photo_url as string]));
        setMembers((profs || []).map((p: any) => ({ user_id: p.user_id, display_name: p.display_name, photo_url: picMap.get(p.user_id) || null })));
      }

      const { data: msgs } = await supabase
        .from("group_messages").select("*").eq("group_id", groupId).order("created_at", { ascending: true }).limit(200);
      const enriched = await enrichSenders((msgs as any) || []);
      setMessages(enriched);
      setLoading(false);
    })();
  }, [groupId, user]);

  useEffect(() => {
    if (!groupId || !user) return;
    const channel = supabase.channel(`group-${groupId}`, { config: { presence: { key: user.id } } });

    channel
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages", filter: `group_id=eq.${groupId}` },
        async (payload) => {
          const msg = payload.new as GroupMessage;
          const [enriched] = await enrichSenders([msg]);
          setMessages(prev => prev.some(m => m.id === enriched.id) ? prev : [...prev, enriched]);
        })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (payload.user_id === user.id) return;
        setTypingUsers(prev => prev.includes(payload.name) ? prev : [...prev, payload.name]);
        window.setTimeout(() => setTypingUsers(prev => prev.filter(n => n !== payload.name)), 2500);
      })
      .on("broadcast", { event: "reaction" }, ({ payload }) => {
        setReactions(prev => {
          const messageReactions = { ...(prev[payload.messageId] || {}) };
          const users = messageReactions[payload.emoji] || [];
          if (users.includes(payload.userId)) {
            messageReactions[payload.emoji] = users.filter(u => u !== payload.userId);
            if (!messageReactions[payload.emoji].length) delete messageReactions[payload.emoji];
          } else {
            messageReactions[payload.emoji] = [...users, payload.userId];
          }
          return { ...prev, [payload.messageId]: messageReactions };
        });
      })
      .subscribe();

    channelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [groupId, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typingUsers]);

  const sendTyping = () => {
    if (!channelRef.current || !user) return;
    channelRef.current.send({
      type: "broadcast", event: "typing",
      payload: { user_id: user.id, name: (user.email || "Member").split("@")[0] },
    });
  };

  const handleSend = async () => {
    if (!text.trim() || !user || !groupId) return;
    const content = text.trim();
    setText("");
    const { error } = await supabase.from("group_messages").insert({
      group_id: groupId, sender_id: user.id, content, content_type: "text",
    });
    if (error) toast({ title: "Couldn't send", variant: "destructive" });
  };

  const handleUploadImage = async (file: File) => {
    if (!user || !groupId) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/group-${groupId}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("user-photos").upload(path, file);
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from("user-photos").getPublicUrl(path);
      const { error } = await supabase.from("group_messages").insert({
        group_id: groupId, sender_id: user.id,
        content: "[IMAGE]", content_type: "image", media_url: publicUrl,
      });
      if (error) throw error;
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleReact = (messageId: string, emoji: string) => {
    if (!channelRef.current || !user) return;
    channelRef.current.send({ type: "broadcast", event: "reaction", payload: { messageId, emoji, userId: user.id } });
    // optimistic local
    setReactions(prev => {
      const mr = { ...(prev[messageId] || {}) };
      const users = mr[emoji] || [];
      if (users.includes(user.id)) {
        mr[emoji] = users.filter(u => u !== user.id);
        if (!mr[emoji].length) delete mr[emoji];
      } else {
        mr[emoji] = [...users, user.id];
      }
      return { ...prev, [messageId]: mr };
    });
    setReactionTarget(null);
  };

  const startLongPress = (id: string) => {
    longPressTimer.current = window.setTimeout(() => setReactionTarget(id), 380);
  };
  const cancelLongPress = () => {
    if (longPressTimer.current) { window.clearTimeout(longPressTimer.current); longPressTimer.current = null; }
  };

  const formatTime = (ts: string | null) => {
    if (!ts) return "";
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: "linear-gradient(180deg, hsl(285 60% 12%) 0%, hsl(265 30% 6%) 50%, hsl(260 30% 4%) 100%)" }}>
      <header className="flex items-center gap-3 px-4 pb-3 border-b border-white/5"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white/8 backdrop-blur-xl flex items-center justify-center">
          <ChevronLeft className="h-5 w-5 text-white" strokeWidth={2} />
        </motion.button>

        <div className="w-11 h-11 rounded-2xl overflow-hidden shrink-0" style={{ background: "var(--gradient-primary)" }}>
          {group?.photo_url ? (
            <img src={group.photo_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Users className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-[16px] font-bold text-white truncate">{group?.name || "Group"}</h1>
          <p className="text-[11px] text-white/50">
            {memberCount} {memberCount === 1 ? "member" : "members"}
            {typingUsers.length > 0 && <span className="text-primary"> · {typingUsers[0]} typing…</span>}
          </p>
        </div>

        <div className="flex -space-x-2">
          {members.slice(0, 3).map(m => (
            <div key={m.user_id} className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-background">
              {m.photo_url ? <img src={m.photo_url} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ background: "var(--gradient-primary)" }}>{m.display_name?.[0]?.toUpperCase() || "?"}</div>}
            </div>
          ))}
        </div>
        <GroupSafetyMenu members={members.filter((m) => m.user_id !== user?.id)} />
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-9 h-9 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center px-6">
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
              style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}>
              <Smile className="h-7 w-7 text-white" strokeWidth={2} />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Start the conversation</h3>
            <p className="text-sm text-white/50">Be the first to break the ice in this group</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((m, i) => {
              const isMe = m.sender_id === user?.id;
              const prev = messages[i - 1];
              const sameSender = prev && prev.sender_id === m.sender_id;
              const msgReactions = reactions[m.id] || {};
              const isImage = m.content_type === "image" && m.media_url;

              return (
                <motion.div
                  key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex items-end gap-2 ${isMe ? "justify-end" : "justify-start"}`}
                >
                  {!isMe && (
                    <div className={`w-7 h-7 rounded-full overflow-hidden shrink-0 ${sameSender ? "invisible" : ""}`}>
                      {m.sender?.photo_url ? <img src={m.sender.photo_url} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-white"
                            style={{ background: "var(--gradient-primary)" }}>{m.sender?.display_name?.[0]?.toUpperCase() || "?"}</div>}
                    </div>
                  )}
                  <div className={`max-w-[78%] ${isMe ? "items-end" : "items-start"} flex flex-col relative`}>
                    {!isMe && !sameSender && (
                      <span className="text-[10px] font-semibold text-primary/80 mb-0.5 px-1">{m.sender?.display_name || "Member"}</span>
                    )}
                    <div
                      onPointerDown={() => startLongPress(m.id)}
                      onPointerUp={cancelLongPress}
                      onPointerLeave={cancelLongPress}
                      className={`select-none ${isImage ? "rounded-2xl overflow-hidden" :
                        isMe ? "px-3.5 py-2 rounded-2xl rounded-br-md text-white text-[14px] leading-snug"
                          : "px-3.5 py-2 rounded-2xl rounded-bl-md text-white text-[14px] leading-snug bg-white/8 backdrop-blur-xl border border-white/8"}`}
                      style={!isImage && isMe ? { background: "var(--gradient-primary)", boxShadow: "0 4px 16px hsl(var(--primary) / 0.25)" } : undefined}
                    >
                      {isImage ? (
                        <img src={m.media_url!} alt="" className="max-w-[260px] max-h-[360px] object-cover" />
                      ) : m.content}
                    </div>

                    {/* Reaction badges */}
                    {Object.keys(msgReactions).length > 0 && (
                      <div className={`flex gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                        {Object.entries(msgReactions).map(([emoji, users]) => (
                          <button key={emoji} onClick={() => handleReact(m.id, emoji)}
                            className={`px-1.5 py-0.5 rounded-full text-[11px] flex items-center gap-0.5 backdrop-blur-md
                              ${users.includes(user?.id || "") ? "bg-primary/30 border border-primary/50" : "bg-white/10 border border-white/10"}`}>
                            <span>{emoji}</span>
                            <span className="text-white/80 font-semibold">{users.length}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    <span className="text-[9px] text-white/30 mt-0.5 px-1">{formatTime(m.created_at)}</span>

                    {/* Reaction picker popover */}
                    <AnimatePresence>
                      {reactionTarget === m.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
                          className={`absolute -top-12 ${isMe ? "right-0" : "left-7"} z-20 flex gap-1 px-2 py-1.5 rounded-full bg-card/95 backdrop-blur-xl border border-white/10 shadow-2xl`}
                        >
                          {REACTIONS.map(e => (
                            <motion.button key={e} whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.25 }}
                              onClick={() => handleReact(m.id, e)} className="text-xl">{e}</motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {typingUsers.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-2">
            <div className="w-7 h-7 rounded-full bg-white/10" />
            <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white/8 backdrop-blur-xl border border-white/8 flex items-center gap-1">
              {[0, 1, 2].map(i => (
                <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-primary"
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Tap-out backdrop for reaction picker */}
      {reactionTarget && (
        <button className="fixed inset-0 z-10" onClick={() => setReactionTarget(null)} aria-label="Close" />
      )}

      <div className="px-3 pt-2 pb-2 border-t border-white/5"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)" }}>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-11 h-11 rounded-full bg-white/8 backdrop-blur-xl border border-white/10 flex items-center justify-center disabled:opacity-50"
          >
            {uploading ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <ImageIcon className="h-5 w-5 text-white/80" strokeWidth={2} />
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0])} />

          <div className="flex-1 flex items-center h-12 px-4 rounded-full bg-white/8 backdrop-blur-2xl border border-white/10">
            <input
              value={text}
              onChange={e => { setText(e.target.value); sendTyping(); }}
              onKeyDown={e => { if (e.key === "Enter") handleSend(); }}
              placeholder="Message the group…"
              className="flex-1 bg-transparent text-[15px] text-white placeholder:text-white/40 focus:outline-none"
            />
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={handleSend} disabled={!text.trim()}
            className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-40"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 20px hsl(var(--primary) / 0.4)" }}>
            <Send className="h-5 w-5 text-white" strokeWidth={2} />
          </motion.button>
        </div>
        <p className="text-[10px] text-white/35 text-center mt-1.5">Long-press a message to react</p>
      </div>
    </div>
  );
};

export default GroupChat;
