import { useEffect, useState } from "react";
import "../styles/avatar.css";

// A round profile photo. Shows the first letter of the name when the user has no photo.
// user = { id, name, avatarVersion }. The version in the address makes a new photo replace the old one.
export default function Avatar({ user, size = 34, className = "" }) {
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
