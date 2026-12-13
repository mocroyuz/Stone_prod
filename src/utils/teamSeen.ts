/**
 * Ce qu'un membre a déjà vu des publications ajoutées ou déplacées par son
 * équipe : tout ce qui précède `since`, plus les changements ouverts un par un.
 */
export type SeenState = {
  since: number;
  ids: string[];
  /** `since` n'est que la valeur de première visite : un « vu » déjà enregistré prime. */
  isDefault?: boolean;
};

export type TeamChange = { id: string; post_id: string; changed_at: string };

// À la première visite, seuls les changements récents comptent comme nouveaux.
const FIRST_VISIT_WINDOW_MS = 48 * 60 * 60 * 1000;
const MAX_IDS = 200;

export function firstSeenState(now: number): SeenState {
  return { since: now - FIRST_VISIT_WINDOW_MS, ids: [], isDefault: true };
}

export function isUnseen(change: TeamChange, state: SeenState): boolean {
  return Date.parse(change.changed_at) > state.since && !state.ids.includes(change.id);
}

export function markSeen(state: SeenState, ids: string[]): SeenState {
  const fresh = ids.filter((id) => !state.ids.includes(id));
  if (fresh.length === 0) return state;
  return { ...state, ids: [...state.ids, ...fresh].slice(-MAX_IDS) };
}

/** Réunit le « vu » de cet appareil et celui du compte : rien ne redevient nouveau. */
export function mergeSeen(local: SeenState, remote: SeenState): SeenState {
  return {
    since: local.isDefault ? remote.since : Math.max(local.since, remote.since),
    ids: [...new Set([...remote.ids, ...local.ids])].slice(-MAX_IDS),
  };
}

export function markAllSeen(state: SeenState, changes: TeamChange[]): SeenState {
  const latest = changes.reduce(
    (max, change) => Math.max(max, Date.parse(change.changed_at) || 0),
    state.since
  );
  return { since: latest, ids: [] };
}

/** Combien de jours donnés tombent avant ou après la période affichée. */
export function countOutsideRange(days: number[], start: number, end: number) {
  return {
    before: days.filter((day) => day < start).length,
    after: days.filter((day) => day >= end).length,
  };
}
