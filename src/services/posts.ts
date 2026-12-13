import { apiRequest, getCurrentUser } from "./supabase";
import type { NewPostPayload, SocialNetworkId } from "../components/Newpostmodal";

export type CalendarPostStatus =
  | "scheduled"
  | "external"
  | "published"
  | "failed"
  | "draft";

export type CalendarPostMedia = {
  url: string;
  kind: "image" | "video";
  path?: string;
  thumbnailUrl?: string;
};

export type CalendarPost = {
  id: string;
  network: SocialNetworkId;
  channelKey?: string;
  title?: string;
  videoTitle?: string;
  content: string;
  scheduledAt: string;
  status: CalendarPostStatus;
  media: CalendarPostMedia[];
  tagIds: string[];
  createdBy?: string;
  assignedTo?: string | null;
  approvalStatus?: "not_required" | "pending" | "approved" | "changes_requested";
};

/** Extrait la couleur hexadécimale d'un tag. */
export const tagHex = (color: string): string =>
  color?.match(/#[0-9a-f]{6}/i)?.[0] ?? "#6366f1";

export function isPostPosted(post: CalendarPost, now: Date): boolean {
  if (post.status === "published") return true;
  // "external" = envoi confié au serveur ou à la plateforme : pas parti avant l'heure.
  return post.status === "external" && new Date(post.scheduledAt).getTime() <= now.getTime();
}

/* ------------------------------------------------------------------ */
/* Normalisation : accepte camelCase (API) et snake_case (table brute) */
/* ------------------------------------------------------------------ */

type RawPost = Record<string, unknown>;

function normalizeMedia(raw: unknown): CalendarPostMedia[] {
  let list: unknown = raw;

  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];

  return list
    .map((m): CalendarPostMedia | null => {
      if (!m || typeof m !== "object") return null;
      const item = m as Record<string, unknown>;
      const url = typeof item.url === "string" ? item.url : "";
      if (!url || url.startsWith("blob:")) return null;

      const kind: "image" | "video" =
        item.kind === "video" || item.type === "video" ? "video" : "image";

      const thumbnailCandidate =
        item.thumbnailUrl ??
        item.thumbnail_url ??
        item.thumbnail ??
        item.posterUrl ??
        item.poster_url ??
        item.poster ??
        item.previewUrl ??
        item.preview_url ??
        item.imageUrl ??
        item.image_url;

      return {
        url,
        kind,
        path: typeof item.path === "string" ? item.path : undefined,
        thumbnailUrl:
          typeof thumbnailCandidate === "string" && thumbnailCandidate.trim()
            ? thumbnailCandidate.trim()
            : undefined,
      };
    })
    .filter((m): m is CalendarPostMedia => m !== null);
}

function normalizePost(raw: RawPost): CalendarPost | null {
  const scheduledAt = (raw.scheduledAt ?? raw.scheduled_at) as string | null | undefined;
  // On accepte les posts sans date s'ils sont déjà publiés ou externes
  if (!scheduledAt && raw.status !== "published" && raw.status !== "external") return null;

  const tagIds = (raw.tagIds ?? raw.tag_ids) as unknown;
  const channelKey = (raw.channelKey ?? raw.channel_key) as string | null | undefined;
  let options = raw.options;
  if (typeof options === "string") {
    try { options = JSON.parse(options); } catch { options = null; }
  }
  const youtubeOptions = options && typeof options === "object"
    ? options as Record<string, unknown>
    : null;

  return {
    id: String(raw.id),
    network: raw.network as SocialNetworkId,
    channelKey: channelKey ?? undefined,
    title: typeof raw.title === "string" ? raw.title : undefined,
    videoTitle: typeof youtubeOptions?.title === "string" ? youtubeOptions.title : undefined,
    content: typeof raw.content === "string" ? raw.content : "",
    scheduledAt: scheduledAt || new Date().toISOString(), // Fallback pour les posts immédiats
    status: (raw.status as CalendarPostStatus) ?? "scheduled",
    media: normalizeMedia(raw.media),
    tagIds: Array.isArray(tagIds) ? (tagIds as string[]) : [],
    createdBy: typeof raw.created_by === "string" ? raw.created_by : typeof raw.user_id === "string" ? raw.user_id : undefined,
    assignedTo: typeof raw.assigned_to === "string" ? raw.assigned_to : null,
    approvalStatus: raw.approval_status === "pending" || raw.approval_status === "approved" || raw.approval_status === "changes_requested"
      ? raw.approval_status
      : "not_required",
  };
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export async function updatePostSchedule(
  id: string,
  scheduledAt: string
): Promise<void> {
  await apiRequest("/api/posts/schedule", {
    method: "PUT",
    body: JSON.stringify({ id, scheduledAt }),
  });
}

export async function createPosts(payload: NewPostPayload): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Utilisateur non authentifié");
  }

  // MODIFICATION : Vérification plus souple
  // On vérifie si l'utilisateur a sélectionné des réseaux, même s'ils sont marqués comme externes
  const hasNetworks = payload.networks.length > 0;
  
  if (!hasNetworks) {
    throw new Error("At least one network is required");
  }

  if (payload.scheduleMode === "later" && !payload.scheduledAt) {
    throw new Error("A date is required to schedule a post.");
  }

  const formData = new FormData();

  formData.append("data", JSON.stringify({
    title: payload.title ?? "",
    content: payload.content ?? "",
    scheduleMode: payload.scheduleMode,
    scheduledAt: payload.scheduledAt,
    networks: payload.networks,
    externalNetworks: payload.externalNetworks ?? [],
    contents: payload.contents ?? {},
    channelKeys: payload.channelKeys ?? {},
    tagIds: payload.tagIds ?? [],
    hashtags: payload.hashtags ?? [],
    youtube: payload.youtube,
  }));

  payload.media.forEach((file) => {
    formData.append("media", file);
  });

  if (payload.mediaByNetwork) {
    for (const [network, files] of Object.entries(payload.mediaByNetwork)) {
      (files ?? []).forEach((file) => {
        formData.append(`media_${network}`, file);
      });
    }
  }

  await apiRequest("/api/posts", {
    method: "POST",
    body: formData,
  });
}

export async function listPosts(from: Date, to: Date): Promise<CalendarPost[]> {
  const data = await apiRequest<{ posts?: RawPost[] } | RawPost[]>(
    `/api/posts?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`,
    { method: "GET" }
  );

  const rows = Array.isArray(data) ? data : data?.posts ?? [];

  return rows
    .map(normalizePost)
    .filter((p): p is CalendarPost => p !== null);
}

export async function deletePost(id: string): Promise<void> {
  await apiRequest(`/api/posts?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}