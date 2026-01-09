import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Compass, Heart, MessageCircle, User } from "lucide-react";
import { useLikes } from "@/hooks/useDiscovery";

const navItems = [
  { path: "/encounters", icon: Flame, label: "Home" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/likes", icon: Heart, label: "Likes" },
  { path: "/messages", icon: MessageCircle, label: "Chat" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: likesData } = useLikes();

  // Hide on auth pages and onboarding
  const hiddenPaths = ["/", "/login", "/signup", "/welcome", "/forgot-password", "/onboarding", "/splash", "/verification"];
  if (hiddenPaths.includes(location.pathname)) {
    return null;
  }

  const likesCount = (likesData as any)?.count ?? (likesData?.likes?.length ?? 0);

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 bottom-nav"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isLikes = item.path === "/likes";
          const isEncounters = item.path === "/encounters";
          const isMessages = item.path === "/messages";

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center w-16 h-full group haptic"
            >
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -inset-2.5 rounded-2xl"
                    style={{ 
                      background: isEncounters
                        ? "hsla(338, 85%, 55%, 0.15)" 
                        : isLikes 
                        ? "hsla(338, 85%, 55%, 0.15)"
                        : "hsla(338, 85%, 55%, 0.15)" 
                    }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  className={`relative z-10 h-6 w-6 transition-colors duration-200 ${
                    isActive 
                      ? isEncounters 
                        ? "text-primary" 
                        : isLikes 
                        ? "text-primary fill-primary"
                        : "text-primary" 
                      : "text-muted-foreground group-hover:text-foreground"
                  }`}
                  fill={isActive && (isLikes || isEncounters) ? "currentColor" : "none"}
                />
                
                {/* Likes count badge */}
                {isLikes && likesCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-gold-foreground text-[10px] font-bold flex items-center justify-center">
                    {likesCount > 99 ? "99+" : likesCount}
                  </span>
                )}
                
                {/* Messages unread dot */}
                {isMessages && !isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
                )}
              </div>
              <span
                className={`mt-1 text-[10px] transition-colors duration-200 ${
                  isActive 
                    ? "text-primary font-medium" 
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}