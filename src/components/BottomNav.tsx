import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Zap, Heart, MessageCircle, User } from "lucide-react";

const navItems = [
  { path: "/discover", icon: Flame, label: "Discover" },
  { path: "/encounters", icon: Zap, label: "Encounters" },
  { path: "/likes", icon: Heart, label: "Likes" },
  { path: "/messages", icon: MessageCircle, label: "Chats" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on auth pages and onboarding
  const hiddenPaths = ["/", "/login", "/signup", "/welcome", "/forgot-password", "/onboarding", "/splash", "/verification"];
  if (hiddenPaths.includes(location.pathname)) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bottom-nav pb-safe">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isLikes = item.path === "/likes";
          const isEncounters = item.path === "/encounters";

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
                        ? "hsla(45, 100%, 55%, 0.15)" 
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
                        ? "text-[hsl(45,100%,45%)]" 
                        : isLikes 
                        ? "text-primary fill-primary"
                        : "text-primary" 
                      : "text-muted-foreground group-hover:text-foreground"
                  }`}
                  fill={isActive && isLikes ? "currentColor" : "none"}
                />
              </div>
              <span
                className={`mt-1 text-[10px] transition-colors duration-200 ${
                  isActive 
                    ? isEncounters 
                      ? "text-[hsl(45,100%,45%)] font-medium" 
                      : "text-primary font-medium" 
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
