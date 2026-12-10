import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useUser } from "./UserContext";
import {
  acceptWorkspaceInvitation,
  createSharedWorkspace,
  createWorkspaceInvitations,
  fetchWorkspaces,
  renameWorkspace,
  type Workspace,
  type WorkspaceRole,
} from "../services/workspaces";

type WorkspaceContextValue = {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  loading: boolean;
  inviteLink: string | null;
  refreshWorkspaces: () => Promise<Workspace[]>;
  switchWorkspace: (workspaceId: string) => void;
  createShared: (name?: string) => Promise<Workspace>;
  renameActiveWorkspace: (name: string) => Promise<void>;
  inviteMembers: (emails: string[], role: Exclude<WorkspaceRole, "Owner">) => Promise<void>;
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
        const preferred = current || stored;
        const selected = next.find((item) => item.id === preferred);
        const personal = next.find((item) => item.kind === "personal");
        return selected?.id || personal?.id || next[0]?.id || null;
      });
      return next;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void refreshWorkspaces().catch((error) => {
      console.error("[Stone] Could not load workspaces:", error);
    });
  }, [refreshWorkspaces]);

  useEffect(() => {
    if (!user?.id || !activeWorkspaceId) return;
    try { window.localStorage.setItem(ACTIVE_WORKSPACE_KEY, activeWorkspaceId); } catch { /* storage unavailable */ }
    window.dispatchEvent(new CustomEvent(WORKSPACE_CHANGED_EVENT, {
      detail: { workspaceId: activeWorkspaceId },
    }));
  }, [activeWorkspaceId, user?.id]);

  const switchWorkspace = useCallback((workspaceId: string) => {
    if (workspaces.some((workspace) => workspace.id === workspaceId)) {
      setActiveWorkspaceId(workspaceId);
    }
  }, [workspaces]);

  const createShared = useCallback(async (name?: string) => {
    const created = await createSharedWorkspace(name);
    const next = await refreshWorkspaces();
    const resolved = next.find((workspace) => workspace.id === created.id) || created;
    setActiveWorkspaceId(resolved.id);
    return resolved;
  }, [refreshWorkspaces]);

  const renameActiveWorkspace = useCallback(async (name: string) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    await renameWorkspace(activeWorkspaceId, name);
    await refreshWorkspaces();
  }, [activeWorkspaceId, refreshWorkspaces]);

  const inviteMembers = useCallback(async (
    emails: string[],
    role: Exclude<WorkspaceRole, "Owner">
  ) => {
    if (!activeWorkspaceId) throw new Error("No active workspace.");
    const result = await createWorkspaceInvitations(activeWorkspaceId, emails, role);
    setInviteLink(result.inviteUrl);
    await refreshWorkspaces();
  }, [activeWorkspaceId, refreshWorkspaces]);

  const acceptInvitation = useCallback(async (token: string) => {
    const workspaceId = await acceptWorkspaceInvitation(token);
    const next = await refreshWorkspaces();
    if (next.some((workspace) => workspace.id === workspaceId)) {
      setActiveWorkspaceId(workspaceId);
    }
  }, [refreshWorkspaces]);

  const activeWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === activeWorkspaceId) || null,
    [workspaces, activeWorkspaceId]
  );

  const value = useMemo<WorkspaceContextValue>(() => ({
    workspaces,
    activeWorkspace,
    loading,
    inviteLink,
    refreshWorkspaces,
    switchWorkspace,
    createShared,
    renameActiveWorkspace,
    inviteMembers,
    acceptInvitation,
  }), [
    workspaces, activeWorkspace, loading, inviteLink, refreshWorkspaces,
    switchWorkspace, createShared, renameActiveWorkspace, inviteMembers, acceptInvitation,
  ]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within a WorkspaceProvider");
  return context;
}
