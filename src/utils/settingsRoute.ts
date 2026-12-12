export type SectionKey =
  | "workspace"
  | "profile"
  | "account"
  | "mfa"
  | "appearance"
  | "preferences"
  | "billing"
  | "channels"
  | "integrations"
  | "tags"
  | "savedReplies"
  | "invites"
  | "danger";

const SECTION_SLUGS: Record<SectionKey, string> = {
  workspace: "workspace",
  profile: "profile",
  account: "security",
  mfa: "two-factor",
  appearance: "appearance",
  preferences: "preferences",
  billing: "billing",
  channels: "channels",
  integrations: "integrations",
  tags: "tags",
  savedReplies: "saved-replies",
  invites: "invite",
  danger: "danger-zone",
};

export const settingsPath = (key: SectionKey) =>
  `settings/${SECTION_SLUGS[key]}`;

export function sectionFromSlug(slug?: string | null): SectionKey | undefined {
  // Keep old deep links working while the navigation uses /settings/invite.
  if (slug === "invites") return "invites";
  return (Object.keys(SECTION_SLUGS) as SectionKey[]).find(
    (key) => SECTION_SLUGS[key] === slug
  );
}
