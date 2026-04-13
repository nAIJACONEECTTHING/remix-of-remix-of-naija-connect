import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { isOnline as checkIsOnline } from "@/hooks/useLastSeen";

const Messages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: { user_id: string; display_name: string; photo_url: string | null; last_active_at?: string | null };
  } | null>(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();

  const newMatches = matches?.filter(match => !conversations?.some(c => c.match_id === match.id)) || [];
  const activeConversations = conversations || [];

  const filteredConversations = useMemo(() => {
    return activeConversations.filter(conv =>
      conv.other_user.display_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeConversations, searchQuery]);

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

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header — just title + search icon, like Tinder */}
      <header className="px-5 pt-safe">
        <div className="flex items-center justify-between h-14">
          <h1 className="text-2xl font-bold text-foreground">Messages</h1>
          <button
            onClick={() => setSearchQuery(searchQuery ? "" : " ")}
            className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground"
          >
            <Search className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Search bar — collapsible */}
        <AnimatePresence>
          {searchQuery !== "" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="relative pb-3">
                <Search className="absolute left-3.5 top-[11px] h-4 w-4 text-muted-foreground/40" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-muted/40 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                  value={searchQuery === " " ? "" : searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value || " ")}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 rounded-full border-2 border-muted border-t-primary animate-spin" />
        </div>
      ) : (
        <div className="overflow-y-auto">
          {/* New Matches — circular avatars, horizontal scroll (Tinder style) */}
          {newMatches.length > 0 && (
            <section className="px-5 pb-4">
              <p className="text-xs font-semibold text-primary mb-3 uppercase tracking-wider">New Matches</p>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
                {newMatches.map((match: any, i: number) => {
                  const online = checkIsOnline(match.otherUser?.last_active_at || null);
                  return (
                    <motion.button
                      key={match.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => setSelectedChat({
                        matchId: match.id,
                        otherUser: {
                          user_id: match.otherUser?.user_id || "",
                          display_name: match.otherUser?.display_name || "Unknown",
                          photo_url: match.otherUser?.photo_url || null,
                          last_active_at: match.otherUser?.last_active_at,
                        },
                      })}
                      className="flex flex-col items-center gap-1.5 shrink-0"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-primary to-secondary">
                          <img
                            src={match.otherUser?.photo_url || "/placeholder.svg"}
                            alt=""
                            className="w-full h-full rounded-full object-cover border-2 border-background"
                          />
                        </div>
                        {online && (
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-success border-2 border-background" />
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-foreground/70 truncate w-16 text-center">
                        {match.otherUser?.display_name?.split(" ")[0]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Divider */}
          {newMatches.length > 0 && filteredConversations.length > 0 && (
            <div className="mx-5 mb-1 border-t border-border/20" />
          )}

          {/* Conversations — clean list */}
          <section className="px-3">
            {filteredConversations.length === 0 && newMatches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-28 px-8">
                <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="mb-6 opacity-50">
                  <rect x="10" y="24" width="48" height="34" rx="17" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" fill="none" />
                  <rect x="42" y="40" width="48" height="34" rx="17" stroke="hsl(var(--primary))" strokeWidth="1.5" fill="hsl(var(--primary) / 0.05)" />
                  <circle cx="56" cy="57" r="2" fill="hsl(var(--primary) / 0.4)" />
                  <circle cx="66" cy="57" r="2" fill="hsl(var(--primary) / 0.4)" />
                  <circle cx="76" cy="57" r="2" fill="hsl(var(--primary) / 0.4)" />
                  <path d="M85 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="hsl(var(--primary) / 0.2)" />
                </svg>
                <h3 className="text-lg font-semibold text-foreground mb-1">No messages yet</h3>
                <p className="text-sm text-muted-foreground text-center max-w-[220px] leading-relaxed">
                  Match with someone to start chatting
                </p>
                <button onClick={() => navigate("/encounters")}
                  className="mt-5 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  Start Swiping
                </button>
              </div>
            ) : (
              filteredConversations.map((chat: any, index: number) => {
                const online = checkIsOnline(chat.other_user.last_active_at || null);
                return (
                  <motion.button
                    key={chat.match_id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    onClick={() => setSelectedChat({ matchId: chat.match_id, otherUser: chat.other_user })}
                    className="w-full flex items-center gap-3.5 px-2 py-3 hover:bg-muted/15 rounded-2xl transition-colors active:scale-[0.99]"
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <img
                        src={chat.other_user.photo_url || "/placeholder.svg"}
                        alt=""
                        className="w-14 h-14 rounded-full object-cover"
                      />
                      {online && (
                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-success border-2 border-background" />
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-[15px] truncate ${chat.unread_count > 0 ? "font-bold text-foreground" : "font-medium text-foreground/80"}`}>
                          {chat.other_user.display_name}
                        </span>
                        <span className={`text-[11px] shrink-0 ml-2 ${chat.unread_count > 0 ? "text-primary font-semibold" : "text-muted-foreground/40"}`}>
                          {chat.last_message ? formatTime(chat.last_message.created_at) : ""}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className={`text-[13px] truncate pr-2 ${chat.unread_count > 0 ? "text-foreground/60 font-medium" : "text-muted-foreground/40"}`}>
                          {formatMsgPreview(chat.last_message?.content)}
                        </p>
                        {chat.unread_count > 0 && (
                          <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full text-[10px] flex items-center justify-center font-bold text-primary-foreground bg-primary">
                            {chat.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                );
              })
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default Messages;
