import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Compass, MessageCircle, User, Radio } from "lucide-react";

const navItems = [
  { path: "/discover", icon: Flame, label: "Discover" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/live", icon: Radio, label: "Live" },
  { path: "/messages", icon: MessageCircle, label: "Messages", badge: 3 },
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
          const isLive = item.path === "/live";

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center w-14 h-full group haptic"
            >
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -inset-2 rounded-2xl"
                    style={{ 
                      background: isLive 
                        ? "hsla(0, 90%, 55%, 0.15)" 
                        : "hsla(12, 100%, 64%, 0.15)" 
                    }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 transition-colors duration-200 ${
                    isActive 
                      ? isLive ? "text-[hsl(0,90%,55%)]" : "text-primary" 
                      : "text-muted-foreground group-hover:text-foreground"
                  }`}
                />
                {item.badge && (
                  <span className="match-badge">{item.badge}</span>
                )}
                {isLive && isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[hsl(0,90%,55%)] animate-pulse" />
                )}
              </div>
              <span
                className={`mt-1 text-[10px] transition-colors duration-200 ${
                  isActive 
                    ? isLive ? "text-[hsl(0,90%,55%)] font-medium" : "text-primary font-medium" 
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
