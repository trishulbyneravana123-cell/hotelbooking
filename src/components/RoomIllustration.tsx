import { IllustrationTheme } from "@/lib/types";

interface RoomIllustrationProps {
  theme: IllustrationTheme;
  className?: string;
}

const PALETTES: Record<
  IllustrationTheme,
  {
    skyTop: string;
    skyBottom: string;
    accent: string;
    wall: string;
    bed: string;
    badge: string;
  }
> = {
  courtyard: {
    skyTop: "#1E3A2F",
    skyBottom: "#5E8B7E",
    accent: "#E3B261",
    wall: "#F4EDE2",
    bed: "#2C3E35",
    badge: "Botanical Atrium",
  },
  skyline: {
    skyTop: "#182238",
    skyBottom: "#4A608A",
    accent: "#F2C178",
    wall: "#EDE9E3",
    bed: "#1F2937",
    badge: "11th Floor Skyline",
  },
  ocean: {
    skyTop: "#0E4D64",
    skyBottom: "#56B4C8",
    accent: "#F9D689",
    wall: "#FBF7F0",
    bed: "#175469",
    badge: "Arabian Seafront",
  },
  villa: {
    skyTop: "#17494D",
    skyBottom: "#439A97",
    accent: "#F6C270",
    wall: "#F8F3EA",
    bed: "#234E52",
    badge: "Private Plunge Pool",
  },
  marine: {
    skyTop: "#24305E",
    skyBottom: "#677DB7",
    accent: "#E7B166",
    wall: "#F3EFE8",
    bed: "#28355E",
    badge: "Art Deco Promenade",
  },
  penthouse: {
    skyTop: "#131722",
    skyBottom: "#3B4259",
    accent: "#E4B568",
    wall: "#EAE4DA",
    bed: "#1C2130",
    badge: "270° Harbour View",
  },
  haveli: {
    skyTop: "#6E2E35",
    skyBottom: "#C97A57",
    accent: "#F4C572",
    wall: "#F7EAE0",
    bed: "#5E2A2F",
    badge: "Sandstone Jharokha",
  },
  pavilion: {
    skyTop: "#42275A",
    skyBottom: "#9A5D7A",
    accent: "#F6C87A",
    wall: "#F9F1E7",
    bed: "#4A2C59",
    badge: "Aravalli Terrace",
  },
};

export function RoomIllustration({ theme, className = "" }: RoomIllustrationProps) {
  const p = PALETTES[theme];

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      <svg
        viewBox="0 0 640 400"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-${theme}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="100%" stopColor={p.skyBottom} />
          </linearGradient>
          <linearGradient id={`glow-${theme}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={p.accent} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Backdrop sky/view outside window */}
        <rect width="640" height="400" fill={`url(#sky-${theme})`} />

        {/* Sun / Moon orb */}
        <circle cx="320" cy="145" r="56" fill={p.accent} opacity="0.88" />
        <circle cx="320" cy="145" r="88" fill={`url(#glow-${theme})`} />

        {/* Exterior landscape based on theme */}
        {(theme === "ocean" || theme === "marine" || theme === "penthouse") && (
          <>
            <path
              d="M0 230 Q160 218 320 230 T640 226 L640 310 L0 310 Z"
              fill={p.skyTop}
              opacity="0.55"
            />
            <path
              d="M80 245 Q200 240 320 245"
              stroke={p.accent}
              strokeWidth="2"
              opacity="0.6"
              fill="none"
            />
            <path
              d="M220 262 Q320 258 430 262"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              opacity="0.35"
              fill="none"
            />
          </>
        )}

        {theme === "skyline" && (
          <g fill={p.skyTop} opacity="0.65">
            <rect x="90" y="160" width="46" height="120" />
            <rect x="148" y="130" width="52" height="150" />
            <rect x="212" y="175" width="38" height="105" />
            <rect x="385" y="140" width="55" height="140" />
            <rect x="452" y="168" width="48" height="112" />
          </g>
        )}

        {(theme === "courtyard" || theme === "villa") && (
          <g fill={p.skyTop} opacity="0.45">
            <ellipse cx="145" cy="225" rx="60" ry="38" />
            <ellipse cx="495" cy="220" rx="68" ry="42" />
            <rect x="145" y="255" width="350" height="35" rx="6" fill="#5BC0BE" opacity="0.55" />
          </g>
        )}

        {(theme === "haveli" || theme === "pavilion") && (
          <g fill={p.skyTop} opacity="0.45">
            <path d="M0 245 L120 190 L240 235 L390 185 L520 230 L640 195 L640 300 L0 300 Z" />
          </g>
        )}

        {/* Architectural interior frame with grand arch */}
        <path
          d="M0 0 H640 V400 H0 Z M140 275 V165 C140 65 215 35 320 35 C425 35 500 65 500 165 V275 Z"
          fill={p.wall}
          fillRule="evenodd"
        />

        {/* Arch trim */}
        <path
          d="M140 275 V165 C140 65 215 35 320 35 C425 35 500 65 500 165 V275"
          fill="none"
          stroke={p.accent}
          strokeWidth="4"
          opacity="0.7"
        />

        {/* Floor */}
        <rect x="0" y="275" width="640" height="125" fill="#E6DDD0" />
        <line x1="0" y1="275" x2="640" y2="275" stroke="#CFC4B2" strokeWidth="2" />

        {/* Hanging pendant lamps */}
        <line x1="100" y1="0" x2="100" y2="120" stroke={p.bed} strokeWidth="2" />
        <path d="M84 120 Q100 105 116 120 Z" fill={p.accent} />
        <line x1="540" y1="0" x2="540" y2="120" stroke={p.bed} strokeWidth="2" />
        <path d="M524 120 Q540 105 556 120 Z" fill={p.accent} />

        {/* Luxury King Bed Silhouette */}
        <rect x="195" y="245" width="250" height="78" rx="12" fill={p.bed} />
        <rect x="185" y="292" width="270" height="58" rx="8" fill="#FFFFFF" />
        <rect x="185" y="318" width="270" height="32" rx="6" fill={p.bed} opacity="0.88" />
        {/* Pillows */}
        <rect x="210" y="270" width="95" height="32" rx="10" fill="#F9F6F1" stroke="#DDD3C5" strokeWidth="2" />
        <rect x="335" y="270" width="95" height="32" rx="10" fill="#F9F6F1" stroke="#DDD3C5" strokeWidth="2" />
        {/* Gold throw blanket */}
        <rect x="215" y="312" width="210" height="22" rx="4" fill={p.accent} opacity="0.85" />

        {/* Side tables */}
        <rect x="120" y="302" width="48" height="44" rx="4" fill={p.bed} opacity="0.8" />
        <rect x="472" y="302" width="48" height="44" rx="4" fill={p.bed} opacity="0.8" />
      </svg>
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm">
        {p.badge}
      </div>
    </div>
  );
}
