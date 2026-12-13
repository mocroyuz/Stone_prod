import { useCallback, useState } from "react";
import { firstSeenState, type SeenState } from "../utils/teamSeen";

function load(key: string): SeenState {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Partial<SeenState>) : null;
    if (parsed && typeof parsed.since === "number" && Array.isArray(parsed.ids)) {
      return { since: parsed.since, ids: parsed.ids };
    }
  } catch {
    /* stockage illisible : on repart comme à la première visite */
  }
  const fresh = firstSeenState(Date.now());
  save(key, fresh);
  return fresh;
}

function save(key: string, state: SeenState) {
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    /* sans stockage, « vu » dure le temps de la session */
  }
}

/** `key` à null (espace personnel) : rien n'est suivi. */
export function useTeamSeen(key: string | null) {
  const [stored, setStored] = useState<{ key: string; state: SeenState } | null>(null);
  if (key && stored?.key !== key) setStored({ key, state: load(key) });
  const state = key && stored?.key === key ? stored.state : null;

  const update = useCallback(
    (change: (current: SeenState) => SeenState) =>
      setStored((current) => {
        if (!current) return current;
        const next = change(current.state);
        if (next === current.state) return current;
        save(current.key, next);
        return { key: current.key, state: next };
      }),
    []
  );

  return [state, update] as const;
}
