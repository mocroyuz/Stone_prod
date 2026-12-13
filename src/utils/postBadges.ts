/** Une publication ajoutée par un coéquipier et pas encore vue. */
export type PostBadge = { network: string; channel_key: string | null };

export type BadgeChannel = { key: string; network: string | null };

/**
 * Canal de la barre latérale qui porte la pastille : la même clé, sinon le
 * premier canal du même réseau (les clés peuvent différer d'un membre à l'autre).
 */
export function badgeChannelKey(badge: PostBadge, channels: BadgeChannel[]): string | null {
  const match =
    channels.find((channel) => channel.key === badge.channel_key) ??
    channels.find((channel) => channel.network === badge.network);
  return match?.key ?? null;
}

export function countPostBadges(badges: PostBadge[], channels: BadgeChannel[]) {
  const byKey: Record<string, number> = {};
  // Réseau que ce membre n'a pas dans sa barre latérale : compté sur « Publier ».
  let orphans = 0;
  for (const badge of badges) {
    const key = badgeChannelKey(badge, channels);
    if (key === null) orphans += 1;
    else byKey[key] = (byKey[key] ?? 0) + 1;
  }
  return { byKey, orphans, total: badges.length };
}

/** Pastilles vues en ouvrant Publier : un canal précis, ou tout sans canal. */
export function seenPostBadges(
  badges: PostBadge[],
  channels: BadgeChannel[],
  openedChannel: string | null
): PostBadge[] {
  if (openedChannel === null) return badges;
  return badges.filter((badge) => badgeChannelKey(badge, channels) === openedChannel);
}
