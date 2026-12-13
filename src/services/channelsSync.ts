/**
 * Les comptes connectés appartiennent au workspace, pas au navigateur : on les
 * demande au serveur, pour qu'un membre voie ceux de son équipe sans les avoir
 * connectés lui-même.
 */
import { readActiveWorkspaceId } from "../utils/activeWorkspace";
import {
  CACHE_PROVIDERS,
  clearCache,
  readCache,
  writeCache,
  type CacheProvider,
} from "./channelsCache";
import { getInstagramStatus } from "./instagram";
import { getPinterestStatus } from "./pinterest";
import { getSocialStatus } from "./socialChannels";
import { getThreadsStatus } from "./threads";
import { getTikTokStatus } from "./tiktok";
import { getYouTubeStatus } from "./youtube";

type ChannelStatus = {
  connected: boolean;
  account?: { display_name?: string | null; avatar_url?: string | null } | null;
};

const STATUS: Record<CacheProvider, () => Promise<ChannelStatus>> = {
  tiktok: () => getTikTokStatus(),
  youtube: () => getYouTubeStatus(),
  pinterest: () => getPinterestStatus(),
  instagram: () => getInstagramStatus(),
  threads: () => getThreadsStatus(),
  facebook: () => getSocialStatus("facebook"),
  linkedin: () => getSocialStatus("linkedin"),
  x: () => getSocialStatus("x"),
  bluesky: () => getSocialStatus("bluesky"),
  mastodon: () => getSocialStatus("mastodon"),
};

export async function syncWorkspaceChannels(userId: string, workspaceId: string): Promise<void> {
  await Promise.all(
    CACHE_PROVIDERS.map(async (provider) => {
      const startedAt = Date.now();
      let status: ChannelStatus;
      try {
        status = await STATUS[provider]();
      } catch {
        return; // Panne passagère : on garde ce qu'on sait.
      }
      // Le cache est rangé sous le workspace actif : si on en a changé pendant
      // la requête, cette réponse ne doit pas y être écrite.
      if (readActiveWorkspaceId() !== workspaceId) return;
      const cached = readCache(userId, provider);
      if (cached && cached.savedAt > startedAt) return;

      if (status.connected) {
        writeCache(
          userId,
          {
            connected: true,
            handle: status.account?.display_name ?? undefined,
            avatarUrl: status.account?.avatar_url ?? undefined,
          },
          provider
        );
      } else if (cached) {
        clearCache(userId, provider);
      }
    })
  );
}
