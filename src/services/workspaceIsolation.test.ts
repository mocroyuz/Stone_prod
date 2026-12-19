import { beforeEach, describe, expect, it, vi } from "vitest";
import { writeActiveWorkspaceId } from "../utils/activeWorkspace";
import { clearCache, readCache } from "./channelsCache";
import { readPostingGoal } from "../components/OnboardingModals";
import { fetchYouTubeInsights } from "./youtube";
import {
  canRetryTikTokAvatar,
  getTikTokStatus,
  refreshTikTokCache,
} from "./tiktok";
import { apiRequest } from "./supabase";

vi.mock("./supabase", () => ({ apiRequest: vi.fn() }));
vi.mock("../contexts/UserContext", () => ({ useUser: vi.fn() }));
vi.mock("../contexts/WorkspaceContext", () => ({ useWorkspace: vi.fn() }));

const api = vi.mocked(apiRequest);

describe("TikTok cache isolation between workspaces", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    api.mockReset();
    for (const ws of ["team-a", "team-b", null]) clearCache("member", "tiktok", ws);
  });

  it("writes the response to the workspace that asked, even after a switch", async () => {
    writeActiveWorkspaceId("team-a");
    let resolveStatus: (value: unknown) => void = () => {};
    api.mockReturnValue(new Promise((resolve) => { resolveStatus = resolve; }));

    const pending = refreshTikTokCache("member", { force: true });
    // L'utilisateur passe dans une autre équipe pendant l'attente.
    writeActiveWorkspaceId("team-b");
    resolveStatus({
      connected: true,
      account: { display_name: "Team A account", avatar_url: null },
    });
    await pending;

    expect(readCache("member", "tiktok", "team-a")?.connection.handle).toBe("Team A account");
    expect(readCache("member", "tiktok", "team-b")).toBeNull();
  });

  it("pins the request to the workspace chosen at call time", async () => {
    api.mockResolvedValue({ connected: false, account: null });
    await getTikTokStatus({ force: true, workspaceId: "team-a" });
    expect(api).toHaveBeenCalledWith("/api/tiktok/status?refresh=1", {
      method: "GET",
      headers: { "X-Stone-Workspace-Id": "team-a" },
    });
  });

  it("does not share an in-flight refresh between two workspaces", async () => {
    api.mockResolvedValue({
      connected: true,
      account: { display_name: "someone", avatar_url: null },
    });
    writeActiveWorkspaceId("team-a");
    const a = refreshTikTokCache("member", { force: true });
    const b = refreshTikTokCache("member", { force: true, workspaceId: "team-b" });
    await Promise.all([a, b]);
    expect(api).toHaveBeenCalledTimes(2);
  });

  it("keeps avatar retry cooldowns separate per workspace", () => {
    expect(canRetryTikTokAvatar("member", "team-a")).toBe(true);
    expect(canRetryTikTokAvatar("member", "team-b")).toBe(true);
  });
});

describe("YouTube requests", () => {
  beforeEach(() => api.mockReset());

  it("send the workspace explicitly when the caller provides it", async () => {
    api.mockResolvedValue({ days: [], videos: [], subscribers: 0 });
    await fetchYouTubeInsights("2026-01-01", "2026-01-07", "team-a");
    expect(api).toHaveBeenCalledWith(
      "/api/youtube/insights?start=2026-01-01&end=2026-01-07",
      { method: "GET", headers: { "X-Stone-Workspace-Id": "team-a" } }
    );
  });
});

describe("posting goals", () => {
  beforeEach(() => localStorage.clear());

  it("never fall back to a global value from another workspace", () => {
    localStorage.setItem("stone:posting-goal:youtube", "5");
    localStorage.setItem("stone:posting-goal:team-a:youtube", "3");
    expect(readPostingGoal("youtube", "team-a")).toBe(3);
    expect(readPostingGoal("youtube", "team-b")).toBeNull();
    expect(readPostingGoal("youtube", null)).toBeNull();
  });
});
