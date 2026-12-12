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

type RoutableWorkspace = {
  id: string;
  name: string;
  kind: "personal" | "shared";
  created_at?: string;
};

/**
 * Slug d'un espace parmi ceux de l'utilisateur. Deux espaces de même nom
 * auraient la même URL : le plus ancien garde le slug simple, les suivants
 * reçoivent le début de leur identifiant.
 */
function workspaceSlug(workspace: RoutableWorkspace, all: readonly RoutableWorkspace[]): string {
  const base = slugifyWorkspaceName(workspace.name);
  const age = (item: RoutableWorkspace) => `${item.created_at ?? ""}|${item.id}`;
  const taken = all.some((other) =>
    other.kind === "shared"
    && other.id !== workspace.id
    && slugifyWorkspaceName(other.name) === base
    && age(other) < age(workspace)
  );
  return taken ? `${base}-${workspace.id.slice(0, 8)}` : base;
}

export function workspaceHomePath(
  workspace: RoutableWorkspace,
  all: readonly RoutableWorkspace[] = []
): string {
  return workspace.kind === "shared" ? `home/${workspaceSlug(workspace, all)}` : "home";
}

export function findWorkspaceBySlug<T extends RoutableWorkspace>(
  all: readonly T[],
  slug: string
): T | undefined {
  return all.find((item) => item.kind === "shared" && workspaceSlug(item, all) === slug);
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
