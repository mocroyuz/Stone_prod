/**
 * Synchronise uniquement les canaux du workspace explicitement demandé.
 * Le serveur vérifie l'appartenance au workspace et filtre chaque table par
 * workspace_id ; aucun statut personnel ne sert de solution de repli.
 */
import { readActiveWorkspaceId } from "../utils/activeWorkspace";
import {
  CACHE_PROVIDERS,
  clearCache,
  readCache,
  writeCache,
  type CacheProvider,
} from "./channelsCache";
import { apiRequest } from "./supabase";

type WorkspaceChannelRow = {
  key: string;
  handle?: string | null;
  avatarUrl?: string | null;
};

type WorkspaceChannelsResponse = {
  success: boolean;
  workspace_id: string;
  channels?: WorkspaceChannelRow[];
};

export async function syncWorkspaceChannels(userId: string, workspaceId: string): Promise<void> {
  if (!userId || !workspaceId || readActiveWorkspaceId() !== workspaceId) return;

  const startedAt = Date.now();
  try {
    const result = await apiRequest<WorkspaceChannelsResponse>(
      `/api/workspaces/channels?workspace_id=${encodeURIComponent(workspaceId)}`,
      { method: "GET" }
    );

    // A response for another workspace must never enter this workspace's cache.
    if (
      result.workspace_id !== workspaceId ||
      readActiveWorkspaceId() !== workspaceId
    ) return;

    const connected = new Map<CacheProvider, WorkspaceChannelRow>();
    for (const row of Array.isArray(result.channels) ? result.channels : []) {
      if (row && CACHE_PROVIDERS.includes(row.key as CacheProvider)) {
        connected.set(row.key as CacheProvider, row);
      }
    }

    for (const provider of CACHE_PROVIDERS) {
      // Do not overwrite a newer update produced by a connect/disconnect action.
      const cached = readCache(userId, provider, workspaceId);
      if (cached && cached.savedAt > startedAt) continue;

      const row = connected.get(provider);
      if (row) {
        writeCache(userId, {
          connected: true,
          handle: typeof row.handle === "string" ? row.handle : undefined,
          avatarUrl: typeof row.avatarUrl === "string" ? row.avatarUrl : undefined,
        }, provider, workspaceId);
      } else {
        clearCache(userId, provider, workspaceId);
      }
    }
  } catch (error) {
    // A temporary API failure must not erase a valid snapshot.
    console.warn("[Stone] Could not sync active workspace channels:", error);
  }
}
