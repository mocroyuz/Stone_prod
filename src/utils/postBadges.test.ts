import { describe, expect, it } from "vitest";
import { countPostBadges, seenPostBadges, type PostBadge } from "./postBadges";

const channels = [
  { key: "linkedin", network: "linkedin" },
  { key: "youtube:mine", network: "youtube" },
];
const badges: PostBadge[] = [
  { network: "linkedin", channel_key: "linkedin" },
  { network: "youtube", channel_key: "youtube:teammate" },
  { network: "tiktok", channel_key: "tiktok" },
];

describe("post badges", () => {
  it("counts per channel and keeps the ones without a channel", () => {
    expect(countPostBadges(badges, channels)).toEqual({
      byKey: { linkedin: 1, "youtube:mine": 1 },
      orphans: 1,
      total: 3,
    });
  });

  it("clears only the opened channel, or everything on the full calendar", () => {
    expect(seenPostBadges(badges, channels, "linkedin")).toEqual([badges[0]]);
    expect(seenPostBadges(badges, channels, null)).toEqual(badges);
  });
});
