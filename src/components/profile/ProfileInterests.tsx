import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Interest } from "@/hooks/useProfile";

interface ProfileInterestsProps {
  interests: (Interest | null)[];
}

export function ProfileInterests({ interests }: ProfileInterestsProps) {
  const validInterests = interests.filter((i): i is Interest => i !== null);

  if (validInterests.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-r from-primary/5 to-secondary/5 border border-dashed border-primary/30 text-center"
      >
        <Sparkles className="h-8 w-8 text-primary/50 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">
          Add interests to help find better matches
        </p>
      </motion.div>
    );
  }

  // Group by category
  const grouped = validInterests.reduce((acc, interest) => {
    if (!acc[interest.category]) {
      acc[interest.category] = [];
    }
    acc[interest.category].push(interest);
    return acc;
  }, {} as Record<string, Interest[]>);

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-foreground flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        Interests
      </h3>

      <div className="space-y-3">
        {Object.entries(grouped).map(([category, items], categoryIndex) => (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: categoryIndex * 0.1 }}
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1.5">
              {category}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((interest, index) => (
                <motion.div
                  key={interest.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: categoryIndex * 0.1 + index * 0.05 }}
                >
                  <Badge
                    variant="secondary"
                    className="rounded-full px-3 py-1 text-xs font-medium"
                  >
                    {interest.icon && <span className="mr-1">{interest.icon}</span>}
                    {interest.name}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
