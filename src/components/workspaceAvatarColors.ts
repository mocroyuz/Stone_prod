/**
 * Couleurs pastel stables pour distinguer les espaces partagés sans photo.
 * La teinte dépend de l'identifiant : un même espace garde sa couleur partout.
 */
export function getWorkspaceAvatarColors(workspaceId?: string) {
  const value = workspaceId || "stone-workspace";
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  const hue = ((hash % 360) + 360) % 360;

  return {
    backgroundColor: `hsl(${hue} 78% 91%)`,
    color: `hsl(${hue} 46% 32%)`,
    borderColor: `hsl(${hue} 48% 78%)`,
  };
}
