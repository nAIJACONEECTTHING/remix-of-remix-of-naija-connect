import { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const defaultProps = (size = 24): Partial<IconProps> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const FlameIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M12 2c0 4-4 6-4 10a4 4 0 0 0 8 0c0-4-4-6-4-10Z" fill="currentColor" fillOpacity={0.15} stroke="currentColor" />
    <path d="M12 18c-1.1 0-2-.9-2-2 0-2 2-3 2-5 0 2 2 3 2 5 0 1.1-.9 2-2 2Z" fill="currentColor" fillOpacity={0.3} stroke="none" />
  </svg>
);

export const HeartIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" fill="currentColor" fillOpacity={0.15} />
  </svg>
);

export const CoinIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.1} />
    <circle cx="12" cy="12" r="9" />
    <path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5s-2.5.7-2.5 2c0 2.5 5 1.5 5 4 0 1.3-1.5 2-2.5 2s-2-.5-2.5-1.5" />
    <path d="M12 6.5v1.5M12 16v1.5" />
  </svg>
);

export const CrownIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M2 17l3-10 4 4 3-6 3 6 4-4 3 10H2Z" fill="currentColor" fillOpacity={0.15} />
    <path d="M2 20h20" />
  </svg>
);

export const ShieldIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M12 2l8 4v6c0 5.5-3.8 8.2-8 10-4.2-1.8-8-4.5-8-10V6l8-4Z" fill="currentColor" fillOpacity={0.1} />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const LiveDot = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={0}>
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity={0.3}>
      <animate attributeName="r" values="7;10;7" dur="1.5s" repeatCount="indefinite" />
      <animate attributeName="fill-opacity" values="0.3;0.05;0.3" dur="1.5s" repeatCount="indefinite" />
    </circle>
  </svg>
);

export const GiftBoxIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <rect x="3" y="8" width="18" height="13" rx="2" fill="currentColor" fillOpacity={0.1} />
    <path d="M12 8v13" />
    <path d="M3 12h18" />
    <path d="M12 8c-2-2-4-3-4-1s2 1 4 1c2 0 4 1 4-1s-2-1-4 1Z" fill="currentColor" fillOpacity={0.2} />
  </svg>
);

export const StarIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="currentColor" fillOpacity={0.15} />
  </svg>
);

export const DiamondIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <polygon points="12,2 22,9 12,22 2,9" fill="currentColor" fillOpacity={0.1} />
    <line x1="2" y1="9" x2="22" y2="9" />
    <line x1="7" y1="2" x2="5" y2="9" />
    <line x1="17" y1="2" x2="19" y2="9" />
    <line x1="12" y1="22" x2="8" y2="9" />
    <line x1="12" y1="22" x2="16" y2="9" />
  </svg>
);

export const RocketIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" fill="currentColor" fillOpacity={0.1} />
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" fill="currentColor" fillOpacity={0.1} />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 0 3 0Z" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-3 0-3Z" />
  </svg>
);

export const EyeIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity={0.2} />
  </svg>
);

export const CameraIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" fill="currentColor" fillOpacity={0.08} />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export const MicIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <rect x="9" y="1" width="6" height="12" rx="3" fill="currentColor" fillOpacity={0.1} />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

export const BroadcastIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity={0.3} />
    <path d="M16.24 7.76a6 6 0 0 1 0 8.49" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    <path d="M7.76 16.24a6 6 0 0 1 0-8.49" />
    <path d="M4.93 19.07a10 10 0 0 1 0-14.14" />
  </svg>
);

export const TrophyIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 22V18c-4-1-6-4-6-9V2h16v7c0 5-2 8-6 9v4" fill="currentColor" fillOpacity={0.1} />
  </svg>
);

export const ClockIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity={0.05} />
    <polyline points="12,6 12,12 16,14" />
  </svg>
);

export const ShareIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <circle cx="18" cy="5" r="3" fill="currentColor" fillOpacity={0.1} />
    <circle cx="6" cy="12" r="3" fill="currentColor" fillOpacity={0.1} />
    <circle cx="18" cy="19" r="3" fill="currentColor" fillOpacity={0.1} />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

export const EndCallIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
    <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth={2} />
  </svg>
);

export const CompassIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity={0.05} />
    <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" fill="currentColor" fillOpacity={0.2} />
  </svg>
);

export const UserIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" fill="currentColor" fillOpacity={0.1} />
  </svg>
);

export const MessageIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="currentColor" fillOpacity={0.08} />
  </svg>
);

export const MusicNoteIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" fill="currentColor" fillOpacity={0.15} />
    <circle cx="18" cy="16" r="3" fill="currentColor" fillOpacity={0.15} />
  </svg>
);

export const GamepadIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <rect x="2" y="6" width="20" height="12" rx="6" fill="currentColor" fillOpacity={0.08} />
    <line x1="6" y1="12" x2="10" y2="12" />
    <line x1="8" y1="10" x2="8" y2="14" />
    <circle cx="15" cy="11" r="0.5" fill="currentColor" />
    <circle cx="17" cy="13" r="0.5" fill="currentColor" />
  </svg>
);

export const ChatBubbleIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" fill="currentColor" fillOpacity={0.08} />
  </svg>
);

// Gift SVG icons (replace emojis)
export const RoseGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M12 21c0-3-2-5-2-8s2-5 2-8c0 3 2 5 2 8s-2 5-2 8Z" fill="hsl(340, 90%, 60%)" fillOpacity={0.3} stroke="hsl(340, 90%, 60%)" />
    <path d="M8 13c-1-2 0-4 2-5" stroke="hsl(140, 60%, 40%)" />
    <path d="M12 5c-2-2-4-1-4 0s2 2 4 0Z" fill="hsl(340, 90%, 60%)" fillOpacity={0.5} stroke="hsl(340, 90%, 60%)" />
    <path d="M12 5c2-2 4-1 4 0s-2 2-4 0Z" fill="hsl(340, 90%, 60%)" fillOpacity={0.5} stroke="hsl(340, 90%, 60%)" />
  </svg>
);

export const HeartGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" fill="hsl(340, 90%, 60%)" fillOpacity={0.4} stroke="hsl(340, 90%, 60%)" />
  </svg>
);

export const DiamondGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <polygon points="12,2 22,9 12,22 2,9" fill="hsl(185, 90%, 55%)" fillOpacity={0.25} stroke="hsl(185, 90%, 55%)" />
    <line x1="2" y1="9" x2="22" y2="9" stroke="hsl(185, 90%, 55%)" />
    <line x1="12" y1="22" x2="8" y2="9" stroke="hsl(185, 90%, 55%)" strokeOpacity={0.5} />
    <line x1="12" y1="22" x2="16" y2="9" stroke="hsl(185, 90%, 55%)" strokeOpacity={0.5} />
  </svg>
);

export const CrownGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M2 17l3-10 4 4 3-6 3 6 4-4 3 10H2Z" fill="hsl(45, 95%, 55%)" fillOpacity={0.3} stroke="hsl(45, 95%, 55%)" />
    <path d="M2 20h20" stroke="hsl(45, 95%, 55%)" />
  </svg>
);

export const RocketGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" fill="hsl(270, 80%, 55%)" fillOpacity={0.2} stroke="hsl(270, 80%, 55%)" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 0 3 0Z" stroke="hsl(270, 80%, 55%)" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-3 0-3Z" stroke="hsl(270, 80%, 55%)" />
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" fill="hsl(15, 90%, 55%)" fillOpacity={0.3} stroke="hsl(15, 90%, 55%)" />
  </svg>
);

export const KissGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M4 11c0-3 2-6 5-7 1-.3 2-.3 3 0 3 1 5 4 5 7 0 2-1 4-3 5l-3 3-3-3c-2-1-4-3-4-5Z" fill="hsl(340, 90%, 60%)" fillOpacity={0.3} stroke="hsl(340, 90%, 60%)" />
  </svg>
);

export const RingGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <circle cx="12" cy="14" r="6" stroke="hsl(45, 95%, 55%)" fill="none" />
    <path d="M12 8V4l-2 2h4l-2-2Z" fill="hsl(185, 90%, 55%)" fillOpacity={0.4} stroke="hsl(185, 90%, 55%)" />
  </svg>
);

export const ChampagneGiftIcon = ({ size = 24, ...props }: IconProps) => (
  <svg {...defaultProps(size)} {...props} strokeWidth={1.5}>
    <path d="M8 2h8l-2 10H10L8 2Z" fill="hsl(45, 95%, 55%)" fillOpacity={0.15} stroke="hsl(45, 95%, 55%)" />
    <line x1="12" y1="12" x2="12" y2="18" stroke="hsl(45, 95%, 55%)" />
    <line x1="8" y1="18" x2="16" y2="18" stroke="hsl(45, 95%, 55%)" />
    <path d="M14 2c1-1 2-1 3 0" stroke="hsl(45, 95%, 55%)" strokeOpacity={0.5} />
    <path d="M16 1c0-0.5 1-0.5 1 0" stroke="hsl(45, 95%, 55%)" strokeOpacity={0.3} />
  </svg>
);
