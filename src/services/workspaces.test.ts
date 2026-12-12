import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./supabase";
import { fetchWorkspaces } from "./workspaces";

vi.mock("./supabase", () => ({ apiRequest: vi.fn() }));

describe("fetchWorkspaces", () => {
  beforeEach(() => vi.clearAllMocks());

  it("normalizes split profile names and camel-case avatar URLs for invitation logs", async () => {
    vi.mocked(apiRequest).mockResolvedValue({
      success: true,
      workspaces: [{
        id: "ws-1",
        name: "Équipe",
        kind: "shared",
        owner_id: "owner",
        role: "Owner",
        members: [{
          id: "invitee",
          email: "marie.dupont@example.com",
          name: "marie dupont",
          first_name: "Marie",
          last_name: "Dupont",
          avatarUrl: "https://cdn.example.com/marie.png",
          role: "Editor",
          pending: true,
        }],
      }],
    });

    const [workspace] = await fetchWorkspaces();

    expect(workspace.members[0]).toMatchObject({
      name: "Marie Dupont",
      avatar_url: "https://cdn.example.com/marie.png",
    });
  });
});
