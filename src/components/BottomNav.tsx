import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Compass, Radio, MessagesSquare, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useLikes } from "@/hooks/useDiscovery";
import { useLiveStreams } from "@/hooks/useLiveStream";

const navItems = [
  { path: "/discover", icon: Home, label: "Home" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/live", icon: Radio, label: "Live", isLive: true },
  { path: "/messages", icon: MessagesSquare, label: "Chats" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: likesData } = useLikes();
  const { streams } = useLiveStreams();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const onChange = () => setChatOpen(document.body.dataset.chatOpen === "true");
    window.addEventListener("chat-open-change", onChange);
    onChange();
    return () => window.removeEventListener("chat-open-change", onChange);
  }, []);

  const hiddenPaths = ["/", "/login", "/signup", "/welcome", "/forgot-password", "/onboarding", "/splash", "/verification", "/go-live", "/edit-profile", "/swipe-history"];
  if (hiddenPaths.includes(location.pathname)) return null;
  if (location.pathname.startsWith("/groups/")) return null;
  if (chatOpen) return null;

  const likesCount = (likesData as any)?.count ?? (likesData?.likes?.length ?? 0);
  const hasActiveStreams = streams.length > 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-2xl border-t border-border/15"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-14 max-w-lg mx-auto">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isMessages = item.path === "/messages";
          const isLiveTab = item.isLive;

          return (
            <motion.button key={item.path} onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center flex-1 h-full"
              whileTap={{ scale: 0.85 }}>
              <div className="relative">
                <Icon className={`h-5 w-5 transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground/60"}`}
                  strokeWidth={isActive ? 2.5 : 1.8} />

                {isLiveTab && hasActiveStreams && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-destructive">
                    <span className="absolute inset-0 rounded-full bg-destructive animate-ping" />
                  </span>
                )}

                {isMessages && likesCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                    {likesCount > 99 ? "99+" : likesCount}
                  </span>
                )}
              </div>
              <span className={`mt-0.5 text-[9px] font-medium transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground/50"}`}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
