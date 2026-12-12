import { beforeEach, describe, expect, it } from "vitest";
import { readActiveWorkspaceId, writeActiveWorkspaceId } from "./activeWorkspace";

const KEY = "stone:active-workspace";

describe("active workspace", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("is not moved by another tab", () => {
    writeActiveWorkspaceId("team-a");
    localStorage.setItem(KEY, "team-b"); // un autre onglet change d'espace
    expect(readActiveWorkspaceId()).toBe("team-a");
  });

  it("starts a new tab on the last used workspace and pins it", () => {
    localStorage.setItem(KEY, "team-a");
    expect(readActiveWorkspaceId()).toBe("team-a");
    localStorage.setItem(KEY, "team-b");
    expect(readActiveWorkspaceId()).toBe("team-a");
  });
});
