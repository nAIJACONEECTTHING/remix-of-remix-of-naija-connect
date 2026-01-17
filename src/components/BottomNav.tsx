import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Compass, MessageCircle, User } from "lucide-react";
import { useLikes } from "@/hooks/useDiscovery";

const navItems = [
  { path: "/encounters", icon: Flame, label: "Discover" },
  { path: "/explore", icon: Compass, label: "Explore" },
  { path: "/messages", icon: MessageCircle, label: "Messages" },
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
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isDiscover = item.path === "/encounters";
          const isMessages = item.path === "/messages";

          return (
            <motion.button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center flex-1 h-full"
              whileTap={{ scale: 0.9 }}
            >
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -inset-3 rounded-2xl"
                    style={{ 
                      background: "hsla(12, 100%, 60%, 0.12)" 
                    }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                  />
                )}
                
                {isDiscover && isActive ? (
                  <div 
                    className="relative z-10 p-2 rounded-xl"
                    style={{ background: "linear-gradient(135deg, hsl(12 100% 60%) 0%, hsl(340 90% 55%) 100%)" }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                ) : (
                  <Icon
                    className={`relative z-10 h-6 w-6 transition-colors duration-200 ${
                      isActive 
                        ? "text-primary" 
                        : "text-muted-foreground"
                    }`}
                    fill={isActive ? "currentColor" : "none"}
                  />
                )}
                
                {/* Messages unread badge */}
                {isMessages && likesCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {likesCount > 99 ? "99+" : likesCount}
                  </span>
                )}
              </div>
              
              <span
                className={`mt-1 text-[10px] font-medium transition-colors duration-200 ${
                  isActive 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
