import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Loader2, MessageCircle, X, Archive, Star,
  Bot, Plus, Users, Sparkles, Coins, TrendingUp, Filter, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations, Conversation } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { formatLastSeen, isOnline as checkIsOnline } from "@/hooks/useLastSeen";
import { useCredits } from "@/hooks/useCredits";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type FilterType = "all" | "unread" | "online" | "starred" | "archived";

const Messages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [archivedChats, setArchivedChats] = useState<string[]>([]);
  const [starredChats, setStarredChats] = useState<string[]>([]);
  const [fabOpen, setFabOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: { user_id: string; display_name: string; photo_url: string | null; last_active_at?: string | null; };
  } | null>(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();
  const { balance: coinBalance } = useCredits();

  const newMatches = matches?.filter(match => !conversations?.some(c => c.match_id === match.id)) || [];
  const activeConversations = conversations || [];

  const filteredConversations = useMemo(() => {
    let result = activeConversations.filter(conv =>
      conv.other_user.display_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    switch (activeFilter) {
      case "unread": result = result.filter(conv => conv.unread_count > 0); break;
      case "online": result = result.filter(conv => checkIsOnline((conv.other_user as any).last_active_at || null)); break;
      case "archived": result = result.filter(conv => archivedChats.includes(conv.match_id)); break;
      case "starred": result = result.filter(conv => starredChats.includes(conv.match_id)); break;
      default: result = result.filter(conv => !archivedChats.includes(conv.match_id)); break;
    }
    return result;
  }, [activeConversations, searchQuery, activeFilter, archivedChats, starredChats]);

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

  const toggleArchive = (id: string) => setArchivedChats(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const toggleStar = (id: string) => setStarredChats(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const filters: { id: FilterType; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread" },
    { id: "online", label: "Online" },
    { id: "starred", label: "Starred" },
    { id: "archived", label: "Archived" },
  ];

  if (selectedChat) {
    return <WhatsAppChatRoom matchId={selectedChat.matchId} otherUser={selectedChat.otherUser} onBack={() => setSelectedChat(null)} />;
  }

  const isLoading = conversationsLoading || matchesLoading;
  const unreadTotal = activeConversations.filter(c => c.unread_count > 0).length;

  const formatMsgPreview = (content: string | undefined) => {
    if (!content) return "Say hello!";
    if (content.startsWith("[IMAGE]")) return "📷 Photo";
    if (content.startsWith("[VIDEO]")) return "🎥 Video";
    if (content.startsWith("[VOICE]")) return "🎙️ Voice message";
    if (content.startsWith("[GIF]")) return "GIF";
    if (content.startsWith("[LOCATION]")) return "📍 Location";
    if (content === "This message was deleted") return "Message deleted";
    return content;
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Messages</h1>
            {unreadTotal > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-bold">{unreadTotal}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowSearch(!showSearch)}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-muted/50">
              <Search className="h-4 w-4 text-muted-foreground" />
            </motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/ai-assistant")}
              className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Bot className="h-4 w-4 text-white" />
            </motion.button>
          </div>
        </div>

        {/* Earnings Ticker - Compact */}
        <div className="flex items-center gap-2 mb-3 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border border-amber-500/15">
          <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-[11px] text-foreground flex-1">Earn <strong className="text-amber-400">1 coin</strong> / 3 msgs</span>
          <span className="flex items-center gap-1 text-xs font-bold text-amber-400">
            <Coins className="h-3 w-3" /> {coinBalance}
          </span>
        </div>

        {/* Search - Expandable */}
        <AnimatePresence>
          {showSearch && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-2">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text" placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border/30 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Toggle */}
        <div className="flex items-center gap-2">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeFilter !== "all" || showFilters
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-muted/50 text-muted-foreground border border-border/20"
            }`}
          >
            <Filter className="h-3 w-3" />
            {activeFilter !== "all" ? filters.find(f => f.id === activeFilter)?.label : "Filter"}
            <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
          </motion.button>
        </div>

        {/* Collapsed Filter Chips */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-2"
            >
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                {filters.map((f) => (
                  <button key={f.id} onClick={() => { setActiveFilter(f.id); setShowFilters(false); }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                      activeFilter === f.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}>
                    {f.label}
                    {f.id === "unread" && unreadTotal > 0 && (
                      <span className="ml-1 px-1 py-0.5 rounded-full text-[10px] bg-white/20">{unreadTotal}</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* New Matches */}
          {newMatches.length > 0 && (
            <section className="pt-2 mb-2">
              <div className="px-5 mb-2">
                <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">New Matches</h2>
              </div>
              <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-hide">
                {newMatches.map((match: any, i: number) => {
                  const online = checkIsOnline(match.otherUser?.last_active_at || null);
                  return (
                    <motion.button key={match.id}
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
                      onClick={() => setSelectedChat({
                        matchId: match.id,
                        otherUser: { user_id: match.otherUser?.user_id || "", display_name: match.otherUser?.display_name || "Unknown", photo_url: match.otherUser?.photo_url || null, last_active_at: match.otherUser?.last_active_at },
                      })}
                      className="flex flex-col items-center gap-1.5 min-w-[64px]"
                    >
                      <div className="relative">
                        <div className="p-0.5 rounded-full bg-gradient-to-br from-primary to-secondary">
                          <img src={match.otherUser?.photo_url || "/placeholder.svg"} alt={match.otherUser?.display_name}
                            className="w-14 h-14 rounded-full object-cover border-2 border-background" />
                        </div>
                        {online && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-success rounded-full border-2 border-background" />}
                      </div>
                      <span className="text-[11px] font-medium text-foreground truncate max-w-[64px]">{match.otherUser?.display_name?.split(' ')[0]}</span>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Conversations */}
          <section className="px-5 pb-32">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageCircle className="h-7 w-7 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  {activeFilter !== "all" ? "Nothing here" : "No messages yet"}
                </h3>
                <p className="text-sm text-muted-foreground text-center max-w-xs">
                  {activeFilter === "all" ? "Start swiping to get matches and chat!" : `No ${activeFilter} conversations`}
                </p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {filteredConversations.map((chat: any, index: number) => {
                  const online = checkIsOnline(chat.other_user.last_active_at || null);
                  const isStarred = starredChats.includes(chat.match_id);

                  return (
                    <motion.div key={chat.match_id}
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.02 }}
                      className="relative group"
                    >
                      <button
                        onClick={() => setSelectedChat({ matchId: chat.match_id, otherUser: chat.other_user })}
                        className="w-full flex items-center gap-3.5 p-3 rounded-2xl hover:bg-muted/30 transition-colors"
                      >
                        <div className="relative shrink-0">
                          <img src={chat.other_user.photo_url || "/placeholder.svg"} alt={chat.other_user.display_name}
                            className="w-14 h-14 rounded-full object-cover" />
                          {online && <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-success rounded-full border-2 border-background" />}
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-foreground truncate text-[15px]">{chat.other_user.display_name}</h3>
                              {isStarred && <Star className="h-3 w-3 text-amber-400 fill-amber-400 shrink-0" />}
                            </div>
                            <span className={`text-[11px] shrink-0 ml-2 ${chat.unread_count > 0 ? "text-primary font-bold" : "text-muted-foreground"}`}>
                              {chat.last_message ? formatTime(chat.last_message.created_at) : "New"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className={`text-[13px] truncate pr-2 ${chat.unread_count > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                              {formatMsgPreview(chat.last_message?.content)}
                            </p>
                            {chat.unread_count > 0 && (
                              <span className="shrink-0 min-w-[20px] h-[20px] px-1.5 rounded-full text-[10px] flex items-center justify-center font-bold text-primary-foreground bg-primary">
                                {chat.unread_count}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1">
                        <button onClick={(e) => { e.stopPropagation(); toggleStar(chat.match_id); }}
                          className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center">
                          <Star className={`h-3 w-3 ${isStarred ? "text-amber-400 fill-amber-400" : "text-muted-foreground"}`} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); toggleArchive(chat.match_id); }}
                          className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center">
                          <Archive className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* FAB */}
      <Sheet open={fabOpen} onOpenChange={setFabOpen}>
        <SheetTrigger asChild>
          <motion.button whileTap={{ scale: 0.9 }}
            className="fixed bottom-24 right-5 z-30 w-14 h-14 rounded-full shadow-xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 8px 30px hsl(var(--primary) / 0.4)" }}>
            <Plus className="h-6 w-6 text-white" />
          </motion.button>
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader className="pb-2">
            <SheetTitle className="text-left">New Conversation</SheetTitle>
          </SheetHeader>
          <div className="space-y-2 pb-6">
            <button onClick={() => { setFabOpen(false); navigate("/encounters"); }}
              className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-colors text-left">
              <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">New Match</h3>
                <p className="text-sm text-muted-foreground">Find someone to chat with</p>
              </div>
            </button>
            <button onClick={() => { setFabOpen(false); }}
              className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-colors text-left">
              <div className="w-12 h-12 rounded-full bg-tertiary/15 flex items-center justify-center">
                <Users className="h-6 w-6 text-tertiary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Create Group</h3>
                <p className="text-sm text-muted-foreground">Start a group chat with matches</p>
              </div>
            </button>
            <button onClick={() => { setFabOpen(false); navigate("/ai-assistant"); }}
              className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-colors text-left">
              <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Love Coach</h3>
                <p className="text-sm text-muted-foreground">Get dating tips and advice</p>
              </div>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Messages;
