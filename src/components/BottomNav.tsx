import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Compass, Radio, MessageCircle, User } from "lucide-react";
import { useLikes } from "@/hooks/useDiscovery";
import { useLiveStreams } from "@/hooks/useLiveStream";

const navItems = [
  { path: "/discover", icon: Home, label: "Home" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/live", icon: Radio, label: "Live", isLive: true },
  { path: "/messages", icon: MessageCircle, label: "Messages" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: likesData } = useLikes();
  const { streams } = useLiveStreams();

  const hiddenPaths = ["/", "/login", "/signup", "/welcome", "/forgot-password", "/onboarding", "/splash", "/verification", "/go-live"];
  if (hiddenPaths.includes(location.pathname)) return null;

  const likesCount = (likesData as any)?.count ?? (likesData?.likes?.length ?? 0);
  const hasActiveStreams = streams.length > 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border/20"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isMessages = item.path === "/messages";
          const isLiveTab = item.isLive;

          return (
            <motion.button key={item.path} onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center flex-1 h-full"
              whileTap={{ scale: 0.9 }}>
              <div className="relative">
                {isActive && (
                  <motion.div layoutId="nav-indicator"
                    className="absolute -inset-3 rounded-xl bg-primary/10"
                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }} />
                )}

                <Icon className={`relative z-10 h-[22px] w-[22px] transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground"}`} />

                {/* Live pulsing dot */}
                {isLiveTab && hasActiveStreams && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-destructive z-20">
                    <span className="absolute inset-0 rounded-full bg-destructive animate-ping" />
                  </span>
                )}

                {isMessages && likesCount > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center z-20">
                    {likesCount > 99 ? "99+" : likesCount}
                  </span>
                )}
              </div>
              <span className={`mt-1 text-[10px] font-medium transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                {item.label}
              </span>
              {/* Active dot indicator */}
              {isActive && (
                <motion.div layoutId="nav-dot" className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
