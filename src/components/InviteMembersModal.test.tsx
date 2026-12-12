import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import InviteMembersModal, { type WorkspaceMember } from "./InviteMembersModal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const owner: WorkspaceMember = {
  id: "owner",
  name: "Léa Martin",
  email: "lea@stone.app",
  role: "Owner",
  you: true,
};

const knownInvitee: WorkspaceMember = {
  id: "pending-1",
  name: "Marie Dupont",
  email: "marie.dupont@x.com",
  avatar: "https://cdn.example.com/marie.png",
  role: "Editor",
  pending: true,
  invited_at: "2026-12-12T09:59:00.000Z",
};

const unknownInvitee: WorkspaceMember = {
  id: "pending-2",
  name: "jo smith",
  email: "jo.smith@y.com",
  role: "Viewer",
  pending: true,
  invited_at: "2026-12-12T09:58:00.000Z",
};

describe("InviteMembersModal – journal des invitations", () => {
  let host: HTMLElement;
  let root: Root;
  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  const render = (members: WorkspaceMember[], lang: "fr" | "en" = "fr") => {
    act(() =>
      root.render(
        <InviteMembersModal
          open
          onClose={() => {}}
          lang={lang}
          workspace="Équipe"
          workspaceId="ws-1"
          workspaceKind="shared"
          showWorkspaceSetup
          members={members}
          canManageMembers
          onInvite={async () => null}
        />
      )
    );
    return Array.from(document.querySelectorAll<HTMLElement>("[data-invitation-log-item]"));
  };

  it("affiche la photo, le prénom nom et l'email d'une personne invitée qui a un compte", () => {
    const [row] = render([owner, knownInvitee]);
    expect(row).toBeTruthy();
    expect(row.querySelector("img")?.getAttribute("src")).toBe("https://cdn.example.com/marie.png");
    expect(row.querySelector("[data-invitation-name]")?.textContent).toBe("Marie Dupont");
    expect(row.querySelector("[data-invitation-email]")?.textContent).toBe("marie.dupont@x.com");
    expect(row.textContent).toContain("Editor");
  });

  it("n'invente pas de prénom nom pour une adresse sans compte : email seul, initiales en repli", () => {
    const [row] = render([owner, unknownInvitee]);
    expect(row.querySelector("[data-invitation-name]")?.textContent).toBe("jo.smith@y.com");
    expect(row.querySelector("[data-invitation-email]")).toBeNull();
    expect(row.querySelector("img")).toBeNull();
  });

  it("liste les invitations les plus récentes en premier, sans y mettre les membres déjà dans l'équipe", () => {
    const rows = render([owner, unknownInvitee, knownInvitee]);
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector("[data-invitation-email]")?.textContent).toBe("marie.dupont@x.com");
    expect(rows[1].querySelector("[data-invitation-name]")?.textContent).toBe("jo.smith@y.com");
  });
});
