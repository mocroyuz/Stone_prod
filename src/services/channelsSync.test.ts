import { beforeEach, describe, expect, it, vi } from "vitest";
import { writeActiveWorkspaceId } from "../utils/activeWorkspace";
import { clearCache, readCache, CACHE_PROVIDERS } from "./channelsCache";
import { syncWorkspaceChannels } from "./channelsSync";
import { apiRequest } from "./supabase";

vi.mock("./supabase", () => ({ apiRequest: vi.fn() }));

const api = vi.mocked(apiRequest);

describe("syncWorkspaceChannels", () => {
  beforeEach(() => {
    writeActiveWorkspaceId("team");
    for (const provider of CACHE_PROVIDERS) clearCache("member", provider);
    api.mockReset();
  });

  it("caches only channels returned for the requested team workspace", async () => {
    api.mockResolvedValue({
      success: true,
      workspace_id: "team",
      channels: [
        { key: "facebook", handle: "Team page", avatarUrl: "team.png" },
        { key: "linkedin", handle: "Team profile" },
      ],
    });

    await syncWorkspaceChannels("member", "team");

    expect(api).toHaveBeenCalledWith(
      "/api/workspaces/channels?workspace_id=team",
      { method: "GET" }
    );
    expect(readCache("member", "facebook")?.connection).toMatchObject({
      connected: true,
      handle: "Team page",
      avatarUrl: "team.png",
    });
    expect(readCache("member", "linkedin")?.connection.connected).toBe(true);
    expect(readCache("member", "youtube")).toBeNull();
    // LinkedIn remains memory-only.
    expect(JSON.stringify({ ...localStorage })).not.toContain("linkedin");
  });

  it("rejects a response that claims to belong to another workspace", async () => {
    api.mockResolvedValue({
      success: true,
      workspace_id: "personal",
      channels: [{ key: "facebook", handle: "Personal page" }],
    });

    await syncWorkspaceChannels("member", "team");

    expect(readCache("member", "facebook")).toBeNull();
  });

  it("ignores a response that arrives after switching workspace", async () => {
    api.mockImplementation(async () => {
      writeActiveWorkspaceId("personal");
      return {
        success: true,
        workspace_id: "team",
        channels: [{ key: "facebook", handle: "Team page" }],
      };
    });

    await syncWorkspaceChannels("member", "team");

    expect(readCache("member", "facebook")).toBeNull();
  });
});
