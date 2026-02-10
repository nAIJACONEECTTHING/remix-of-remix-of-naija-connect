import { motion } from "framer-motion";
import { Heart, Users, Eye, Star } from "lucide-react";
import type { ProfileStats } from "@/hooks/useRealTimeProfile";

interface ProfileStatsCardProps {
  stats: ProfileStats;
}

export function ProfileStatsCard({ stats }: ProfileStatsCardProps) {
  const statItems = [
    { 
      icon: Heart, 
      value: stats.likesReceived, 
      label: "Likes",
      color: "text-rose-500",
      bgColor: "bg-rose-50"
    },
    { 
      icon: Users, 
      value: stats.matchesCount, 
      label: "Matches",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    { 
      icon: Eye, 
      value: stats.profileViews, 
      label: "Views",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    { 
      icon: Star, 
      value: stats.superLikesReceived, 
      label: "Super Likes",
      color: "text-tertiary",
      bgColor: "bg-tertiary/10"
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-4 gap-2 p-4 rounded-2xl bg-card border border-border"
    >
      {statItems.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="flex flex-col items-center text-center"
        >
          <div className={`w-10 h-10 rounded-full ${item.bgColor} flex items-center justify-center mb-1`}>
            <item.icon className={`w-5 h-5 ${item.color}`} />
          </div>
          <span className="text-lg font-bold text-foreground">{item.value}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{item.label}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}
