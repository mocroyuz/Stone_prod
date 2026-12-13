import { apiRequest } from "./supabase";

export type WorkspaceRole = "Owner" | "Admin" | "Editor" | "Viewer";

export type WorkspaceMember = {
  id: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  role: WorkspaceRole;
  joined_at?: string;
  pending?: boolean;
  invitation_id?: string;
  invited_at?: string;
};

export type Workspace = {
  id: string;
  name: string;
  kind: "personal" | "shared";
  owner_id: string;
  avatar_url?: string | null;
  require_post_approval?: boolean;
  role: WorkspaceRole;
  members: WorkspaceMember[];
  created_at?: string;
  updated_at?: string;
};

type WorkspaceMemberResponse = Omit<WorkspaceMember, "name" | "avatar_url"> & {
  name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  avatar_url?: string | null;
  avatarUrl?: string | null;
};

type WorkspaceResponse = {
  success: boolean;
  workspaces: Array<Omit<Workspace, "members"> & { members: WorkspaceMemberResponse[] }>;
};

export async function fetchWorkspaces(): Promise<Workspace[]> {
  const result = await apiRequest<WorkspaceResponse>("/api/workspaces");
  return Array.isArray(result.workspaces)
    ? result.workspaces.map((workspace) => ({
        ...workspace,
        members: workspace.members.map((member) => {
          const firstName = member.first_name ?? member.firstName ?? "";
          const lastName = member.last_name ?? member.lastName ?? "";
          const profileName = `${firstName} ${lastName}`.trim();
          return {
            ...member,
            name: profileName || member.name || member.email || "",
            avatar_url: member.avatar_url ?? member.avatarUrl ?? null,
          };
        }),
      }))
    : [];
}

/** Enregistre la présence du membre et récupère les IDs des membres en ligne. */
export async function sendWorkspacePresence(workspaceId: string): Promise<string[]> {
  const result = await apiRequest<{
    success: boolean;
    online_user_ids?: string[];
  }>("/api/workspaces/presence", {
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId }),
  });
  return Array.isArray(result.online_user_ids) ? result.online_user_ids : [];
}

export async function createSharedWorkspace(name?: string): Promise<Workspace> {
  const result = await apiRequest<{ success: boolean; workspace: Workspace }>(
    "/api/workspaces/shared",
    { method: "POST", body: JSON.stringify({ name }) }
  );
  return result.workspace;
}

export async function deleteSharedWorkspace(workspaceId: string): Promise<void> {
  await apiRequest<{ success: boolean; workspace_id: string }>("/api/workspaces", {
    method: "DELETE",
    body: JSON.stringify({ workspace_id: workspaceId }),
  });
}

export async function leaveSharedWorkspace(workspaceId: string): Promise<void> {
  await apiRequest<{ success: boolean; workspace_id: string }>(
    "/api/workspaces/leave",
    {
      method: "POST",
      body: JSON.stringify({ workspace_id: workspaceId }),
    }
  );
}

export async function renameWorkspace(workspaceId: string, name: string): Promise<Workspace> {
  const result = await apiRequest<{ success: boolean; workspace: Workspace }>(
    "/api/workspaces/rename",
    { method: "PATCH", body: JSON.stringify({ workspace_id: workspaceId, name }) }
  );
  return result.workspace;
}

export async function updateWorkspaceApprovalSetting(
  workspaceId: string,
  requirePostApproval: boolean
): Promise<void> {
  await apiRequest<{ success: boolean; require_post_approval: boolean }>("/api/workspaces/settings", {
    method: "PATCH",
    body: JSON.stringify({ workspace_id: workspaceId, require_post_approval: requirePostApproval }),
  });
}

export async function uploadWorkspaceAvatar(workspaceId: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append("workspace_id", workspaceId);
  formData.append("avatar", file);

  const result = await apiRequest<{ success: boolean; avatar_url?: string }>(
    "/api/workspaces/avatar",
    { method: "POST", body: formData }
  );
  if (!result.avatar_url) throw new Error("The server did not return the team photo URL.");
  return result.avatar_url;
}

export type WorkspaceInviteResult = {
  inviteUrl: string | null;
  results: Array<{
    email: string;
    status: "invited" | "already_member" | "already_invited";
  }>;
};

export async function createWorkspaceInvitations(
  workspaceId: string,
  emails: string[],
  role: Exclude<WorkspaceRole, "Owner">,
  access: "anyone" | "invited"
): Promise<WorkspaceInviteResult> {
  const result = await apiRequest<{
    success: boolean;
    invite_url?: string | null;
    invitations: Array<{ invite_url?: string }>;
    results?: WorkspaceInviteResult["results"];
  }>("/api/workspaces/invitations", {
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, emails, role, access }),
  });
  return {
    inviteUrl: result.invite_url ?? result.invitations?.[0]?.invite_url ?? null,
    results: Array.isArray(result.results)
      ? result.results
      : emails.map((email) => ({ email, status: "invited" as const })),
  };
}

export async function acceptWorkspaceInvitation(token: string): Promise<string> {
  const result = await apiRequest<{ success: boolean; workspace_id: string }>(
    "/api/workspaces/invitations/accept",
    { method: "POST", body: JSON.stringify({ token }) }
  );
  return result.workspace_id;
}

export async function removeWorkspaceMember(workspaceId: string, memberId: string): Promise<void> {
  await apiRequest("/api/workspaces/members", {
    method: "DELETE",
    body: JSON.stringify({ workspace_id: workspaceId, member_id: memberId }),
  });
}

export async function revokeWorkspaceInvitation(
  workspaceId: string,
  invitationId: string,
  email?: string | null
): Promise<void> {
  await apiRequest("/api/workspaces/invitations", {
    method: "DELETE",
    body: JSON.stringify({ workspace_id: workspaceId, invitation_id: invitationId, email }),
  });
}

export async function transferWorkspaceOwnership(workspaceId: string, memberId: string): Promise<void> {
  await apiRequest("/api/workspaces/transfer-ownership", {
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, new_owner_id: memberId }),
  });
}

export async function updateWorkspaceMemberRole(
  workspaceId: string,
  memberId: string,
  role: Exclude<WorkspaceRole, "Owner">
): Promise<void> {
  await apiRequest("/api/workspaces/members/role", {
    method: "PATCH",
    body: JSON.stringify({ workspace_id: workspaceId, member_id: memberId, role }),
  });
}

export async function updateWorkspaceInvitationRole(
  workspaceId: string,
  invitationId: string,
  role: Exclude<WorkspaceRole, "Owner">
): Promise<void> {
  await apiRequest("/api/workspaces/invitations/role", {
    method: "PATCH",
    body: JSON.stringify({ workspace_id: workspaceId, invitation_id: invitationId, role }),
  });
}


export type IncomingWorkspaceInvitation = {
  id: string;
  workspace_id: string;
  workspace_name: string;
  inviter_name: string;
  inviter_email: string | null;
  role: Exclude<WorkspaceRole, "Owner">;
  expires_at: string;
};

export async function fetchIncomingWorkspaceInvitations(): Promise<IncomingWorkspaceInvitation[]> {
  const result = await apiRequest<{ success: boolean; invitations: IncomingWorkspaceInvitation[] }>(
    "/api/workspaces/invitations/incoming",
    { method: "GET" }
  );
  return Array.isArray(result.invitations) ? result.invitations : [];
}

export async function declineIncomingWorkspaceInvitation(invitationId: string): Promise<void> {
  await apiRequest<{ success: boolean; invitation_id: string }>(
    "/api/workspaces/invitations/decline",
    { method: "POST", body: JSON.stringify({ invitation_id: invitationId }) }
  );
}

export async function acceptIncomingWorkspaceInvitation(invitationId: string): Promise<string> {
  const result = await apiRequest<{ success: boolean; workspace_id: string }>(
    "/api/workspaces/invitations/accept-incoming",
    { method: "POST", body: JSON.stringify({ invitation_id: invitationId }) }
  );
  return result.workspace_id;
}

export type WorkspaceCalendarChange = {
  id: string;
  post_id: string;
  action: "post_created" | "post_rescheduled";
  actor_id: string;
  actor_name: string;
  actor_avatar_url: string | null;
  network: string;
  title: string;
  scheduled_at: string;
  changed_at: string;
};

export async function fetchWorkspaceCalendarChanges(
  workspaceId: string
): Promise<WorkspaceCalendarChange[]> {
  const result = await apiRequest<{
    success: boolean;
    workspace_id: string;
    changes: WorkspaceCalendarChange[];
  }>(
    `/api/workspaces/calendar-changes?workspace_id=${encodeURIComponent(workspaceId)}&limit=100`,
    { method: "GET" }
  );
  if (result.workspace_id !== workspaceId) {
    throw new Error("Calendar changes belong to a different workspace.");
  }
  return Array.isArray(result.changes) ? result.changes : [];
}

