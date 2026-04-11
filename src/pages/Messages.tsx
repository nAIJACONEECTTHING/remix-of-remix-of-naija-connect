import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, MessageCircle, Plus, Bot, ChevronDown } from "lucide-react";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations, Conversation } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { isOnline as checkIsOnline } from "@/hooks/useLastSeen";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type FilterType = "all" | "unread" | "online";

const Messages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showSearch, setShowSearch] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: { user_id: string; display_name: string; photo_url: string | null; last_active_at?: string | null };
  } | null>(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();

  const newMatches = matches?.filter(match => !conversations?.some(c => c.match_id === match.id)) || [];
  const activeConversations = conversations || [];

  const filteredConversations = useMemo(() => {
    let result = activeConversations.filter(conv =>
      conv.other_user.display_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    switch (activeFilter) {
      case "unread": result = result.filter(conv => conv.unread_count > 0); break;
      case "online": result = result.filter(conv => checkIsOnline((conv.other_user as any).last_active_at || null)); break;
    }
    return result;
  }, [activeConversations, searchQuery, activeFilter]);

  const formatTime = (timestamp: string | null) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffH = (now.getTime() - date.getTime()) / 3600000;
    if (diffH < 1) return formatDistanceToNow(date, { addSuffix: false }).replace("about ", "").replace("less than ", "");
    if (diffH < 24) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    if (diffH < 48) return "Yesterday";
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const formatMsgPreview = (content: string | undefined) => {
    if (!content) return "Say hello! 👋";
    if (content.startsWith("[IMAGE]")) return "📷 Photo";
    if (content.startsWith("[VIDEO]")) return "🎥 Video";
    if (content.startsWith("[VOICE]")) return "🎙️ Voice";
    if (content.startsWith("[GIF]")) return "GIF";
    if (content.startsWith("[LOCATION]")) return "📍 Location";
    if (content === "This message was deleted") return "Message deleted";
    return content;
  };

  if (selectedChat) {
    return <WhatsAppChatRoom matchId={selectedChat.matchId} otherUser={selectedChat.otherUser} onBack={() => setSelectedChat(null)} />;
  }

  const isLoading = conversationsLoading || matchesLoading;
  const unreadTotal = activeConversations.filter(c => c.unread_count > 0).length;

  return (
    <div className="page-container bg-background">
      {/* Minimal Header */}
      <header className="px-6 pt-safe">
        <div className="flex items-center justify-between h-14">
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Messages</h1>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSearch(!showSearch)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted/40 transition-colors"
            >
              <Search className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.5} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/ai-assistant")}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10"
            >
              <Bot className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />
            </motion.button>
          </div>
        </div>

        {/* Search */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="relative pb-3">
                <Search className="absolute left-3 top-[11px] h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:bg-muted/50 transition-colors"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Pills — ultra minimal */}
        <div className="flex gap-1.5 pb-3">
          {(["all", "unread", "online"] as FilterType[]).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                activeFilter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
              }`}
            >
              {f === "all" ? "All" : f === "unread" ? `Unread${unreadTotal > 0 ? ` (${unreadTotal})` : ""}` : "Online"}
            </button>
          ))}
        </div>
      </header>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-muted border-t-primary animate-spin" />
            <span className="text-xs text-muted-foreground">Loading chats...</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* New Matches Row */}
          {newMatches.length > 0 && (
            <section className="mb-1">
              <div className="px-6 mb-2.5">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">New Matches</span>
              </div>
              <div className="flex gap-4 overflow-x-auto px-6 pb-3 scrollbar-hide">
                {newMatches.map((match: any, i: number) => {
                  const online = checkIsOnline(match.otherUser?.last_active_at || null);
                  return (
                    <motion.button
                      key={match.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                      onClick={() => setSelectedChat({
                        matchId: match.id,
                        otherUser: {
                          user_id: match.otherUser?.user_id || "",
                          display_name: match.otherUser?.display_name || "Unknown",
                          photo_url: match.otherUser?.photo_url || null,
                          last_active_at: match.otherUser?.last_active_at,
                        },
                      })}
                      className="flex flex-col items-center gap-2 min-w-[56px]"
                    >
                      <div className="relative">
                        <div className="w-[52px] h-[52px] rounded-full p-[1.5px] bg-gradient-to-br from-primary via-secondary to-primary">
                          <img
                            src={match.otherUser?.photo_url || "/placeholder.svg"}
                            alt=""
                            className="w-full h-full rounded-full object-cover border-[2px] border-background"
                          />
                        </div>
                        {online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background" />
                        )}
                      </div>
                      <span className="text-[10px] font-medium text-foreground/70 truncate max-w-[56px]">
                        {match.otherUser?.display_name?.split(" ")[0]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Conversation List */}
          <section className="px-4 pb-28">
            {filteredConversations.length === 0 ? (
              /* Custom Empty State */
              <div className="flex flex-col items-center justify-center py-24 px-6">
                {/* Custom SVG — chat bubbles with sparkles */}
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mb-6 opacity-60">
                  <rect x="16" y="28" width="56" height="40" rx="20" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
                  <rect x="48" y="48" width="56" height="40" rx="20" stroke="hsl(var(--primary))" strokeWidth="1.5" fill="hsl(var(--primary) / 0.06)" />
                  <circle cx="64" cy="68" r="2" fill="hsl(var(--primary) / 0.4)" />
                  <circle cx="76" cy="68" r="2" fill="hsl(var(--primary) / 0.4)" />
                  <circle cx="88" cy="68" r="2" fill="hsl(var(--primary) / 0.4)" />
                  {/* Sparkles */}
                  <path d="M100 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="hsl(var(--primary) / 0.3)" />
                  <path d="M20 16l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="hsl(var(--secondary) / 0.3)" />
                </svg>
                <h3 className="text-base font-semibold text-foreground mb-1.5">No conversations yet</h3>
                <p className="text-sm text-muted-foreground/60 text-center max-w-[240px] leading-relaxed">
                  Match with someone to start chatting
                </p>
                <button
                  onClick={() => navigate("/encounters")}
                  className="mt-5 px-5 py-2.5 rounded-full text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  Start Swiping
                </button>
              </div>
            ) : (
              <div className="space-y-0">
                {filteredConversations.map((chat: any, index: number) => {
                  const online = checkIsOnline(chat.other_user.last_active_at || null);
                  return (
                    <motion.button
                      key={chat.match_id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.02, duration: 0.25 }}
                      onClick={() => setSelectedChat({ matchId: chat.match_id, otherUser: chat.other_user })}
                      className="w-full flex items-center gap-3 px-2 py-3.5 rounded-2xl hover:bg-muted/20 transition-all duration-200 active:scale-[0.98]"
                    >
                      {/* Avatar */}
                      <div className="relative shrink-0">
                        <img
                          src={chat.other_user.photo_url || "/placeholder.svg"}
                          alt=""
                          className="w-[50px] h-[50px] rounded-full object-cover"
                        />
                        {online && (
                          <div className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-[2px] border-background" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className={`text-[15px] truncate ${chat.unread_count > 0 ? "font-semibold text-foreground" : "font-medium text-foreground/80"}`}>
                            {chat.other_user.display_name}
                          </span>
                          <span className={`text-[11px] shrink-0 ml-3 ${chat.unread_count > 0 ? "text-primary font-semibold" : "text-muted-foreground/50"}`}>
                            {chat.last_message ? formatTime(chat.last_message.created_at) : ""}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className={`text-[13px] truncate pr-3 ${chat.unread_count > 0 ? "text-foreground/70" : "text-muted-foreground/50"}`}>
                            {formatMsgPreview(chat.last_message?.content)}
                          </p>
                          {chat.unread_count > 0 && (
                            <span className="shrink-0 w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold text-primary-foreground bg-primary">
                              {chat.unread_count}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* FAB — minimal */}
      <Sheet open={fabOpen} onOpenChange={setFabOpen}>
        <SheetTrigger asChild>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="fixed bottom-20 right-5 z-30 w-12 h-12 rounded-full flex items-center justify-center bg-primary shadow-lg shadow-primary/25"
          >
            <Plus className="h-5 w-5 text-primary-foreground" strokeWidth={2} />
          </motion.button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-3xl border-t border-border/20">
          <SheetHeader className="pb-1">
            <SheetTitle className="text-left text-base font-semibold">Start a conversation</SheetTitle>
          </SheetHeader>
          <div className="space-y-1 pb-6">
            {[
              { icon: MessageCircle, label: "Find a Match", desc: "Swipe to connect", action: () => navigate("/encounters"), color: "text-primary" },
              { icon: Bot, label: "AI Love Coach", desc: "Get dating advice", action: () => navigate("/ai-assistant"), color: "text-secondary" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => { setFabOpen(false); item.action(); }}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-muted/30 transition-colors text-left"
              >
                <div className={`w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center ${item.color}`}>
                  <item.icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{item.label}</h3>
                  <p className="text-xs text-muted-foreground/60">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Messages;
