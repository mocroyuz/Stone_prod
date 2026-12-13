// src/hooks/useConnectedChannels.ts
import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import {
  CACHE_PROVIDERS,
  CHANNELS_CHANGED_EVENT,
  clearCache,
  readCache,
  writeCache,
  type CacheProvider,
} from "../services/channelsCache";
import { apiRequest } from "../services/supabase";

export type ConnectedChannel = {
  key: string;
  name: string;
  platform: CacheProvider;
  handle?: string;
  avatarUrl?: string;
};

type WorkspaceChannelRow = {
  key: string;
  handle?: string | null;
  avatarUrl?: string | null;
};

type WorkspaceChannelsResponse = {
  success: boolean;
  channels?: WorkspaceChannelRow[];
};

const PROVIDER_NAMES: Record<CacheProvider, string> = {
  tiktok: "TikTok",
  youtube: "YouTube Shorts",
  pinterest: "Pinterest",
  instagram: "Instagram",
  threads: "Threads",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  x: "X",
  bluesky: "Bluesky",
  mastodon: "Mastodon",
};

// A shared in-flight/cache avoids one request per mounted component
// (sidebar, calendar and New Post) for the same active workspace.
const WORKSPACE_CHANNEL_TTL_MS = 20_000;
const workspaceChannelSnapshots = new Map<string, { channels: ConnectedChannel[]; savedAt: number }>();
const workspaceChannelRequests = new Map<string, Promise<ConnectedChannel[]>>();

function readAll(userId: string | null): ConnectedChannel[] {
  if (!userId) return [];

  const channels: ConnectedChannel[] = [];
  for (const provider of CACHE_PROVIDERS) {
    const cached = readCache(userId, provider);
    if (!cached?.connection.connected) continue;

    channels.push({
      key: provider,
      name: PROVIDER_NAMES[provider],
      platform: provider,
      handle: cached.connection.handle,
      avatarUrl: cached.connection.avatarUrl,
    });
  }
  return channels;
}

function persistWorkspaceChannels(userId: string, channels: ConnectedChannel[]) {
  const byProvider = new Map(channels.map((channel) => [channel.platform, channel]));
  for (const provider of CACHE_PROVIDERS) {
    const channel = byProvider.get(provider);
    if (channel) {
      writeCache(userId, {
        connected: true,
        handle: channel.handle,
        avatarUrl: channel.avatarUrl,
      }, provider);
    } else {
      clearCache(userId, provider);
    }
  }
}

async function fetchWorkspaceChannels(workspaceId: string): Promise<ConnectedChannel[]> {
  const cached = workspaceChannelSnapshots.get(workspaceId);
  if (cached && Date.now() - cached.savedAt < WORKSPACE_CHANNEL_TTL_MS) {
    return cached.channels;
  }

  const pending = workspaceChannelRequests.get(workspaceId);
  if (pending) return pending;

  const request = apiRequest<WorkspaceChannelsResponse>("/api/workspaces/channels", {
    method: "GET",
  }).then((result) => {
    const channels = (Array.isArray(result.channels) ? result.channels : [])
      .filter((row): row is WorkspaceChannelRow => (
        typeof row?.key === "string" &&
        CACHE_PROVIDERS.includes(row.key as CacheProvider)
      ))
      .map((row): ConnectedChannel => {
        const platform = row.key as CacheProvider;
        return {
          key: platform,
          name: PROVIDER_NAMES[platform],
          platform,
          handle: typeof row.handle === "string" ? row.handle : undefined,
          avatarUrl: typeof row.avatarUrl === "string" ? row.avatarUrl : undefined,
        };
      });

    workspaceChannelSnapshots.set(workspaceId, { channels, savedAt: Date.now() });
    return channels;
  }).finally(() => {
    workspaceChannelRequests.delete(workspaceId);
  });

  workspaceChannelRequests.set(workspaceId, request);
  return request;
}

export function useConnectedChannels(): ConnectedChannel[] {
  const { user } = useUser();
  const { activeWorkspace } = useWorkspace();
  const userId = user?.id ?? null;
  const workspaceId = activeWorkspace?.id ?? null;

  const [channels, setChannels] = useState<ConnectedChannel[]>(() =>
    readAll(userId)
  );

  useEffect(() => {
    let cancelled = false;

    const refreshFromCache = () => {
      if (!cancelled) setChannels(readAll(userId));
    };

    const refreshFromWorkspace = async () => {
      if (!userId || !workspaceId) {
        if (!cancelled) setChannels([]);
        return;
      }

      try {
        const sharedChannels = await fetchWorkspaceChannels(workspaceId);
        if (cancelled) return;
        persistWorkspaceChannels(userId, sharedChannels);
        setChannels(sharedChannels);
      } catch (error) {
        // Keep the last known workspace cache visible during a temporary API outage.
        if (!cancelled) setChannels(readAll(userId));
        console.warn("[Stone] Could not load workspace social channels:", error);
      }
    };

    refreshFromCache();
    void refreshFromWorkspace();

    // Local connect/disconnect updates are reflected immediately.
    window.addEventListener(CHANNELS_CHANGED_EVENT, refreshFromCache);
    window.addEventListener("storage", refreshFromCache);
    window.addEventListener("stone:workspace-changed", refreshFromWorkspace);
    window.addEventListener("focus", refreshFromWorkspace);

    // Keep other teammates in sync when a channel is connected or removed
    // from another device/session.
    const interval = window.setInterval(() => {
      void refreshFromWorkspace();
    }, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener(CHANNELS_CHANGED_EVENT, refreshFromCache);
      window.removeEventListener("storage", refreshFromCache);
      window.removeEventListener("stone:workspace-changed", refreshFromWorkspace);
      window.removeEventListener("focus", refreshFromWorkspace);
    };
  }, [userId, workspaceId]);

  return channels;
}
