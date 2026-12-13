import { describe, expect, it } from "vitest";
import {
  countOutsideRange,
  firstSeenState,
  isUnseen,
  markAllSeen,
  markSeen,
  mergeSeen,
} from "./teamSeen";

const now = Date.parse("2026-12-15T10:00:00Z");
const change = (id: string, changed_at: string) => ({ id, post_id: `p-${id}`, changed_at });
const recent = change("a", "2026-12-15T08:00:00Z");
const old = change("b", "2026-12-01T08:00:00Z");

describe("team changes seen state", () => {
  it("only treats recent changes as new on the first visit", () => {
    const state = firstSeenState(now);
    expect(isUnseen(recent, state)).toBe(true);
    expect(isUnseen(old, state)).toBe(false);
  });

  it("clears one change at a time, or all of them", () => {
    const later = change("c", "2026-12-15T09:00:00Z");
    const one = markSeen(firstSeenState(now), ["a"]);
    expect(isUnseen(recent, one)).toBe(false);
    expect(isUnseen(later, one)).toBe(true);

    const all = markAllSeen(one, [recent, later]);
    expect(isUnseen(later, all)).toBe(false);
    // Un changement arrivé ensuite redevient nouveau.
    expect(isUnseen(change("d", "2026-12-15T09:30:00Z"), all)).toBe(true);
  });

  it("merges with what the account saw on another device", () => {
    const account = { since: now - 1000, ids: ["x"] };
    // Nouvel appareil : sa date par défaut ne recouvre pas celle du compte.
    const fresh = markSeen(firstSeenState(now + 10 ** 9), ["a"]);
    expect(mergeSeen(fresh, account)).toEqual({ since: now - 1000, ids: ["x", "a"] });
    // Appareil déjà utilisé : on garde la date la plus avancée.
    expect(mergeSeen({ since: now, ids: [] }, account)).toEqual({ since: now, ids: ["x"] });
  });

  it("counts what sits before and after the visible period", () => {
    expect(countOutsideRange([1, 5, 9, 12], 5, 10)).toEqual({ before: 1, after: 1 });
  });
});
