import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Radar, Radio, MessageCircle, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useLikes } from "@/hooks/useDiscovery";
import { useLiveStreams } from "@/hooks/useLiveStream";

const navItems = [
  { path: "/discover", icon: Heart, label: "Discover" },
  { path: "/nearby", icon: Radar, label: "Nearby" },
  { path: "/live", icon: Radio, label: "Live", isLive: true },
  { path: "/messages", icon: MessageCircle, label: "Chats" },
  { path: "/profile", icon: UserRound, label: "Profile" },
];

const haptic = () => { try { navigator.vibrate?.(8); } catch { /* noop */ } };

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
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-3 lg:left-1/2 lg:max-w-lg lg:-translate-x-1/2"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)" }}>
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto rounded-2xl glass-heavy shadow-elevated">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <motion.button key={item.path} aria-label={item.label}
              onClick={() => { haptic(); navigate(item.path); }}
              className="relative flex flex-col items-center justify-center flex-1 h-full"
              whileTap={{ scale: 0.88 }}>
              {isActive && (
                <motion.span layoutId="nav-pill" className="absolute w-12 h-8 top-2.5 rounded-xl bg-primary/15 border border-primary/15"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }} />
              )}
              <div className="relative mt-0.5">
                 <Icon className={`h-[21px] w-[21px] transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
                   strokeWidth={1.5} />
                {item.isLive && hasActiveStreams && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-secondary">
                    <span className="absolute inset-0 rounded-full bg-secondary animate-ping" />
                  </span>
                )}
                {item.path === "/messages" && likesCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-secondary text-secondary-foreground text-[9px] font-bold flex items-center justify-center">
                    {likesCount > 99 ? "99+" : likesCount}
                  </span>
                )}
              </div>
              <span className={`relative mt-1 text-[10px] font-semibold ${isActive ? "text-primary" : "text-muted-foreground/70"}`}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
