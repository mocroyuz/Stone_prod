import { apiRequest } from "./supabase";
import type { Connection } from "./channelsCache";

export type SocialProvider =
  | "facebook"
  | "linkedin"
  | "x"
  | "bluesky"
  | "mastodon"
  | "google_business";

export type SocialStatus = {
  success?: boolean;
  connected: boolean;
  reconnect_required?: boolean;
  expires_at?: string | null;
  account: {
    display_name?: string | null;
    avatar_url?: string | null;
    account_id?: string | null;
  } | null;
};

const SLUG: Record<SocialProvider, string> = {
  facebook: "facebook",
  linkedin: "linkedin",
  x: "x",
  bluesky: "bluesky",
  mastodon: "mastodon",
  google_business: "google-business",
};

const LABEL: Record<SocialProvider, string> = {
  facebook: "Facebook",
  linkedin: "LinkedIn",
  x: "X",
  bluesky: "Bluesky",
  mastodon: "Mastodon",
  google_business: "Google Business Profile",
};

function toConnection(status: SocialStatus): Connection {
  return {
    connected: Boolean(status.connected && status.account),
    handle: status.account?.display_name || undefined,
    avatarUrl: status.account?.avatar_url || undefined,
    needsReconnect: Boolean(status.reconnect_required),
  };
}

export async function getSocialStatus(provider: SocialProvider): Promise<SocialStatus> {
  return apiRequest<SocialStatus>("/api/" + SLUG[provider] + "/status", { method: "GET" });
}

export async function getSocialConnection(provider: SocialProvider): Promise<Connection> {
  return toConnection(await getSocialStatus(provider));
}

export async function startSocialLogin(
  provider: Exclude<SocialProvider, "bluesky">,
  options?: { instance?: string }
): Promise<void> {
  const data = await apiRequest<{ url?: string }>("/api/" + SLUG[provider] + "/auth/url", {
    method: "POST",
    body: JSON.stringify(options || {}),
  });
  if (!data?.url) throw new Error("The backend did not return a " + LABEL[provider] + " authorization URL.");

  let target: URL;
  try {
    target = new URL(data.url);
  } catch {
    throw new Error("The " + LABEL[provider] + " authorization URL is invalid.");
  }
  if (target.protocol !== "https:") {
    throw new Error("The " + LABEL[provider] + " authorization URL must use HTTPS.");
  }

  const allowed = {
    facebook: ["facebook.com", "www.facebook.com"],
    linkedin: ["linkedin.com", "www.linkedin.com"],
    x: ["x.com", "www.x.com"],
    mastodon: [] as string[],
    google_business: ["accounts.google.com"],
  }[provider];
  if (provider !== "mastodon" && !allowed.includes(target.hostname)) {
    throw new Error("Unexpected authorization host for " + LABEL[provider] + ".");
  }
  window.location.assign(target.toString());
}

export async function connectBluesky(input: {
  identifier: string;
  appPassword: string;
}): Promise<SocialStatus> {
  return apiRequest<SocialStatus>("/api/bluesky/connect", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function disconnectSocial(provider: SocialProvider): Promise<void> {
  await apiRequest("/api/" + SLUG[provider] + "/disconnect", { method: "DELETE" });
}
