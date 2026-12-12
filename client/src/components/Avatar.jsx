import { useEffect, useState } from "react";
import UserBadge from "./UserBadge.jsx";
import "../styles/avatar.css";

// A round profile photo. Shows the first letter of the name when the user has no photo.
// user = { id, name, avatarVersion, badgeLevel }. The version in the address makes a new photo replace the old one.
// A user with a badge gets a small badge icon on the corner of the photo.
export default function Avatar({ user, size = 34, className = "" }) {
  const level = user && user.badgeLevel;
  const picture = <AvatarPicture user={user} size={size} className={className} />;
  if (!level) return picture;
  return (
    <span className="avatar-wrap">
      {picture}
      <UserBadge level={level} size={Math.max(14, Math.round(size * 0.42))} className="avatar-badge" />
    </span>
  );
}

function AvatarPicture({ user, size, className }) {
  const [failed, setFailed] = useState(false);
  const version = user && user.avatarVersion;
  useEffect(() => setFailed(false), [version]);

  const style = { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.42)) };
  if (version && user.id && !failed) {
    const base = import.meta.env.VITE_API_URL || "";
    return (
      <img
        className={`avatar avatar-img ${className}`}
        style={style}
        src={`${base}/api/users/${user.id}/avatar?v=${version}`}
        alt=""
        onError={() => setFailed(true)}
      />
    );
  }
  const initial = ((user && user.name) || "?").charAt(0).toUpperCase();
  return (
    <span className={`avatar ${className}`} style={style} aria-hidden="true">
      {initial}
    </span>
  );
}
