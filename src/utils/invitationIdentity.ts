export type InvitationIdentity = {
  /** Prénom + nom du profil Stone, ou `null` si la personne n'en a pas (encore). */
  displayName: string | null;
  email: string;
};

/**
 * Identité à afficher pour une personne invitée.
 *
 * Quand l'adresse n'appartient à aucun compte Stone, le serveur (et la ligne
 * optimiste du modal) fabriquent un « nom » à partir de l'adresse
 * (« marie.dupont@x.com » → « marie dupont »). Ce n'est pas un vrai prénom/nom :
 * on ne l'affiche pas comme tel. Une photo de profil prouve en revanche que le
 * compte existe, donc son nom est toujours réel.
 */
export function invitationIdentity(member: {
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
}): InvitationIdentity {
  const email = (member.email ?? "").trim();
  const name = (member.name ?? "").trim().replace(/\s+/g, " ");
  const derivedFromEmail = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  const isRealName =
    name !== "" &&
    name !== email &&
    (Boolean(member.avatar) || name !== derivedFromEmail);
  return { displayName: isRealName ? name : null, email };
}
