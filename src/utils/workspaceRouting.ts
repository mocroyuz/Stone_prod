/**
 * URLs propres à chaque espace partagé.
 * Le slug est dérivé du nom : /home/mon-equipe.
 */
export function slugifyWorkspaceName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "workspace";
}

export function workspaceHomePath(workspace: {
  name: string;
  kind: "personal" | "shared";
}): string {
  return workspace.kind === "shared"
    ? `home/${slugifyWorkspaceName(workspace.name)}`
    : "home";
}

function currentPathname(): string {
  if (typeof window === "undefined") return "/";
  const pathname = window.location.pathname;
  if (pathname !== "/") return pathname;

  // Supporte aussi les anciennes URL en hash pendant leur normalisation.
  const hashRoute = window.location.hash.match(/^#(\/home(?:\/[^?]*)?)/i);
  return hashRoute?.[1] || pathname;
}

export function readWorkspaceSlugFromPath(): string | null {
  const segments = currentPathname().split("/").filter(Boolean);
  if (segments[0]?.toLowerCase() !== "home" || !segments[1]) return null;

  try {
    return decodeURIComponent(segments[1]).toLowerCase();
  } catch {
    return segments[1].toLowerCase();
  }
}

export function isWorkspaceHomeRoot(): boolean {
  const segments = currentPathname().split("/").filter(Boolean);
  return segments.length === 1 && segments[0]?.toLowerCase() === "home";
}
