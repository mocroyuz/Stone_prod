import { apiRequest } from "./supabase";
import type { PostBadge } from "../utils/postBadges";
import type { SeenState } from "../utils/teamSeen";

export type PostApprovalStatus = "not_required" | "pending" | "approved" | "changes_requested";

export type PostCollaborationComment = {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_avatar_url?: string | null;
  content: string;
  created_at: string;
};

export type PostCollaborationActivity = {
  id: string;
  actor_id?: string | null;
  actor_name: string;
  action: string;
  metadata?: Record<string, unknown>;
  created_at: string;
};

export type PostCollaborationApproval = {
  user_id: string;
  name: string;
  avatar_url?: string | null;
  approved_at: string;
};

export type PostCollaborationDetails = {
  id: string;
  created_by: string;
  created_by_name?: string;
  created_by_avatar_url?: string | null;
  assigned_to?: string | null;
  approval_status: PostApprovalStatus;
  approval_requested_at?: string | null;
  approved_by?: string | null;
  approved_at?: string | null;
  approval_count?: number;
  approval_total?: number;
  has_approved?: boolean;
  approvals?: PostCollaborationApproval[];
  network: string;
  title?: string;
  content: string;
  scheduled_at?: string | null;
  status: string;
};

export type WorkspaceNotification = {
  id: string;
  actor_id?: string | null;
  actor_name: string;
  actor_avatar_url?: string | null;
  notification_type: string;
  entity_type: string;
  entity_id?: string | null;
  entity_title?: string | null;
  message: string;
  read_at?: string | null;
  created_at: string;
};

export async function fetchPostCollaboration(postId: string): Promise<{
  post: PostCollaborationDetails;
  comments: PostCollaborationComment[];
  activity: PostCollaborationActivity[];
}> {
  return apiRequest<{
    success: boolean;
    post: PostCollaborationDetails;
    comments: PostCollaborationComment[];
    activity: PostCollaborationActivity[];
  }>("/api/posts/collaboration?post_id=" + encodeURIComponent(postId));
}

export async function updatePostCollaboration(
  postId: string,
  action: "assign" | "request_approval" | "approve" | "request_changes",
  assignedTo?: string | null
): Promise<PostCollaborationDetails> {
  const result = await apiRequest<{ success: boolean; post: PostCollaborationDetails }>("/api/posts/collaboration", {
    method: "PATCH",
    body: JSON.stringify({ post_id: postId, action, ...(action === "assign" ? { assigned_to: assignedTo || null } : {}) }),
  });
  return result.post;
}

export async function addPostComment(postId: string, content: string, mentionIds: string[] = []): Promise<PostCollaborationComment> {
  const result = await apiRequest<{ success: boolean; comment: PostCollaborationComment }>("/api/posts/comments", {
    method: "POST",
    body: JSON.stringify({ post_id: postId, content, mention_ids: mentionIds }),
  });
  return result.comment;
}

export type WorkspaceActivityEntry = {
  id: string;
  actor_id?: string | null;
  actor_name: string;
  actor_avatar_url?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
};

export async function fetchWorkspaceActivity(workspaceId: string, limit = 30): Promise<WorkspaceActivityEntry[]> {
  const result = await apiRequest<{ success: boolean; activity: WorkspaceActivityEntry[] }>(
    "/api/workspaces/activity?workspace_id=" + encodeURIComponent(workspaceId) + "&limit=" + encodeURIComponent(String(limit))
  );
  return Array.isArray(result.activity) ? result.activity : [];
}

export async function fetchWorkspaceNotifications(workspaceId: string): Promise<WorkspaceNotification[]> {
  const result = await apiRequest<{ success: boolean; notifications: WorkspaceNotification[] }>(
    "/api/workspaces/notifications?workspace_id=" + encodeURIComponent(workspaceId)
  );
  return Array.isArray(result.notifications) ? result.notifications : [];
}

export async function markWorkspaceNotificationsRead(workspaceId: string, notificationId?: string): Promise<void> {
  await apiRequest("/api/workspaces/notifications/read", {
    method: "PATCH",
    body: JSON.stringify({ workspace_id: workspaceId, ...(notificationId ? { notification_id: notificationId } : {}) }),
  });
}

export async function fetchPostBadges(workspaceId: string): Promise<PostBadge[]> {
  const result = await apiRequest<{ success: boolean; badges: PostBadge[] }>(
    "/api/workspaces/post-badges?workspace_id=" + encodeURIComponent(workspaceId)
  );
  return Array.isArray(result.badges) ? result.badges : [];
}

export async function markPostBadgesRead(workspaceId: string, channels: PostBadge[]): Promise<void> {
  await apiRequest("/api/workspaces/post-badges/read", {
    method: "PATCH",
    body: JSON.stringify({ workspace_id: workspaceId, channels }),
  });
}

/** Envoie le « vu » de cet appareil et reçoit celui du compte (null : pas encore disponible). */
export async function syncTeamSeen(workspaceId: string, state: SeenState): Promise<SeenState | null> {
  const result = await apiRequest<{ success: boolean; state: SeenState | null }>("/api/workspaces/team-seen", {
    method: "PUT",
    body: JSON.stringify({
      workspace_id: workspaceId,
      since: state.since,
      ids: state.ids,
      first_visit: state.isDefault === true,
    }),
  });
  return result.state ?? null;
}

/** Prévient l'équipe d'un post publié sans passer par la file de Stone (TikTok, YouTube). */
export async function announcePublishedPosts(workspaceId: string, channels: PostBadge[]): Promise<void> {
  await apiRequest("/api/workspaces/post-badges/announce", {
    method: "POST",
    body: JSON.stringify({ workspace_id: workspaceId, channels }),
  });
}
