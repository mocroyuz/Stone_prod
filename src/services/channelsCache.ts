// src/services/channelsCache.ts
import { readActiveWorkspaceId } from "../utils/activeWorkspace";

export type Connection = {
  connected: boolean;
  handle?: string;
  avatarUrl?: string;
  needsReconnect?: boolean;
};

export type CacheProvider =
  | "tiktok"
  | "pinterest"
  | "youtube"
  | "instagram"
  | "threads"
  | "facebook"
  | "linkedin"
  | "x"
  | "bluesky"
  | "mastodon"
export type CachedProfile = { connection: Connection; savedAt: number };
export type CachedTikTok = CachedProfile;

export const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const AVATAR_MAX_AGE_MS = 60 * 60 * 1000;
export const PROFILE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
export const CACHE_PROVIDERS: CacheProvider[] = [
  "tiktok",
  "youtube",
  "pinterest",
  "instagram",
  "threads",
  "facebook",
  "linkedin",
  "x",
  "bluesky",
  "mastodon",
];
export const CHANNELS_CHANGED_EVENT = "stone:channels-changed";

const CACHE_PREFIXES: Record<CacheProvider, string> = {
  tiktok: "stone_tiktok_profile_",
  pinterest: "stone_pinterest_profile_",
  youtube: "stone_youtube_profile_",
  instagram: "stone_instagram_profile_",
  threads: "stone_threads_profile_",
  facebook: "stone_facebook_profile_",
  linkedin: "stone_linkedin_profile_",
  x: "stone_x_profile_",
  bluesky: "stone_bluesky_profile_",
  mastodon: "stone_mastodon_profile_",
};

const memoryCache = new Map<string, CachedProfile>();

/**
 * Les canaux connectés dépendent du workspace actif : le cache est donc
 * indexé par utilisateur ET par workspace, sinon la Home d'un workspace
 * afficherait les canaux de celui qu'on vient de quitter.
 */
function workspaceScope(explicitWorkspaceId?: string | null): string {
  if (explicitWorkspaceId !== undefined) {
    return explicitWorkspaceId ? `:${explicitWorkspaceId}` : "";
  }
  if (typeof window === "undefined") return "";
  try {
    const id = readActiveWorkspaceId();
    return id ? `:${id}` : "";
  } catch {
    return "";
  }
}

const memoryKey = (p: CacheProvider, u: string, workspaceId?: string | null) =>
  `${p}:${u}${workspaceScope(workspaceId)}`;
const storageKey = (p: CacheProvider, u: string, workspaceId?: string | null) =>
  CACHE_PREFIXES[p] + u + workspaceScope(workspaceId);

function notifyChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHANNELS_CHANGED_EVENT));
}

export function readCache(
  userId: string,
  provider: CacheProvider = "tiktok",
  workspaceId?: string | null
): CachedProfile | null {
  const inMemory = memoryCache.get(memoryKey(provider, userId, workspaceId));
  if (inMemory) return inMemory;
  try {
    const raw = localStorage.getItem(storageKey(provider, userId, workspaceId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedProfile;
    memoryCache.set(memoryKey(provider, userId, workspaceId), parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function writeCache(
  userId: string,
  connection: Connection,
  provider: CacheProvider = "tiktok",
  workspaceId?: string | null
): void {
  const persistable: Connection = {
    connected: connection.connected,
    handle: connection.handle,
    avatarUrl: connection.avatarUrl,
  };
  const entry: CachedProfile = { connection: persistable, savedAt: Date.now() };
  memoryCache.set(memoryKey(provider, userId, workspaceId), entry);
  // LinkedIn reste en mémoire seulement : un ancien nom ou une ancienne photo
  // gardés par le navigateur passeraient pour le compte connecté.
  if (provider === "linkedin") {
    notifyChange();
    return;
  }
  try {
    localStorage.setItem(storageKey(provider, userId, workspaceId), JSON.stringify(entry));
  } catch {
    // ignore
  }
  notifyChange();
}

export function clearCache(
  userId: string,
  provider: CacheProvider = "tiktok",
  workspaceId?: string | null
): void {
  memoryCache.delete(memoryKey(provider, userId, workspaceId));
  try {
    localStorage.removeItem(storageKey(provider, userId, workspaceId));
  } catch {
    // ignore
  }
  notifyChange();
}

export function isCacheFresh(entry: CachedProfile | null): boolean {
  return Boolean(entry && Date.now() - entry.savedAt < CACHE_MAX_AGE_MS);
}

export function isAvatarStale(entry: CachedProfile | null): boolean {
  return !entry || Date.now() - entry.savedAt >= AVATAR_MAX_AGE_MS;
}