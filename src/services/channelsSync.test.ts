import { beforeEach, describe, expect, it, vi } from "vitest";
import { writeActiveWorkspaceId } from "../utils/activeWorkspace";
import { clearCache, readCache, writeCache, CACHE_PROVIDERS } from "./channelsCache";
import { syncWorkspaceChannels } from "./channelsSync";
import { apiRequest } from "./supabase";

vi.mock("./supabase", () => ({ apiRequest: vi.fn() }));

const api = vi.mocked(apiRequest);
const connected = (name: string) => ({ connected: true, account: { display_name: name } });

describe("syncWorkspaceChannels", () => {
  beforeEach(() => {
    writeActiveWorkspaceId("team");
    for (const provider of CACHE_PROVIDERS) clearCache("member", provider);
    api.mockReset();
  });

  it("shows a member the accounts their team connected, and drops removed ones", async () => {
    writeCache("member", { connected: true, handle: "old" }, "youtube");
    await new Promise((resolve) => setTimeout(resolve, 2));
    api.mockImplementation(async (path: string) =>
      path === "/api/facebook/status" || path === "/api/linkedin/status"
        ? connected("Team page")
        : { connected: false }
    );
    await syncWorkspaceChannels("member", "team");
    expect(readCache("member", "facebook")?.connection.handle).toBe("Team page");
    expect(readCache("member", "linkedin")?.connection.handle).toBe("Team page");
    expect(readCache("member", "youtube")).toBeNull();
    // LinkedIn n'est jamais gardé dans le stockage du navigateur.
    expect(JSON.stringify({ ...localStorage })).not.toContain("linkedin");
  });

  it("ignores answers that arrive after switching workspace", async () => {
    api.mockImplementation(async () => {
      writeActiveWorkspaceId("other");
      return connected("Team page");
    });
    await syncWorkspaceChannels("member", "team");
    expect(readCache("member", "facebook")).toBeNull();
  });
});
