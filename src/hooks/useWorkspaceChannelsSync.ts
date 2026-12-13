import { useEffect } from "react";
import { PROFILE_REFRESH_INTERVAL_MS } from "../services/channelsCache";
import { syncWorkspaceChannels } from "../services/channelsSync";

// Au retour sur l'onglet, un coéquipier a pu connecter un compte entre-temps.
const RESUME_MIN_MS = 60_000;

export function useWorkspaceChannelsSync(userId: string | null, workspaceId: string | null) {
  useEffect(() => {
    if (!userId || !workspaceId) return;
    let lastSyncAt = 0;

    const sync = (minimumAge: number) => {
      if (document.hidden || Date.now() - lastSyncAt < minimumAge) return;
      lastSyncAt = Date.now();
      void syncWorkspaceChannels(userId, workspaceId);
    };
    const onResume = () => sync(RESUME_MIN_MS);

    sync(0);
    const timer = window.setInterval(() => sync(0), PROFILE_REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", onResume);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onResume);
    };
  }, [userId, workspaceId]);
}
