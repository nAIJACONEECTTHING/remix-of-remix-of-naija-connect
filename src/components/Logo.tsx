import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const sizeClasses = {
    sm: "h-9 w-9",
    md: "h-12 w-12",
    lg: "h-16 w-16",
  };

  const iconSizes = {
    sm: 16,
    md: 24,
    lg: 32,
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div 
        className={cn(
          "relative flex items-center justify-center rounded-2xl",
          "bg-gradient-to-br from-primary to-secondary",
          sizeClasses[size]
        )}
        style={{
          boxShadow: "0 0 32px hsla(270, 80%, 55%, 0.4)"
        }}
      >
        {/* Custom interlocking rings logo */}
        <svg 
          width={iconSizes[size]} 
          height={iconSizes[size]} 
          viewBox="0 0 24 24" 
          fill="none" 
          className="text-primary-foreground"
        >
          {/* Left ring */}
          <circle 
            cx="9" 
            cy="12" 
            r="5" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            fill="none"
          />
          {/* Right ring */}
          <circle 
            cx="15" 
            cy="12" 
            r="5" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            fill="none"
          />
        </svg>
      </div>
      {showText && (
        <span className={cn(
          "font-display font-bold text-foreground tracking-tight",
          textSizes[size]
        )}>
          Meet<span className="text-gradient-primary">&Fvck</span>
        </span>
      )}
    </div>
  );
}
