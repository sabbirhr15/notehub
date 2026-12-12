import { useBadges } from "../utils/badges.js";
import "../styles/avatar.css";

// Built-in icons, used until an admin uploads a picture for the level.
const DEFAULTS = {
  1: { color: "#16a34a", glyph: <path d="M12 19v-7M12 13c0-3.2-2.2-5.2-5.5-5.2 0 3.2 2.2 5.2 5.5 5.2zM12 15c0-3.2 2.2-5.2 5.5-5.2 0 3.2-2.2 5.2-5.5 5.2z" fill="#fff" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /> },
  2: { color: "#0284c7", glyph: <path d="M12 17V7M8 11l4-4 4 4M7 19h10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> },
  3: { color: "#7c3aed", glyph: <path d="M4.5 7c3-1.2 5.500-1 7.500 1v10c-2-2-4.500-2.200-7.500-1zM19.500 7c-3-1.200-5.500-1-7.500 1v10c2-2 4.500-2.200 7.500-1z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /> },
  4: { color: "#d97706", glyph: <path d="M12 5l2.200 4.500 5 .7-3.600 3.500.9 5-4.500-2.400-4.500 2.400.9-5L4.800 10.200l5-.7z" fill="#fff" /> },
  5: { color: "#db2777", glyph: <path d="M5 17.500L4 8l5 4 3-6 3 6 5-4-1 9.500z" fill="#fff" /> },
};

// A small round badge icon. level = 1 to 5 (0 or empty shows nothing).
// withName also writes the badge name next to the icon.
export default function UserBadge({ level, size = 18, withName = false, className = "" }) {
  const badges = useBadges();
  const info = badges.find((b) => b.level === Number(level));
  if (!info) return null;

  const base = import.meta.env.VITE_API_URL || "";
  const icon = info.iconVersion ? (
    <img
      className={`user-badge-icon ${className}`}
      style={{ width: size, height: size }}
      src={`${base}/api/rewards/badges/${info.level}/icon?v=${info.iconVersion}`}
      alt={info.name}
      title={info.name}
    />
  ) : (
    <svg
      className={`user-badge-icon ${className}`}
      style={{ width: size, height: size }}
      viewBox="0 0 24 24"
      role="img"
      aria-label={info.name}
    >
      <title>{info.name}</title>
      <circle cx="12" cy="12" r="12" fill={DEFAULTS[info.level].color} />
      {DEFAULTS[info.level].glyph}
    </svg>
  );
  if (!withName) return icon;
  return (
    <span className="user-badge-named" title={info.name}>
      {icon}
      <span>{info.name}</span>
    </span>
  );
}
