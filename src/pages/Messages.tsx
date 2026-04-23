import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Users, Sparkles } from "lucide-react";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { useConversations } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

const Messages = () => {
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
    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
    if (diffMin < 1) return "now";
    if (diffMin < 60) return `${diffMin} mins`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH} ${diffH === 1 ? "hour" : "hours"}`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}d`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatMsgPreview = (content: string | undefined, isMine: boolean) => {
    if (!content) return "Say hello";
    let preview = content;
    if (content.startsWith("[IMAGE]")) preview = "Photo";
    else if (content.startsWith("[IMAGE_ONCE]")) preview = "View once photo";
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
    <div
      className="min-h-screen pb-24"
      style={{
        background: "linear-gradient(180deg, hsl(285 60% 14%) 0%, hsl(270 40% 8%) 35%, hsl(260 30% 4%) 100%)",
      }}
    >
      {/* Status bar spacer */}
      <div className="h-12 pt-safe" />

      {/* Header — title + AI Assistant + Groups buttons */}
      <div className="flex items-center justify-between px-5 pt-1 pb-3">
        <h1 className="text-[26px] font-bold text-white tracking-tight">Chats</h1>
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => navigate("/ai-assistant")}
            aria-label="AI Assistant"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/8 backdrop-blur-xl border border-white/10"
            style={{ boxShadow: "0 0 18px hsl(var(--secondary) / 0.35)" }}
          >
            <Sparkles className="h-[17px] w-[17px]" strokeWidth={2} style={{ color: "hsl(var(--secondary-glow))" }} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => navigate("/groups")}
            className="flex items-center gap-1.5 px-3.5 h-10 rounded-full"
            style={{ background: "var(--gradient-primary)", boxShadow: "0 6px 18px hsl(var(--primary) / 0.4)" }}
          >
            <Users className="h-4 w-4 text-white" strokeWidth={2.4} />
            <span className="text-[12px] font-bold text-white">Groups</span>
          </motion.button>
        </div>
      </div>

      {/* Search bar — glass pill */}
      <div className="px-5 pb-4">
        <div className="relative flex items-center h-12 rounded-full bg-white/8 backdrop-blur-2xl border border-white/10 shadow-lg">
          <Search className="absolute left-4 h-[18px] w-[18px] text-white/50" strokeWidth={2} />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-full pl-11 pr-12 bg-transparent text-[15px] text-white placeholder:text-white/40 focus:outline-none"
          />
          <button className="absolute right-2 w-9 h-9 rounded-full bg-white/8 flex items-center justify-center">
            <SlidersHorizontal className="h-[15px] w-[15px] text-white/70" strokeWidth={2} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="w-9 h-9 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
        </div>
      ) : (
        <>
          {/* New Matches — circular gradient-ring avatars */}
          {newMatches.length > 0 && (
            <div className="px-5 pb-5">
              <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-5 px-5">
                {newMatches.slice(0, 12).map((match: any, i: number) => (
                  <motion.button
                    key={match.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSelectedChat({
                      matchId: match.id,
                      otherUser: {
                        user_id: match.otherUser?.user_id || "",
                        display_name: match.otherUser?.display_name || "Unknown",
                        photo_url: match.otherUser?.photo_url || null,
                        last_active_at: match.otherUser?.last_active_at,
                      },
                    })}
                    className="flex flex-col items-center gap-2 shrink-0"
                  >
                    <div
                      className="w-[60px] h-[60px] rounded-full p-[2.5px]"
                      style={{ background: "var(--gradient-ring)" }}
                    >
                      <div className="w-full h-full rounded-full p-[2px] bg-background/40">
                        <img
                          src={match.otherUser?.photo_url || "/placeholder.svg"}
                          alt=""
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-white/85 max-w-[64px] truncate">
                      {match.otherUser?.display_name?.split(" ")[0]}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Section label */}
          <div className="px-5 pb-2">
            <h2 className="text-[17px] font-semibold text-white">Messages</h2>
          </div>

          {/* Conversation list */}
          <div className="px-5">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mb-6 opacity-70">
                  <rect x="16" y="28" width="56" height="40" rx="20" stroke="hsl(var(--primary) / 0.5)" strokeWidth="1.5" fill="hsl(var(--primary) / 0.05)" />
                  <rect x="48" y="48" width="56" height="40" rx="20" stroke="hsl(var(--secondary) / 0.6)" strokeWidth="1.5" fill="hsl(var(--secondary) / 0.08)" />
                  <circle cx="64" cy="68" r="2" fill="hsl(var(--primary))" />
                  <circle cx="76" cy="68" r="2" fill="hsl(var(--primary))" />
                  <circle cx="88" cy="68" r="2" fill="hsl(var(--primary))" />
                  <path d="M100 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="hsl(var(--tertiary) / 0.6)" />
                  <path d="M20 16l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="hsl(var(--secondary) / 0.5)" />
                </svg>
                <h3 className="text-base font-semibold text-white mb-1.5">No conversations yet</h3>
                <p className="text-sm text-white/50 max-w-[240px] leading-relaxed">
                  Match with someone to start chatting
                </p>
                <button
                  onClick={() => navigate("/encounters")}
                  className="mt-5 px-6 py-3 rounded-full text-sm font-semibold text-white"
                  style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow-primary)" }}
                >
                  Start Swiping
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredConversations.map((chat: any, index: number) => {
                  const isMine = chat.last_message?.sender_id && chat.last_message.sender_id === (chat as any).my_id;
                  // Heuristic: check if last message starts with "You:" pattern won't work, use another approach
                  // We don't have my_id here, so check if not the other user
                  const lastMsgIsMine = chat.last_message?.sender_id !== chat.other_user.user_id;

                  return (
                    <motion.button
                      key={chat.match_id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.025 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedChat({ matchId: chat.match_id, otherUser: chat.other_user })}
                      className="w-full flex items-center gap-3.5 py-3 active:bg-white/5 rounded-2xl transition-colors"
                    >
                      {/* Avatar (no ring) */}
                      <div className="relative shrink-0">
                        <img
                          src={chat.other_user.photo_url || "/placeholder.svg"}
                          alt=""
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      </div>

                      {/* Name + preview */}
                      <div className="flex-1 min-w-0 text-left">
                        <h3 className="text-[15px] font-semibold text-white truncate">
                          {chat.other_user.display_name}
                        </h3>
                        <p className={`text-[13px] truncate mt-0.5 ${chat.unread_count > 0 ? "text-primary font-medium" : "text-white/55"}`}>
                          {formatMsgPreview(chat.last_message?.content, lastMsgIsMine)}
                        </p>
                      </div>

                      {/* Time + unread badge */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-[11px] text-white/45 font-medium">
                          {chat.last_message ? formatTime(chat.last_message.created_at) : ""}
                        </span>
                        {chat.unread_count > 0 && (
                          <span
                            className="min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                            style={{ background: "hsl(var(--primary))", boxShadow: "0 0 12px hsl(var(--primary) / 0.6)" }}
                          >
                            {chat.unread_count}
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Messages;
