import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin, Ruler, Heart, CalendarDays } from "lucide-react";
import type { Profile } from "@/hooks/useProfile";

interface ProfileInfoCardProps {
  profile: Profile;
  age: number;
}

export function ProfileInfoCard({ profile, age }: ProfileInfoCardProps) {
  const infoItems = [
    { 
      icon: CalendarDays, 
      label: "Age", 
      value: `${age} years old`,
      show: true
    },
    { 
      icon: MapPin, 
      label: "Location", 
      value: profile.location_city,
      show: !!profile.location_city
    },
    { 
      icon: Briefcase, 
      label: "Work", 
      value: profile.occupation,
      show: !!profile.occupation
    },
    { 
      icon: GraduationCap, 
      label: "Education", 
      value: profile.education,
      show: !!profile.education
    },
    { 
      icon: Ruler, 
      label: "Height", 
      value: profile.height_cm ? `${profile.height_cm} cm` : null,
      show: !!profile.height_cm
    },
    { 
      icon: Heart, 
      label: "Looking for", 
      value: profile.looking_for?.join(", "),
      show: profile.looking_for && profile.looking_for.length > 0
    },
  ].filter(item => item.show);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <h3 className="font-semibold text-foreground">About Me</h3>

      {profile.bio && (
        <p className="text-sm text-muted-foreground leading-relaxed">
          {profile.bio}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {infoItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/50"
          >
            <item.icon className="h-4 w-4 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{item.label}</p>
              <p className="text-xs font-medium text-foreground truncate">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
