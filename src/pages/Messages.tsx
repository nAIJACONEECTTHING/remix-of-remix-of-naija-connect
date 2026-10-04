import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCheck, Filter, MessageCircle, Search, Sparkles, Users, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useNavigate } from "react-router-dom";

type ChatFilter = "all" | "unread";

const Messages = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: { user_id: string; display_name: string; photo_url: string | null; last_active_at?: string | null };
  } | null>(null);
  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();
  const newMatches = matches?.filter((match) => !conversations?.some((chat) => chat.match_id === match.id)) || [];

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return (conversations || []).filter((conversation) => {
      const matchesSearch = !query || conversation.other_user.display_name.toLowerCase().includes(query);
      const matchesFilter = filter === "all" || conversation.unread_count > 0;
      return matchesSearch && matchesFilter;
    });
  }, [conversations, filter, searchQuery]);

  const formatTime = (timestamp: string | null) => {
    if (!timestamp) return "";
    const diffMin = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);
    if (diffMin < 1) return "now";
    if (diffMin < 60) return `${diffMin}m`;
    if (diffMin < 1440) return `${Math.floor(diffMin / 60)}h`;
    return `${Math.floor(diffMin / 1440)}d`;
  };

  const formatMessage = (content: string | undefined, isMine: boolean) => {
    if (!content) return "Start the conversation";
    let preview = content;
    if (content.startsWith("[IMAGE")) preview = "Photo";
    else if (content.startsWith("[VIDEO]")) preview = "Video";
    else if (content.startsWith("[VOICE]")) preview = "Voice note";
    else if (content.startsWith("[GIF]")) preview = "GIF";
    else if (content.startsWith("[LOCATION]")) preview = "Location";
    else if (content.startsWith("[REPLY:")) preview = content.replace(/^\[REPLY:[^\]]+\]\s*/, "");
    return isMine ? `You: ${preview}` : preview;
  };

  if (selectedChat) {
    return <WhatsAppChatRoom matchId={selectedChat.matchId} otherUser={selectedChat.otherUser} onBack={() => setSelectedChat(null)} />;
  }

  const isLoading = conversationsLoading || matchesLoading;

  return (
    <div className="min-h-screen bg-background pb-28 messages-page">
      <div className="h-[max(12px,env(safe-area-inset-top))]" />
      <header className="desktop-canvas px-5 pt-3 pb-5 flex items-end gap-3 lg:px-0 lg:pt-10">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">Stay close</p>
          <h1 className="heading-xl text-foreground lg:text-5xl">Chats</h1>
        </div>
        <button onClick={() => navigate("/ai-assistant")} aria-label="Open AI assistant" className="disc-btn h-11 w-11">
          <Sparkles className="h-[18px] w-[18px] text-secondary" strokeWidth={1.5} />
        </button>
        <button onClick={() => navigate("/groups")} aria-label="Open groups" className="disc-btn h-11 w-11">
          <Users className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />
        </button>
      </header>

      <div className="desktop-canvas px-5 pb-5 flex gap-2 lg:px-0">
        <label className="surface-row h-12 flex items-center gap-3 px-4 flex-1">
          <Search className="h-[18px] w-[18px] text-muted-foreground shrink-0" strokeWidth={1.5} />
          <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search conversations" className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </label>
        <button onClick={() => setFilter((current) => current === "all" ? "unread" : "all")} aria-label={filter === "all" ? "Show unread chats" : "Show all chats"} className={`disc-btn h-12 w-12 shrink-0 ${filter === "unread" ? "border-primary bg-primary/15" : ""}`}>
          <Filter className={`h-[17px] w-[17px] ${filter === "unread" ? "text-primary" : "text-muted-foreground"}`} strokeWidth={1.5} />
        </button>
      </div>

      {newMatches.length > 0 && (
        <section className="desktop-canvas pb-6 lg:px-0">
          <div className="px-5 flex items-center justify-between mb-3"><h2 className="text-[14px] font-bold text-foreground">New connections</h2><span className="text-[11px] text-muted-foreground">{newMatches.length} waiting</span></div>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide px-5">
            {newMatches.slice(0, 10).map((match: any, index: number) => (
              <motion.button key={match.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} whileTap={{ scale: 0.94 }} onClick={() => setSelectedChat({ matchId: match.id, otherUser: { user_id: match.otherUser?.user_id || "", display_name: match.otherUser?.display_name || "Unknown", photo_url: match.otherUser?.photo_url || null, last_active_at: match.otherUser?.last_active_at } })} className="shrink-0 w-[66px]">
                <div className="w-16 h-16 rounded-full p-[2.5px]" style={{ background: "var(--gradient-ring)" }}><img src={match.otherUser?.photo_url || "/placeholder.svg"} alt={match.otherUser?.display_name || ""} className="w-full h-full rounded-full object-cover border-2 border-background" /></div>
                <span className="block mt-2 text-[11px] font-semibold text-foreground/80 truncate">{match.otherUser?.display_name?.split(" ")[0]}</span>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      <section className="desktop-canvas px-5 lg:px-0">
        <div className="flex items-center justify-between mb-3"><h2 className="text-[14px] font-bold text-foreground">Messages</h2>{filter === "unread" && <span className="chip chip-active py-1.5">Unread only</span>}</div>
        {isLoading ? <div className="flex justify-center py-24"><div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" /></div> : filteredConversations.length === 0 ? (
          <div className="surface-panel flex flex-col items-center justify-center text-center py-16 px-8">
            <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-5 bg-primary/12 border border-primary/20"><MessageCircle className="h-7 w-7 text-primary" strokeWidth={1.5} /></div>
            <h3 className="text-[17px] font-bold text-foreground mb-1.5">{filter === "unread" ? "You are all caught up" : "No conversations yet"}</h3>
            <p className="text-[13px] text-muted-foreground max-w-[250px] leading-relaxed">{filter === "unread" ? "Your unread messages will appear here." : "Make a connection and start a conversation that feels easy."}</p>
            {filter === "all" && <button onClick={() => navigate("/encounters")} className="mt-5 h-11 px-6 rounded-full text-[13px] font-bold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>Meet people</button>}
          </div>
        ) : (
          <div className="messages-layout">
          <div className="space-y-2">
            {filteredConversations.map((chat: any, index: number) => {
              const lastMsgIsMine = chat.last_message?.sender_id !== chat.other_user.user_id;
              return <motion.button key={chat.match_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.025 }} whileTap={{ scale: 0.985 }} onClick={() => setSelectedChat({ matchId: chat.match_id, otherUser: chat.other_user })} className="surface-row w-full flex items-center gap-3.5 p-3 text-left">
                <div className="relative shrink-0"><img src={chat.other_user.photo_url || "/placeholder.svg"} alt={chat.other_user.display_name} className="w-14 h-14 rounded-full object-cover" />{chat.unread_count > 0 && <span className="absolute -right-0.5 -bottom-0.5 w-4 h-4 rounded-full bg-secondary border-2 border-background" />}</div>
                <div className="flex-1 min-w-0"><h3 className="text-[14px] font-bold text-foreground truncate">{chat.other_user.display_name}</h3><p className={`text-[12px] truncate mt-1 ${chat.unread_count > 0 ? "text-primary font-semibold" : "text-muted-foreground"}`}>{formatMessage(chat.last_message?.content, lastMsgIsMine)}</p></div>
                <div className="flex flex-col items-end gap-2 shrink-0"><span className="text-[10px] text-muted-foreground">{formatTime(chat.last_message?.created_at || null)}</span>{chat.unread_count > 0 ? <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">{chat.unread_count}</span> : <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />}</div>
              </motion.button>;
            })}
          </div>
          <aside className="messages-context surface-panel hidden lg:flex"><div className="flex items-center justify-between"><div><p className="section-label">Conversation workspace</p><h2 className="mt-1 text-lg font-semibold text-foreground">Keep it easy.</h2></div><ArrowUpRight className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} /></div><div className="messages-context-art"><MessageCircle className="h-8 w-8 text-primary" strokeWidth={1.25} /><span /><span /></div><p className="text-sm leading-6 text-muted-foreground">Open a match to bring the WhatsApp-style room into focus. Your real-time messages, media, and voice notes stay in one place.</p><button onClick={() => navigate("/encounters")} className="mt-auto flex items-center justify-between rounded-xl border border-border bg-foreground/[0.03] p-3 text-left"><span><span className="block text-xs font-semibold text-foreground">Find a new connection</span><span className="block mt-1 text-[11px] text-muted-foreground">Browse your real discovery pool</span></span><SlidersHorizontal className="h-4 w-4 text-primary" strokeWidth={1.5} /></button></aside>
          </div>
        )}
      </section>
    </div>
  );
};

export default Messages;