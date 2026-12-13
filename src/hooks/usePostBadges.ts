import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchPostBadges, markPostBadgesRead } from "../services/postCollaboration";
import {
  countPostBadges,
  seenPostBadges,
  type BadgeChannel,
  type PostBadge,
} from "../utils/postBadges";

const POLL_MS = 30_000;
const NONE: PostBadge[] = [];

function openedChannel(): string | null {
  const query = window.location.hash.split("?")[1] ?? window.location.search;
  return new URLSearchParams(query).get("channel");
}

/**
 * Pastilles « nouvelles publications » d'un espace partagé. Passer `null` comme
 * workspace (espace personnel) désactive tout. Ouvrir Publier les marque vues.
 */
export function usePostBadges(
  workspaceId: string | null,
  channels: BadgeChannel[],
  currentRoute: string
) {
  const [state, setState] = useState<{ workspaceId: string | null; badges: PostBadge[] }>({
    workspaceId: null,
    badges: NONE,
  });
  const badges = state.workspaceId === workspaceId ? state.badges : NONE;
  const [location, setLocation] = useState(() => window.location.hash);
  const marking = useRef(false);

  const refresh = useCallback(async () => {
    if (!workspaceId || document.hidden) return;
    try {
      const next = await fetchPostBadges(workspaceId);
      setState({ workspaceId, badges: next });
    } catch {
      /* silencieux : on réessaie au prochain passage */
    }
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    void refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [workspaceId, refresh]);

  // Changer de canal ne change pas la route : on suit aussi l'adresse.
  useEffect(() => {
    const onChange = () => setLocation(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    if (!workspaceId || currentRoute !== "schedule" || document.hidden) return;
    if (marking.current) return;
    const seen = seenPostBadges(badges, channels, openedChannel());
    if (seen.length === 0) return;
    marking.current = true;
    markPostBadgesRead(workspaceId, seen)
      .then(() =>
        setState((current) => ({
          ...current,
          badges: current.badges.filter((badge) => !seen.includes(badge)),
        }))
      )
      .catch(() => {})
      .finally(() => {
        marking.current = false;
      });
  }, [workspaceId, currentRoute, location, badges, channels]);

  return useMemo(() => countPostBadges(badges, channels), [badges, channels]);
}
