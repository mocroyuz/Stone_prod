/**
 * Workspace actif, propre à chaque onglet.
 *
 * sessionStorage fait foi pour l'onglet courant ; localStorage ne sert qu'à
 * proposer le dernier workspace utilisé à un nouvel onglet. Avec localStorage
 * seul, changer de workspace dans un onglet redirigeait les requêtes (et donc
 * les publications) des autres onglets vers ce workspace.
 */
const KEY = "stone:active-workspace";

export function readActiveWorkspaceId(): string | null {
  try {
    const own = window.sessionStorage.getItem(KEY);
    if (own) return own;
    const last = window.localStorage.getItem(KEY);
    // L'onglet garde ce choix, même si un autre onglet change ensuite.
    if (last) window.sessionStorage.setItem(KEY, last);
    return last;
  } catch {
    return null;
  }
}

export function writeActiveWorkspaceId(id: string | null): void {
  for (const storage of ["sessionStorage", "localStorage"] as const) {
    try {
      if (id) window[storage].setItem(KEY, id);
      else window[storage].removeItem(KEY);
    } catch {
      /* stockage indisponible */
    }
  }
}
