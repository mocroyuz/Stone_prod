import { useCallback, useEffect, useRef, useState } from "react";
import { syncTeamSeen } from "../services/postCollaboration";
import { firstSeenState, mergeSeen, type SeenState } from "../utils/teamSeen";

function load(key: string): SeenState {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Partial<SeenState>) : null;
    if (parsed && typeof parsed.since === "number" && Array.isArray(parsed.ids)) {
      return { since: parsed.since, ids: parsed.ids, isDefault: parsed.isDefault === true };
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

/**
 * Gardé sur l'appareil pour un affichage immédiat, et synchronisé avec le compte
 * à l'ouverture, à chaque changement et au retour sur l'onglet.
 * `key` à null (espace personnel) : rien n'est suivi.
 */
export function useTeamSeen(key: string | null, workspaceId: string | null) {
  const [stored, setStored] = useState<{ key: string; state: SeenState } | null>(null);
  if (key && stored?.key !== key) setStored({ key, state: load(key) });
  const state = key && stored?.key === key ? stored.state : null;

  const [returns, setReturns] = useState(0);
  useEffect(() => {
    const onReturn = () => {
      if (!document.hidden) setReturns((count) => count + 1);
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, []);

  // Dernier état déjà échangé avec le serveur, pour ne pas le renvoyer en boucle.
  const synced = useRef("");
  useEffect(() => {
    if (!key || !workspaceId || stored?.key !== key) return;
    const sent = stored.state;
    const signature = (value: SeenState) => `${key}|${returns}|${JSON.stringify(value)}`;
    if (synced.current === signature(sent)) return;
    synced.current = signature(sent);
    syncTeamSeen(workspaceId, sent)
      .then((remote) => {
        if (!remote) return;
        setStored((current) => {
          if (current?.key !== key) return current;
          // Rien n'a bougé entre-temps : la réponse fait foi. Sinon on réunit,
          // et l'effet renverra le résultat.
          const unchanged = current.state === sent;
          const next = unchanged ? remote : mergeSeen(current.state, remote);
          if (unchanged) synced.current = signature(next);
          save(key, next);
          return { key, state: next };
        });
      })
      .catch(() => {
        // Hors ligne : on réessaiera au prochain changement ou retour sur l'onglet.
        synced.current = "";
      });
  }, [key, workspaceId, stored, returns]);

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
