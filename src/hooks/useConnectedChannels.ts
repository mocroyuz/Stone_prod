// src/hooks/useConnectedChannels.ts
import { useEffect, useState } from "react";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { apiRequest } from "../services/supabase";
import {
  CACHE_PROVIDERS,
  CHANNELS_CHANGED_EVENT,
  type CacheProvider,
} from "../services/channelsCache";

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
  workspace_id: string;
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

// Snapshots are keyed only by workspace, never by the member who happens
// to view it. A member's Personal Workspace can never be used as a fallback
// for a Team workspace.
const WORKSPACE_CHANNEL_TTL_MS = 20_000;
const workspaceChannelSnapshots = new Map<string, { channels: ConnectedChannel[]; savedAt: number }>();
const workspaceChannelRequests = new Map<string, Promise<ConnectedChannel[]>>();

async function fetchWorkspaceChannels(
  workspaceId: string,
  force = false
): Promise<ConnectedChannel[]> {
  const cached = workspaceChannelSnapshots.get(workspaceId);
  if (!force && cached && Date.now() - cached.savedAt < WORKSPACE_CHANNEL_TTL_MS) {
    return cached.channels;
  }

  const pending = workspaceChannelRequests.get(workspaceId);
  if (pending) return pending;

  const request = apiRequest<WorkspaceChannelsResponse>(
    `/api/workspaces/channels?workspace_id=${encodeURIComponent(workspaceId)}`,
    { method: "GET" }
  ).then((result) => {
    // Refuse to display anything if the server did not confirm the requested
    // workspace. This guards against accidental personal-workspace fallback.
    if (result.workspace_id !== workspaceId) {
      throw new Error("The returned social channels belong to another workspace.");
    }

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
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id ?? null;
  const [channels, setChannels] = useState<ConnectedChannel[]>([]);

  useEffect(() => {
    let cancelled = false;
    let refreshTimer: number | null = null;

    // Clear the previous workspace immediately. Never show a member's
    // personal channels while the selected Team is loading.
    if (!workspaceId) {
      setChannels([]);
      return;
    }

    const workspaceSnapshot = workspaceChannelSnapshots.get(workspaceId);
    setChannels(workspaceSnapshot?.channels ?? []);

    const refreshFromWorkspace = async (force = false) => {
      try {
        const next = await fetchWorkspaceChannels(workspaceId, force);
        if (!cancelled) setChannels(next);
      } catch (error) {
        // Only a snapshot from this exact workspace is safe to retain.
        if (!cancelled) {
          setChannels(workspaceChannelSnapshots.get(workspaceId)?.channels ?? []);
        }
        console.warn("[Stone] Could not load active workspace social channels:", error);
      }
    };

    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        void refreshFromWorkspace(true);
      }, 200);
    };

    void refreshFromWorkspace(true);

    // Re-fetch authoritative workspace records after a connect/disconnect
    // action, a tab change, or a switch to another workspace.
    window.addEventListener(CHANNELS_CHANGED_EVENT, scheduleRefresh);
    window.addEventListener("storage", scheduleRefresh);
    window.addEventListener("stone:workspace-changed", scheduleRefresh);
    window.addEventListener("focus", scheduleRefresh);

    const interval = window.setInterval(() => {
      void refreshFromWorkspace(true);
    }, 60_000);

    return () => {
      cancelled = true;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      window.clearInterval(interval);
      window.removeEventListener(CHANNELS_CHANGED_EVENT, scheduleRefresh);
      window.removeEventListener("storage", scheduleRefresh);
      window.removeEventListener("stone:workspace-changed", scheduleRefresh);
      window.removeEventListener("focus", scheduleRefresh);
    };
  }, [workspaceId]);

  return channels;
}
