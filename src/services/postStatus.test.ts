import { describe, expect, it } from "vitest";
import { isPostPosted, type CalendarPost } from "./posts";

const post = (status: CalendarPost["status"], scheduledAt: string) =>
  ({ status, scheduledAt }) as CalendarPost;
const now = new Date("2026-06-15T12:00:00Z");

describe("isPostPosted", () => {
  it("does not show a future server-published post as sent", () => {
    expect(isPostPosted(post("external", "2026-06-16T12:00:00Z"), now)).toBe(false);
    expect(isPostPosted(post("external", "2026-06-14T12:00:00Z"), now)).toBe(true);
    expect(isPostPosted(post("published", "2026-06-16T12:00:00Z"), now)).toBe(true);
    expect(isPostPosted(post("failed", "2026-06-14T12:00:00Z"), now)).toBe(false);
  });
});
