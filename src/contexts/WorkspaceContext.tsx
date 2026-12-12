import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { useUser, USER_PROFILE_UPDATED_EVENT } from "./UserContext";
import { navigate } from "../hooks/useHashRoute";
import { INCOMING_INVITATIONS_CHANGED_EVENT } from "../hooks/useIncomingInvitationCount";
import {
  isWorkspaceHomeRoot,
  readWorkspaceSlugFromPath,
  slugifyWorkspaceName,
  workspaceHomePath,
} from "../utils/workspaceRouting";
import {
  acceptWorkspaceInvitation,
  createSharedWorkspace,
  createWorkspaceInvitations,
  fetchWorkspaces,
  renameWorkspace,
  uploadWorkspaceAvatar,
  type Workspace,
  type WorkspaceRole,
  type WorkspaceMember,
  updateWorkspaceMemberRole,
  updateWorkspaceInvitationRole,
  sendWorkspacePresence,
  leaveSharedWorkspace,
  deleteSharedWorkspace,
  updateWorkspaceApprovalSetting,
  removeWorkspaceMember,
  revokeWorkspaceInvitation,
  transferWorkspaceOwnership,
  type WorkspaceInviteResult,
} from "../services/workspaces";

type WorkspaceContextValue = {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  loading: boolean;
  inviteLink: string | null;
  onlineMemberIds: string[];
  refreshWorkspaces: () => Promise<Workspace[]>;
  switchWorkspace: (workspaceId: string) => void;
  leaveWorkspace: (workspaceId: string) => Promise<void>;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  createShared: (name?: string) => Promise<Workspace>;
  updateRequirePostApproval: (enabled: boolean) => Promise<void>;
  renameActiveWorkspace: (name: string) => Promise<void>;
  updateWorkspaceAvatar: (file: File) => Promise<void>;
  inviteMembers: (emails: string[], role: Exclude<WorkspaceRole, "Owner">, access: "anyone" | "invited") => Promise<WorkspaceInviteResult>;
  updateMemberRole: (member: WorkspaceMember, role: Exclude<WorkspaceRole, "Owner">) => Promise<void>;
  removeWorkspaceMember: (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id">) => Promise<void>;
  transferOwnership: (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id">) => Promise<void>;
  acceptInvitation: (token: string) => Promise<void>;
};

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);
const ACTIVE_WORKSPACE_KEY = "stone:active-workspace";
const WORKSPACE_CHANGED_EVENT = "stone:workspace-changed";

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [onlineMemberIds, setOnlineMemberIds] = useState<string[]>([]);
  const lastRouteRefreshRef = useRef<string | null>(null);

  const refreshWorkspaces = useCallback(async () => {
    if (!user?.id) {
      setWorkspaces([]);
      setActiveWorkspaceId(null);
      return [];
    }
    setLoading(true);
    try {
      const next = await fetchWorkspaces();
      setWorkspaces(next);
      setActiveWorkspaceId((current) => {
        const stored = (() => {
          try { return window.localStorage.getItem(ACTIVE_WORKSPACE_KEY); }
          catch { return null; }
        })();

        // A named home URL is authoritative: /home/brand-studio opens that
        // workspace even when localStorage still points to another one.
        const routeSlug = readWorkspaceSlugFromPath();
        const fromRoute = routeSlug
          ? next.find((item) => slugifyWorkspaceName(item.name) === routeSlug)
          : undefined;

        // Otherwise preserve the persisted/current selection before falling
        // back to the personal workspace.
        const selected = fromRoute
          || next.find((item) => item.id === stored)
          || next.find((item) => item.id === current);
        const personal = next.find((item) => item.kind === "personal");
        const resolvedId = selected?.id || personal?.id || next[0]?.id || null;

        if (resolvedId) {
          try { window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, resolvedId); }
          catch { /* storage unavailable */ }
        } else {
          try { window.localStorage.removeItem(ACTIVE_WORKSPACE_KEY); }
          catch { /* storage unavailable */ }
        }
        return resolvedId;
      });
      return next;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const activateWorkspace = useCallback((workspace: Workspace, replace = false) => {
    try { window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, workspace.id); }
    catch { /* storage unavailable */ }
    setInviteLink(null);
    setActiveWorkspaceId(workspace.id);
    navigate(workspaceHomePath(workspace), { replace });
  }, []);

  const removeWorkspaceMemberFromTeam = useCallback(async (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id">) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    if (member.role === "Owner" || member.id === user?.id) throw new Error("The workspace owner or current member cannot be removed here.");
    if (member.pending && member.invitation_id) {
      await revokeWorkspaceInvitation(activeWorkspaceId, member.invitation_id);
    } else {
      await removeWorkspaceMember(activeWorkspaceId, member.id);
    }
    await refreshWorkspaces();
  }, [activeWorkspaceId, refreshWorkspaces, user?.id]);

  const transferOwnership = useCallback(async (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id">) => {
    if (!activeWorkspaceId || member.pending || member.role === "Owner" || member.id === user?.id) {
      throw new Error("Choose an existing workspace member.");
    }
    const current = workspaces.find((workspace) => workspace.id === activeWorkspaceId);
    if (!current || current.role !== "Owner" || current.owner_id !== user?.id) {
      throw new Error("Only the current workspace owner can transfer ownership.");
    }
    await transferWorkspaceOwnership(activeWorkspaceId, member.id);
    await refreshWorkspaces();
  }, [activeWorkspaceId, workspaces, user?.id, refreshWorkspaces]);

  const updateMemberRole = useCallback(async (
    member: WorkspaceMember,
    role: Exclude<WorkspaceRole, "Owner">
  ) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    if (member.pending && member.invitation_id) {
      await updateWorkspaceInvitationRole(activeWorkspaceId, member.invitation_id, role);
    } else {
      await updateWorkspaceMemberRole(activeWorkspaceId, member.id, role);
    }
    await refreshWorkspaces();
  }, [activeWorkspaceId, refreshWorkspaces]);

  const acceptInvitation = useCallback(async (token: string) => {
    const workspaceId = await acceptWorkspaceInvitation(token);
    window.dispatchEvent(new Event(INCOMING_INVITATIONS_CHANGED_EVENT));
    const next = await refreshWorkspaces();
    const joinedWorkspace = next.find((workspace) => workspace.id === workspaceId);
    if (joinedWorkspace) activateWorkspace(joinedWorkspace, true);
  }, [refreshWorkspaces, activateWorkspace]);

  useEffect(() => {
    void refreshWorkspaces().catch((error) => {
      console.error("[Stone] Could not load workspaces:", error);
    });
  }, [refreshWorkspaces]);

  // Reload member names and avatars immediately after a profile edit.
  useEffect(() => {
    if (!user?.id) return;
    const handleProfileUpdated = () => {
      void refreshWorkspaces().catch((error) => {
        console.error("[Stone] Could not refresh workspace profiles:", error);
      });
    };
    window.addEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    return () => window.removeEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
  }, [user?.id, refreshWorkspaces]);

  // Keep a workspace-specific Home URL in sync with browser navigation.
  // This also makes a direct /home/<workspace-name> link select the right data
  // scope, and restores the named URL when the user returns to Home.
  useEffect(() => {
    const syncWorkspaceHomeRoute = () => {
      const routeSlug = readWorkspaceSlugFromPath();

      if (routeSlug) {
        const routeWorkspace = workspaces.find(
          (workspace) => slugifyWorkspaceName(workspace.name) === routeSlug
        );
        if (routeWorkspace) {
          lastRouteRefreshRef.current = null;
          try {
            window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, routeWorkspace.id);
          } catch { /* storage unavailable */ }
          if (routeWorkspace.id !== activeWorkspaceId) {
            setInviteLink(null);
            setActiveWorkspaceId(routeWorkspace.id);
          }
        } else if (lastRouteRefreshRef.current !== routeSlug) {
          lastRouteRefreshRef.current = routeSlug;
          void refreshWorkspaces().catch((error) => {
            console.error("[Stone] Could not resolve workspace from Home URL:", error);
          });
        }
        return;
      }

      if (isWorkspaceHomeRoot()) {
        lastRouteRefreshRef.current = null;
        let storedId: string | null = null;
        try { storedId = window.localStorage.getItem(ACTIVE_WORKSPACE_KEY); }
        catch { /* storage unavailable */ }
        const selected = workspaces.find((workspace) => workspace.id === storedId);
        if (selected?.kind === "shared") {
          navigate(workspaceHomePath(selected), { replace: true });
        }
        return;
      }

      lastRouteRefreshRef.current = null;
    };

    syncWorkspaceHomeRoute();
    window.addEventListener("popstate", syncWorkspaceHomeRoute);
    window.addEventListener("hashchange", syncWorkspaceHomeRoute);
    return () => {
      window.removeEventListener("popstate", syncWorkspaceHomeRoute);
      window.removeEventListener("hashchange", syncWorkspaceHomeRoute);
    };
  }, [workspaces, activeWorkspaceId, refreshWorkspaces]);

  // Keep the member list in sync across accounts: when an invitee accepts from
  // another browser, the owner's BottomBar must update without a manual reload.
  useEffect(() => {
    if (!user?.id) return;
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshWorkspaces().catch((error) => {
          console.error("[Stone] Could not refresh workspaces:", error);
        });
      }
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    const interval = window.setInterval(refreshWhenVisible, 30000);
    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.clearInterval(interval);
    };
  }, [user?.id, refreshWorkspaces]);

  // Capture le token avant toute redirection. useHashRoute() convertit
  // les anciennes URL #/invite?token=... en /invite?token=..., donc le
  // token peut se trouver dans location.search plutôt que dans location.hash.
  useEffect(() => {
    let token: string | null = null;
    try {
      const { pathname, search, hash } = window.location;
      const isPathInvite = pathname.replace(/\/+$/, "").toLowerCase() === "/invite";
      const isHashInvite = /^#\/invite(?:[/?]|$)/i.test(hash);

      if (isPathInvite) {
        token = new URLSearchParams(search).get("token");
      } else if (isHashInvite) {
        const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
        token = new URLSearchParams(query).get("token");
      }

      if (token) {
        window.sessionStorage.setItem("stone:pending-workspace-invite", token);
      }
    } catch {
      // Le lien pourra être rouvert si le stockage de session est indisponible.
    }

    if (token && !user?.id) navigate("signin", { replace: true });
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    let token: string | null = null;
    try { token = window.sessionStorage.getItem("stone:pending-workspace-invite"); } catch { /* ignore */ }
    if (!token) return;
    let active = true;
    void acceptInvitation(token).then(() => {
      if (!active) return;
      try { window.sessionStorage.removeItem("stone:pending-workspace-invite"); } catch { /* ignore */ }
    }).catch((error) => {
      console.error("[Stone] Could not accept workspace invitation:", error);
      try { window.sessionStorage.removeItem("stone:pending-workspace-invite"); } catch { /* ignore */ }
      const message = error instanceof Error ? error.message : "Unknown invitation error.";
      window.alert(`Stone n'a pas pu accepter cette invitation. ${message}`);
      navigate("home", { replace: true });
    });
    return () => { active = false; };
  }, [user?.id, acceptInvitation]);

  useEffect(() => {
    if (!user?.id || !activeWorkspaceId) return;
    try { window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, activeWorkspaceId); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent(WORKSPACE_CHANGED_EVENT, {
      detail: { workspaceId: activeWorkspaceId },
    }));
  }, [activeWorkspaceId, user?.id]);

  const switchWorkspace = useCallback((workspaceId: string) => {
    const workspace = workspaces.find((item) => item.id === workspaceId);
    if (!workspace) return;
    activateWorkspace(workspace);
  }, [workspaces, activateWorkspace]);

  const leaveWorkspace = useCallback(async (workspaceId: string) => {
    const target = workspaces.find((workspace) => workspace.id === workspaceId);
    if (!target || target.kind !== "shared") {
      throw new Error("This shared workspace is no longer available.");
    }
    if (target.role === "Owner") {
      throw new Error("The workspace owner cannot leave before transferring ownership.");
    }

    const wasActive = activeWorkspaceId === workspaceId;
    await leaveSharedWorkspace(workspaceId);
    const next = await refreshWorkspaces();

    if (wasActive) {
      const fallback = next.find((workspace) => workspace.kind === "personal") || next[0];
      if (fallback) {
        activateWorkspace(fallback, true);
      } else {
        try { window.localStorage.removeItem(ACTIVE_WORKSPACE_KEY); }
        catch { /* storage unavailable */ }
        navigate("home", { replace: true });
      }
    }
  }, [workspaces, activeWorkspaceId, refreshWorkspaces, activateWorkspace]);

  const deleteWorkspace = useCallback(async (workspaceId: string) => {
    const target = workspaces.find((workspace) => workspace.id === workspaceId);
    if (!target || target.kind !== "shared") {
      throw new Error("Cet espace de travail partagé n’est plus disponible.");
    }
    if (target.owner_id !== user?.id || target.role !== "Owner") {
      throw new Error("Seul le propriétaire peut supprimer cet espace.");
    }

    await deleteSharedWorkspace(workspaceId);
    const wasActive = activeWorkspaceId === workspaceId;
    const next = await refreshWorkspaces();

    if (wasActive) {
      const personal = next.find((workspace) => workspace.kind === "personal") || next[0];
      if (personal) activateWorkspace(personal, true);
      else {
        try { window.localStorage.removeItem(ACTIVE_WORKSPACE_KEY); } catch { /* ignore */ }
        navigate("home", { replace: true });
      }
    }
  }, [workspaces, user?.id, activeWorkspaceId, refreshWorkspaces, activateWorkspace]);

  const createShared = useCallback(async (name?: string) => {
    const created = await createSharedWorkspace(name);
    const next = await refreshWorkspaces();
    const resolved = next.find((workspace) => workspace.id === created.id) || created;
    activateWorkspace(resolved);
    return resolved;
  }, [refreshWorkspaces, activateWorkspace]);

  const updateRequirePostApproval = useCallback(async (enabled: boolean) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    await updateWorkspaceApprovalSetting(activeWorkspaceId, enabled);
    await refreshWorkspaces();
  }, [activeWorkspaceId, refreshWorkspaces]);

  const renameActiveWorkspace = useCallback(async (name: string) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    await renameWorkspace(activeWorkspaceId, name);
    const next = await refreshWorkspaces();
    const renamed = next.find((workspace) => workspace.id === activeWorkspaceId);
    if (renamed) activateWorkspace(renamed, true);
  }, [activeWorkspaceId, refreshWorkspaces, activateWorkspace]);

  const updateWorkspaceAvatar = useCallback(async (file: File) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    const avatarUrl = await uploadWorkspaceAvatar(activeWorkspaceId, file);
    setWorkspaces((current) => current.map((workspace) =>
      workspace.id === activeWorkspaceId ? { ...workspace, avatar_url: avatarUrl } : workspace
    ));
  }, [activeWorkspaceId]);

  const inviteMembers = useCallback(async (
    emails: string[],
    role: Exclude<WorkspaceRole, "Owner">,
    access: "anyone" | "invited"
  ) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    const result = await createWorkspaceInvitations(activeWorkspaceId, emails, role, access);
    setInviteLink(result.inviteUrl);
    await refreshWorkspaces();
    return result;
  }, [activeWorkspaceId, refreshWorkspaces]);

  const activeWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === activeWorkspaceId) || null,
    [workspaces, activeWorkspaceId]
  );

  // A short heartbeat lets every tab report that its member is currently
  // active in this shared workspace. The backend expires online status after
  // a missed window, so a closed browser becomes offline without a leave call.
  useEffect(() => {
    const workspaceId = activeWorkspace?.kind === "shared" ? activeWorkspace.id : null;
    if (!user?.id || !workspaceId) {
      setOnlineMemberIds([]);
      return;
    }

    let mounted = true;
    let inFlight = false;
    setOnlineMemberIds([user.id]);

    const syncPresence = async () => {
      if (document.visibilityState === "hidden" || inFlight) return;
      inFlight = true;
      try {
        const ids = await sendWorkspacePresence(workspaceId);
        if (mounted) setOnlineMemberIds(ids);
      } catch (error) {
        console.warn("[Stone] Could not sync workspace presence:", error);
      } finally {
        inFlight = false;
      }
    };

    void syncPresence();
    const interval = window.setInterval(() => {
      void syncPresence();
    }, 20_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncPresence();
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      mounted = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [user?.id, activeWorkspace?.id, activeWorkspace?.kind]);

  const value = useMemo<WorkspaceContextValue>(() => ({
    workspaces,
    activeWorkspace,
    loading,
    inviteLink,
    onlineMemberIds,
    refreshWorkspaces,
    switchWorkspace,
    leaveWorkspace,
    deleteWorkspace,
    createShared,
    updateRequirePostApproval,
    renameActiveWorkspace,
    updateWorkspaceAvatar,
    inviteMembers,
    updateMemberRole,
    removeWorkspaceMember: removeWorkspaceMemberFromTeam,
    transferOwnership,
    acceptInvitation,
  }), [
    workspaces, activeWorkspace, loading, inviteLink, onlineMemberIds, refreshWorkspaces,
    switchWorkspace, leaveWorkspace, deleteWorkspace, createShared, updateRequirePostApproval, renameActiveWorkspace, updateWorkspaceAvatar, inviteMembers, updateMemberRole, removeWorkspaceMemberFromTeam, transferOwnership, acceptInvitation,
  ]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within a WorkspaceProvider");
  return context;
}
