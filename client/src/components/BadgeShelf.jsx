import UserBadge from "./UserBadge.jsx";
import { useBadges } from "../utils/badges.js";
import "../styles/avatar.css";

// The 5 badges in a row. The ones the user owns are in colour, the others are grey.
export default function BadgeShelf({ level = 0 }) {
  const badges = useBadges();
  return (
    <ul className="badge-shelf">
      {badges.map((badge) => (
        <li key={badge.level} className={badge.level <= level ? "badge-owned" : "badge-locked"} title={badge.name}>
          <UserBadge level={badge.level} size={34} />
          <span>{badge.name}</span>
        </li>
      ))}
    </ul>
  );
}
