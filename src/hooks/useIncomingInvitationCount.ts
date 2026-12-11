import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserContext";
import { fetchIncomingWorkspaceInvitations } from "../services/workspaces";

export const INCOMING_INVITATIONS_CHANGED_EVENT = "stone:workspace-invitations-changed";

/** Keeps the pending-invitation badge in sync in the dashboard and settings. */
export function useIncomingInvitationCount(): number {
  const { user } = useUser();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    if (!user?.id) {
      setCount(0);
      return;
    }

    const refresh = async () => {
      try {
        const invitations = await fetchIncomingWorkspaceInvitations();
        if (mounted) setCount(invitations.length);
      } catch (error) {
        console.error("[Stone] Could not load incoming invitation count:", error);
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    void refresh();
    window.addEventListener("focus", refreshWhenVisible);
    window.addEventListener(INCOMING_INVITATIONS_CHANGED_EVENT, refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    const interval = window.setInterval(refreshWhenVisible, 30000);

    return () => {
      mounted = false;
      window.removeEventListener("focus", refreshWhenVisible);
      window.removeEventListener(INCOMING_INVITATIONS_CHANGED_EVENT, refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.clearInterval(interval);
    };
  }, [user?.id]);

  return count;
}
