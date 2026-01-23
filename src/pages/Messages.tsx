import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppChatRoom } from "@/components/WhatsAppChatRoom";
import { DemoChatRoom } from "@/components/DemoChatRoom";
import { useConversations, Conversation } from "@/hooks/useMessages";
import { useMatches } from "@/hooks/useDiscovery";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { generateDemoConversations, DemoConversation } from "@/data/demoProfiles";

const Messages = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChat, setSelectedChat] = useState<{
    matchId: string;
    otherUser: {
      user_id: string;
      display_name: string;
      photo_url: string | null;
    };
    isDemo?: boolean;
    demoConversation?: DemoConversation;
  } | null>(null);

  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: matches, isLoading: matchesLoading } = useMatches();

  // Generate demo conversations when no real data
  const demoConversations = useMemo(() => generateDemoConversations(12), []);
  
  // Determine if we should use demo mode
  const useDemo = !user || (!conversationsLoading && !matchesLoading && 
    (conversations?.length || 0) === 0 && (matches?.length || 0) === 0);

  // Convert demo conversations to the format expected by the UI
  const formattedDemoConversations = useMemo(() => {
    return demoConversations.map(conv => ({
      match_id: conv.matchId,
      other_user: {
        user_id: conv.profile.user_id,
        display_name: conv.profile.display_name,
        photo_url: conv.profile.photos[0]?.photo_url || null,
      },
      last_message: conv.messages.length > 0 ? {
        content: conv.messages[conv.messages.length - 1].content,
        created_at: conv.messages[conv.messages.length - 1].timestamp.toISOString(),
      } : null,
      unread_count: Math.floor(Math.random() * 3),
      _demoConversation: conv, // Keep reference for demo chat room
    }));
  }, [demoConversations]);

  const newMatches = useDemo 
    ? demoConversations.slice(0, 5).map(conv => ({
        id: conv.matchId,
        otherUser: {
          user_id: conv.profile.user_id,
          display_name: conv.profile.display_name,
          photo_url: conv.profile.photos[0]?.photo_url || null,
        },
        _demoConversation: conv,
      }))
    : (matches?.filter(match => {
        const hasConversation = conversations?.some(c => c.match_id === match.id);
        return !hasConversation;
      }) || []);

  const activeConversations = useDemo ? formattedDemoConversations : (conversations || []);

  const filteredConversations = activeConversations.filter(conv =>
    conv.other_user.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  // Handle demo chat room
  if (selectedChat?.isDemo && selectedChat.demoConversation) {
    return (
      <DemoChatRoom
        conversation={selectedChat.demoConversation}
        onBack={() => setSelectedChat(null)}
      />
    );
  }

  // Handle real chat room with WhatsApp-style interface
  if (selectedChat && !selectedChat.isDemo) {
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
          <Button variant="ghost" size="icon" className="text-muted-foreground">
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
                {newMatches.map((match: any, index: number) => (
                  <motion.button
                    key={match.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setSelectedChat({
                      matchId: match.id,
                      otherUser: {
                        user_id: match.otherUser?.user_id || "",
                        display_name: match.otherUser?.display_name || "Unknown",
                        photo_url: match.otherUser?.photo_url || null,
                      },
                      isDemo: useDemo,
                      demoConversation: match._demoConversation,
                    })}
                    className="flex flex-col items-center gap-2 min-w-[72px]"
                  >
                    <div className="avatar-ring">
                      <img
                        src={match.otherUser?.photo_url || "/placeholder.svg"}
                        alt={match.otherUser?.display_name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground truncate max-w-[72px]">
                      {match.otherUser?.display_name?.split(' ')[0]}
                    </span>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Conversations List */}
          <section className="px-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Messages
            </h2>

            {filteredConversations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <MessageCircle className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">No messages yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  {matches?.length === 0 
                    ? "Start swiping to get matches and chat!"
                    : "Tap on a match above to start chatting!"
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredConversations.map((chat: any, index: number) => (
                  <motion.button
                    key={chat.match_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedChat({
                      matchId: chat.match_id,
                      otherUser: chat.other_user,
                      isDemo: useDemo,
                      demoConversation: chat._demoConversation,
                    })}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-muted/50 transition-colors"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={chat.other_user.photo_url || "/placeholder.svg"}
                        alt={chat.other_user.display_name}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                      <div className="online-dot" />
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
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default Messages;
