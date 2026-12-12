import { useEffect, useState } from "react";
import api from "../api/axios.js";

// The 5 profile badges, bought in order. The names and which levels have an admin picture come from the server once,
// then every page reuses the same list.
export const BADGE_NAMES = ["Rookie", "Contributor", "Scholar", "Mentor", "Maestro"];

let cache = null; // [{ level, name, iconVersion }]
let loading = null;
const listeners = new Set();

function publish(list) {
  cache = list;
  listeners.forEach((fn) => fn(list));
}

function load() {
  if (!loading) {
    loading = api
      .get("/api/rewards/badges")
      .then((res) => publish(res.data.badges))
      .catch(() => {})
      .finally(() => {
        loading = null;
      });
  }
  return loading;
}

// Ask the server again (used after an admin changes a badge picture).
export function refreshBadges() {
  return load();
}

export function useBadges() {
  const [list, setList] = useState(cache);
  useEffect(() => {
    listeners.add(setList);
    if (!cache) load();
    return () => listeners.delete(setList);
  }, []);
  return list || BADGE_NAMES.map((name, index) => ({ level: index + 1, name, iconVersion: 0 }));
}
