import { describe, expect, it } from "vitest";
import { findWorkspaceBySlug, workspaceHomePath } from "./workspaceRouting";

const shared = (id: string, name: string, created_at: string) =>
  ({ id, name, created_at, kind: "shared" as const });

describe("workspace home URLs", () => {
  const first = shared("aaaaaaaa-1", "Nouvel espace", "2026-01-01");
  const second = shared("bbbbbbbb-2", "Nouvel espace", "2026-02-01");
  const personal = { id: "p", name: "Studio", kind: "personal" as const };
  const studio = shared("cccccccc-3", "Studio", "2026-03-01");
  const all = [second, personal, first, studio];

  it("gives two workspaces with the same name two different URLs", () => {
    expect(workspaceHomePath(first, all)).toBe("home/nouvel-espace");
    expect(workspaceHomePath(second, all)).toBe("home/nouvel-espace-bbbbbbbb");
    expect(findWorkspaceBySlug(all, "nouvel-espace")).toBe(first);
    expect(findWorkspaceBySlug(all, "nouvel-espace-bbbbbbbb")).toBe(second);
  });

  it("never resolves a team URL to the personal workspace", () => {
    expect(findWorkspaceBySlug(all, "studio")).toBe(studio);
    expect(workspaceHomePath(personal, all)).toBe("home");
  });
});
