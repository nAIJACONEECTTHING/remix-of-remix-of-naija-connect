import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, Loader2, MessageCircle, X, Check, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations, Conversation } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { formatLastSeen, isOnline as checkIsOnline } from "@/hooks/useLastSeen";

type FilterType = "all" | "unread" | "online" | "recent";

const Messages = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: {
      user_id: string;
      display_name: string;
      photo_url: string | null;
      last_active_at?: string | null;
    };
  } | null>(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();

  const newMatches = (matches?.filter(match => {
    const hasConversation = conversations?.some(c => c.match_id === match.id);
    return !hasConversation;
  }) || []);

  const activeConversations = conversations || [];

  // Apply filters
  const filteredConversations = useMemo(() => {
    let result = activeConversations.filter(conv =>
      conv.other_user.display_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    switch (activeFilter) {
      case "unread":
        result = result.filter(conv => conv.unread_count > 0);
        break;
      case "online":
        result = result.filter(conv => checkIsOnline((conv.other_user as any).last_active_at || null));
        break;
      case "recent":
        result = result.filter(conv => {
          if (!conv.last_message?.created_at) return false;
          const msgDate = new Date(conv.last_message.created_at);
          const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          return msgDate > dayAgo;
        });
        break;
    }

    return result;
  }, [activeConversations, searchQuery, activeFilter]);

  const formatTime = (timestamp: string | null) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return formatDistanceToNow(date, { addSuffix: false }).replace("about ", "").replace("less than ", "");
    }
    if (diffInHours < 24) {
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    if (diffInHours < 48) {
      return "Yesterday";
    }
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const filters: { id: FilterType; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread" },
    { id: "online", label: "Online" },
    { id: "recent", label: "Recent" },
  ];

  // Handle chat room with WhatsApp-style interface
  if (selectedChat) {
    return (
      <WhatsAppChatRoom
        matchId={selectedChat.matchId}
        otherUser={selectedChat.otherUser}
        onBack={() => setSelectedChat(null)}
      />
    );
  }

  const isLoading = conversationsLoading || matchesLoading;

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-foreground">Messages</h1>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`text-muted-foreground ${showFilters ? "bg-primary/10 text-primary" : ""}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search"
            className="w-full pl-12 pr-4 py-3 rounded-full bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 pt-3">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      activeFilter === filter.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {filter.label}
                    {filter.id === "unread" && activeConversations.filter(c => c.unread_count > 0).length > 0 && (
                      <span className="ml-1 text-xs">
                        ({activeConversations.filter(c => c.unread_count > 0).length})
                      </span>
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
          {/* New Matches Carousel */}
          {newMatches.length > 0 && (
            <section className="mb-6">
              <div className="px-4 mb-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  New Matches
                </h2>
              </div>

              <div className="scroll-x">
                {newMatches.map((match: any, index: number) => {
                  const online = checkIsOnline(match.otherUser?.last_active_at || null);
                  return (
                    <motion.button
                      key={match.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => setSelectedChat({
                        matchId: match.id,
                        otherUser: {
                          user_id: match.otherUser?.user_id || "",
                          display_name: match.otherUser?.display_name || "Unknown",
                          photo_url: match.otherUser?.photo_url || null,
                          last_active_at: match.otherUser?.last_active_at,
                        },
                      })}
                      className="flex flex-col items-center gap-2 min-w-[72px]"
                    >
                      <div className="relative">
                        <div className="avatar-ring">
                          <img
                            src={match.otherUser?.photo_url || "/placeholder.svg"}
                            alt={match.otherUser?.display_name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        </div>
                        {online && (
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-success rounded-full border-2 border-background" />
                        )}
                      </div>
                      <span className="text-xs font-medium text-foreground truncate max-w-[72px]">
                        {match.otherUser?.display_name?.split(' ')[0]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Conversations List */}
          <section className="px-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Messages
              </h2>
              {activeFilter !== "all" && (
                <button 
                  onClick={() => setActiveFilter("all")}
                  className="text-xs text-primary flex items-center gap-1"
                >
                  <X className="h-3 w-3" />
                  Clear filter
                </button>
              )}
            </div>

            {filteredConversations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <MessageCircle className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {activeFilter !== "all" ? "No matches for this filter" : "No messages yet"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  {activeFilter !== "all" 
                    ? "Try a different filter or search"
                    : matches?.length === 0 
                      ? "Start swiping to get matches and chat!"
                      : "Tap on a match above to start chatting!"
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredConversations.map((chat: any, index: number) => {
                  const online = checkIsOnline(chat.other_user.last_active_at || null);
                  const lastSeenText = formatLastSeen(chat.other_user.last_active_at || null);
                  
                  return (
                    <motion.button
                      key={chat.match_id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => setSelectedChat({
                        matchId: chat.match_id,
                        otherUser: chat.other_user,
                      })}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={chat.other_user.photo_url || "/placeholder.svg"}
                          alt={chat.other_user.display_name}
                          className="w-14 h-14 rounded-full object-cover"
                        />
                        {online ? (
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-success rounded-full border-2 border-background" />
                        ) : (
                          <div className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-muted rounded text-[9px] text-muted-foreground">
                            {lastSeenText}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-foreground truncate">
                            {chat.other_user.display_name}
                          </h3>
                          <span className="text-xs text-muted-foreground shrink-0 ml-2">
                            {chat.last_message ? formatTime(chat.last_message.created_at) : "New"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className={`text-sm truncate pr-2 ${
                            chat.unread_count > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                          }`}>
                            {chat.last_message?.content || "Say hello! 👋"}
                          </p>
                          {chat.unread_count > 0 && (
                            <span 
                              className="shrink-0 w-5 h-5 rounded-full text-xs flex items-center justify-center font-medium text-primary-foreground bg-primary"
                            >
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
    </div>
  );
};

export default Messages;
