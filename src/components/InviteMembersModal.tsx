import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Link2,
  Loader2,
  Users,
  X,
} from "lucide-react";
import { useDialog } from "../hooks/useDialog";
import Avatar from "./Avatar";
import { CalendarPicker } from "./CalendarPicker";

export type InviteRole = "Viewer" | "Editor" | "Admin";
type Lang = "en" | "fr";

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: InviteRole | "Owner";
  pending?: boolean;
  /** Le membre est l'utilisateur connecté. */
  you?: boolean;
  /**
   * Pseudo issu du profil (distinct du nom complet et de l'e-mail).
   * Pour le propriétaire, il sert de nom par défaut à l'espace de travail.
   */
  pseudo?: string;
}

type InviteMembersModalProps = {
  open: boolean;
  onClose: () => void;
  isDark?: boolean;
  lang?: Lang;
  /** Décalage à gauche (ex : sidebar) : centre la modale sur la même zone que la bottom bar. */
  offsetLeft?: number;
  workspace?: string;
  members?: WorkspaceMember[];
  inviteLink?: string;
  onInvite?: (emails: string[], role: InviteRole) => void | Promise<void>;
};

const ROLES: { value: InviteRole; description: Record<Lang, string> }[] = [
  { value: "Viewer", description: { en: "Can view and comment on projects", fr: "Peut consulter et commenter les projets" } },
  { value: "Editor", description: { en: "Can create and edit projects", fr: "Peut créer et modifier les projets" } },
  { value: "Admin", description: { en: "Can manage members and workspace settings", fr: "Peut gérer les membres et les paramètres" } },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type LinkAccess = "anyone" | "invited";

type EmailChip = { id: number; email: string; valid: boolean };

const COPY: Record<Lang, {
  title: string;
  subtitle: (workspace: string) => string;
  workspaceNameLabel: string;
  workspaceNamePlaceholder: string;
  emailLabel: string;
  placeholder: string;
  addHint: string;
  roleLabel: string;
  send: string;
  sending: string;
  members: string;
  memberCount: (count: number) => string;
  emptyMembers: string;
  close: string;
  invalid: string;
  duplicate: string;
  sendingUnavailable: string;
  inviteError: string;
  inviteSuccess: string;
  owner: string;
  invited: string;
  you: string;
  linkTitle: string;
  linkSubtitle: Record<LinkAccess, string>;
  linkAccess: Record<LinkAccess, string>;
  linkUnavailable: string;
  copyLink: string;
  copied: string;
  copyFailed: string;
  schedule: string;
  calendarTitle: string;
  calendarDescription: string;
  closeCalendar: string;
  embed: string;
  embedUnavailable: string;
  removeEmail: string;
  addAnother: string;
  memberRole: (name: string) => string;
}> = {
  en: {
    title: "Invite collaborators",
    subtitle: (workspace) => `Collaborate with your team on ${workspace}.`,
    workspaceNameLabel: "Workspace name",
    workspaceNamePlaceholder: "Name your workspace",
    emailLabel: "Email",
    placeholder: "name@company.com",
    addHint: "Press Enter or comma to add",
    roleLabel: "Role for new invites",
    send: "Send invite",
    sending: "Sending…",
    members: "Collaborators",
    memberCount: (count) => String(count),
    emptyMembers: "No collaborators have been added yet.",
    close: "Close",
    invalid: "Enter a valid email address.",
    duplicate: "This email is already in the list.",
    sendingUnavailable: "Invitation sending is not connected yet.",
    inviteError: "The invitation could not be sent. Please try again.",
    inviteSuccess: "Invitation request sent.",
    owner: "Owner",
    invited: "Invited",
    you: "You",
    linkTitle: "Link to share",
    linkSubtitle: {
      anyone: "Anyone with the link can access",
      invited: "Only invited people can access",
    },
    linkAccess: { anyone: "Anyone with link", invited: "Invited only" },
    linkUnavailable: "Invite link not available yet",
    copyLink: "Copy link",
    copied: "Copied",
    copyFailed: "Could not copy the invite link.",
    schedule: "Open calendar",
    calendarTitle: "Choose a date",
    calendarDescription: "Select a date from the calendar.",
    closeCalendar: "Close calendar",
    embed: "Get embed code",
    embedUnavailable: "Embed code is not available yet.",
    removeEmail: "Remove",
    addAnother: "Add another…",
    memberRole: (name) => `Role of ${name}`,
  },
  fr: {
    title: "Inviter des collaborateurs",
    subtitle: (workspace) => `Travaillez avec votre équipe sur ${workspace}.`,
    workspaceNameLabel: "Nom de l’espace de travail",
    workspaceNamePlaceholder: "Nommer votre espace de travail",
    emailLabel: "E-mail",
    placeholder: "nom@entreprise.com",
    addHint: "Appuyez sur Entrée ou une virgule pour ajouter",
    roleLabel: "Rôle des nouveaux invités",
    send: "Inviter",
    sending: "Envoi…",
    members: "Collaborateurs",
    memberCount: (count) => String(count),
    emptyMembers: "Aucun collaborateur n’a encore été ajouté.",
    close: "Fermer",
    invalid: "Saisissez une adresse e-mail valide.",
    duplicate: "Cette adresse est déjà dans la liste.",
    sendingUnavailable: "L’envoi des invitations n’est pas encore connecté.",
    inviteError: "L’invitation n’a pas pu être envoyée. Réessayez.",
    inviteSuccess: "Demande d’invitation envoyée.",
    owner: "Propriétaire",
    invited: "Invité",
    you: "Vous",
    linkTitle: "Lien de partage",
    linkSubtitle: {
      anyone: "Toute personne ayant le lien peut accéder",
      invited: "Seules les personnes invitées peuvent accéder",
    },
    linkAccess: { anyone: "Toute personne avec le lien", invited: "Invités uniquement" },
    linkUnavailable: "Lien d’invitation pas encore disponible",
    copyLink: "Copier le lien",
    copied: "Copié",
    copyFailed: "Impossible de copier le lien.",
    schedule: "Ouvrir le calendrier",
    calendarTitle: "Choisir une date",
    calendarDescription: "Sélectionnez une date dans le calendrier.",
    closeCalendar: "Fermer le calendrier",
    embed: "Code d’intégration",
    embedUnavailable: "Le code d’intégration n’est pas encore disponible.",
    removeEmail: "Retirer",
    addAnother: "Ajouter une adresse…",
    memberRole: (name) => `Rôle de ${name}`,
  },
};

export default function InviteMembersModal({
  open,
  onClose,
  isDark = false,
  lang = "en",
  offsetLeft = 0,
  members: initialMembers = [],
  inviteLink,
  onInvite,
}: InviteMembersModalProps) {
  const copy = COPY[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Les invitations envoyées pendant la session s'ajoutent aux membres reçus
  // en props (qui peuvent arriver après coup, ex. profil chargé en différé).
  const [invited, setInvited] = useState<WorkspaceMember[]>([]);
  const [roleOverrides, setRoleOverrides] = useState<Record<string, InviteRole>>({});
  const members = useMemo<WorkspaceMember[]>(
    () =>
      [...invited, ...initialMembers].map((member) =>
        member.role !== "Owner" && roleOverrides[member.id]
          ? { ...member, role: roleOverrides[member.id] }
          : member
      ),
    [invited, initialMembers, roleOverrides]
  );

  // Nom de l'espace de travail.
  // - Valeur par défaut : le pseudo du profil du propriétaire (ni nom complet, ni e-mail).
  // - `null` = jamais modifié : on affiche le pseudo. Une chaîne, même vide, est un choix
  //   explicite de l'utilisateur et prime toujours.
  // - Totalement indépendant de la liste des collaborateurs et du profil du propriétaire.
  const owner = members.find((member) => member.role === "Owner");
  const ownerPseudo = owner?.pseudo?.trim() ?? "";
  const workspaceNameStorageKey = owner?.id ? `stone:workspace-name:${owner.id}` : null;
  const [customWorkspaceName, setCustomWorkspaceName] = useState<string | null>(null);
  const workspaceName = customWorkspaceName ?? ownerPseudo;

  const [chips, setChips] = useState<EmailChip[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<InviteRole>("Editor");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [access, setAccess] = useState<LinkAccess>("anyone");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState<Date>(() => new Date());
  const calendarTriggerRef = useRef<HTMLButtonElement>(null);
  const calendarCloseRef = useRef<HTMLButtonElement>(null);
  const calendarWasOpenRef = useRef(false);
  const nextId = useRef(0);

  useDialog({
    open,
    onClose,
    ref: dialogRef as RefObject<HTMLElement | null>,
  });

  useEffect(() => {
    if (!open) return;
    setNotice("");
    setCopied(false);
    setCalendarOpen(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Restaure le nom enregistré dès que le propriétaire (donc la clé) est connu.
  // Ne dépend pas de `open` : rouvrir la modale ne réinitialise rien.
  useEffect(() => {
    if (!workspaceNameStorageKey) return;
    try {
      const saved = window.localStorage.getItem(workspaceNameStorageKey);
      // Si l'utilisateur a déjà saisi quelque chose avant l'arrivée du profil, sa saisie prime.
      if (saved !== null) setCustomWorkspaceName((current) => current ?? saved);
    } catch {
      // Le nom reste modifiable pendant la session même sans stockage local.
    }
  }, [workspaceNameStorageKey]);

  const handleWorkspaceNameChange = (value: string) => {
    setCustomWorkspaceName(value);
    if (!workspaceNameStorageKey) return;
    try {
      window.localStorage.setItem(workspaceNameStorageKey, value);
    } catch {
      // Le champ reste utilisable pendant la session.
    }
  };

  useEffect(() => {
    if (calendarOpen) {
      calendarWasOpenRef.current = true;
      const timer = window.setTimeout(() => calendarCloseRef.current?.focus(), 0);
      return () => window.clearTimeout(timer);
    }
    if (calendarWasOpenRef.current) {
      calendarWasOpenRef.current = false;
      const timer = window.setTimeout(() => calendarTriggerRef.current?.focus(), 0);
      return () => window.clearTimeout(timer);
    }
  }, [calendarOpen]);

  const closeCalendar = () => setCalendarOpen(false);

  const addEmails = (raw: string) => {
    const values = raw
      .split(/[\s,;]+/)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (!values.length) return;

    setChips((current) => {
      const known = new Set([
        ...current.map((chip) => chip.email),
        ...members.map((member) => member.email.toLowerCase()),
      ]);
      const next = [...current];
      values.forEach((email) => {
        if (known.has(email)) return;
        known.add(email);
        next.push({ id: nextId.current++, email, valid: EMAIL_RE.test(email) });
      });
      return next;
    });
    setDraft("");
    setNotice("");
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      if (draft.trim()) addEmails(draft);
      else if (event.key === "Enter") void send();
    } else if (event.key === "Backspace" && !draft && chips.length) {
      setChips((current) => current.slice(0, -1));
    }
  };

  const validChips = chips.filter((chip) => chip.valid);
  const invalidCount = chips.length - validChips.length;

  const send = async () => {
    if (sending || chips.length === 0 || invalidCount > 0) return;
    if (!onInvite) {
      setNotice(copy.sendingUnavailable);
      return;
    }
    setSending(true);
    setNotice("");
    try {
      const emails = validChips.map((chip) => chip.email);
      await onInvite(emails, role);
      setInvited((current) => [
        ...emails.map((email) => ({
          id: `invite-${email}`,
          name: email.split("@")[0].replace(/[._-]+/g, " "),
          email,
          role,
          pending: true,
        })),
        ...current,
      ]);
      setChips([]);
      setNotice(copy.inviteSuccess);
    } catch (error) {
      console.error("[Stone] Invite collaborators failed:", error);
      setNotice(copy.inviteError);
    } finally {
      setSending(false);
    }
  };

  const copyInviteLink = async () => {
    if (!inviteLink) {
      setNotice(copy.linkUnavailable);
      return;
    }
    try {
      await navigator.clipboard.writeText(inviteLink);
      setNotice("");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice(copy.copyFailed);
    }
  };

  const updateMemberRole = (id: string, next: InviteRole) =>
    setRoleOverrides((current) => ({ ...current, [id]: next }));

  const card = isDark
    ? "bg-[#151519] text-white shadow-[0_2px_6px_rgba(0,0,0,.4),0_30px_80px_-24px_rgba(0,0,0,.85)]"
    : "bg-white text-zinc-900 shadow-[0_2px_6px_rgba(16,24,40,.06),0_30px_80px_-28px_rgba(16,24,40,.35)]";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";
  const section = isDark ? "bg-white/[0.04]" : "bg-[#f3f4f6]";
  const divider = isDark ? "border-white/[0.08]" : "border-zinc-200/80";
  const raised = isDark
    ? "bg-white/[0.07] text-white shadow-[0_1px_2px_rgba(0,0,0,.35)]"
    : "bg-white text-zinc-800 shadow-[0_1px_2px_rgba(16,24,40,.07),0_0_0_1px_rgba(16,24,40,.04)]";
  const raisedHover = isDark ? "hover:bg-white/[0.11]" : "hover:bg-zinc-50";
  const field = isDark
    ? "border-white/10 bg-white/[0.04] focus-within:border-white/25"
    : "border-zinc-200 bg-white focus-within:border-zinc-400";

  return (
    <div
      aria-hidden={!open}
      data-motion="refined"
      data-open={open}
      id="stone-invite-members-dialog"
      className="stone-invite-backdrop fixed inset-0 z-[90] flex items-end justify-center px-4"
      style={{
        // Collée à la bottom bar : safe-area/16px + barre (64px) + 6px d'écart.
        paddingLeft: `calc(1rem + ${offsetLeft}px)`,
        paddingBottom: "calc(max(16px, env(safe-area-inset-bottom)) + 64px + 6px)",
        backgroundColor: isDark ? "rgba(0,0,0,.54)" : "rgba(14,14,18,.28)",
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={calendarOpen ? "stone-invite-calendar-title" : "stone-invite-title"}
        tabIndex={-1}
        data-motion="refined"
        data-open={open}
        className="stone-invite-panel relative w-full max-w-[350px] outline-none"
      >
        <div
          className={`rounded-[26px] p-4 ${card} ${calendarOpen ? "flex flex-col overflow-hidden" : "overflow-y-auto"}`}
          style={{
            maxHeight: "calc(100dvh - 106px - max(16px, env(safe-area-inset-bottom)))",
            height: calendarOpen
              ? "min(560px, calc(100dvh - 106px - max(16px, env(safe-area-inset-bottom))))"
              : undefined,
          }}
        >
          {calendarOpen ? (
            <section className="flex min-h-0 flex-1 flex-col" aria-labelledby="stone-invite-calendar-title">
              <header className={`mb-4 flex items-center gap-3 border-b pb-3 ${divider}`}>
                <div className="min-w-0 flex-1">
                  <h2 id="stone-invite-calendar-title" className="text-[17px] font-semibold tracking-[-0.02em]">
                    {copy.calendarTitle}
                  </h2>
                  <p className={`mt-1 text-[12px] ${muted}`}>
                    {copy.calendarDescription}
                  </p>
                  <p className={`mt-1 text-[13px] font-medium ${muted}`}>
                    {calendarDate.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <button
                  ref={calendarCloseRef}
                  type="button"
                  onClick={closeCalendar}
                  aria-label={copy.closeCalendar}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${muted} ${isDark ? "hover:bg-white/[0.08]" : "hover:bg-black/[0.05]"}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <CalendarPicker
                  value={calendarDate}
                  onChange={setCalendarDate}
                  isDark={isDark}
                  variant="expanded"
                />
              </div>

              <button
                type="button"
                onClick={closeCalendar}
                className={`mt-4 flex h-10 w-full items-center justify-center rounded-xl border text-[13px] font-semibold transition ${isDark
                  ? "border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/[0.09]"
                  : "border-black/[0.08] bg-white text-zinc-700 hover:bg-zinc-50"}`}
              >
                {copy.closeCalendar}
              </button>
            </section>
          ) : (
          <>
          {/* En-tête */}
          <div data-invite-reveal="header" className="flex items-center gap-3">
            <span
              aria-hidden
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border ${isDark
                ? "border-white/10 bg-white/[0.05] text-zinc-300 shadow-[0_1px_2px_rgba(0,0,0,.4)]"
                : "border-black/[0.06] bg-white text-zinc-500 shadow-[0_1px_2px_rgba(16,24,40,.06),0_4px_10px_-6px_rgba(16,24,40,.12)]"}`}
            >
              <Users className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <h2 id="stone-invite-title" className="min-w-0 flex-1 truncate font-display text-[21px] font-semibold leading-tight tracking-[-0.02em]">
              {copy.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className={`-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors ${muted} ${isDark ? "hover:bg-white/[0.08]" : "hover:bg-black/[0.05]"}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Lien de partage */}
          <div data-invite-reveal="share" className={`mt-5 rounded-[18px] p-3.5 ${section}`}>
            <div className="flex flex-col gap-3 px-0.5">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold leading-tight">{copy.linkTitle}</p>
                <p className={`mt-1 text-[12px] leading-4 ${muted}`}>{copy.linkSubtitle[access]}</p>
              </div>
              <div className="relative">
                <label htmlFor="stone-invite-access" className="sr-only">{copy.linkTitle}</label>
                <select
                  id="stone-invite-access"
                  value={access}
                  onChange={(event) => setAccess(event.target.value as LinkAccess)}
                  className={[
                    "w-full cursor-pointer appearance-none rounded-xl border py-2.5 pl-4 pr-10 text-[14px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-zinc-400/40",
                    isDark
                      ? "border-white/10 bg-[#242427] text-white hover:bg-[#2b2b2e] focus:border-white/30"
                      : "border-black/10 bg-white text-neutral-900 hover:bg-neutral-50 focus:border-black/30",
                  ].join(" ")}
                  style={{ colorScheme: isDark ? "dark" : "light" }}
                >
                  <option value="anyone">{copy.linkAccess.anyone}</option>
                  <option value="invited">{copy.linkAccess.invited}</option>
                </select>
                <ChevronDown className={`pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${isDark ? "text-neutral-300" : "text-neutral-500"}`} />
              </div>
            </div>

            <div className={`mt-3 border-t pt-3 ${divider}`}>
              <div className="flex items-center gap-2">
                <div className={`flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] pl-3 pr-1.5 ${raised}`}>
                  <Link2 aria-hidden className={`h-3.5 w-3.5 shrink-0 ${muted}`} />
                  <span className={`min-w-0 flex-1 truncate text-[12px] ${inviteLink ? "" : muted}`}>
                    {inviteLink ?? copy.linkUnavailable}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyInviteLink()}
                    aria-label={copy.copyLink}
                    title={copy.copyLink}
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition ${muted} ${isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-zinc-100 hover:text-zinc-800"}`}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  ref={calendarTriggerRef}
                  onClick={() => setCalendarOpen(true)}
                  aria-label={copy.schedule}
                  title={copy.schedule}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-[10px] transition active:scale-[.96] ${raised} ${raisedHover}`}
                >
                  <CalendarDays className={`h-4 w-4 ${muted}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Nom de l'espace de travail : même gabarit que le champ e-mail (label, bordure, hauteur, police) */}
          <div data-invite-reveal="workspace-name" className="mt-6">
            <label htmlFor="stone-workspace-name" className="block text-[14px] font-semibold">
              {copy.workspaceNameLabel}
            </label>
            <div
              className={`mt-2 flex min-h-[44px] min-w-0 items-center rounded-[12px] border p-1.5 transition-colors ${field}`}
            >
              <input
                id="stone-workspace-name"
                type="text"
                value={workspaceName}
                onChange={(event) => handleWorkspaceNameChange(event.target.value)}
                maxLength={120}
                autoComplete="off"
                spellCheck={false}
                placeholder={copy.workspaceNamePlaceholder}
                className="h-8 min-w-0 flex-1 bg-transparent px-1.5 text-[13px] outline-none placeholder:text-zinc-400"
              />
            </div>
          </div>

          {/* E-mail */}
          <label data-invite-reveal="email-label" htmlFor="stone-invite-email" className="mt-6 block text-[14px] font-semibold">
            {copy.emailLabel}
          </label>
          <div data-invite-reveal="email-form" className="mt-2 flex flex-col gap-2">
            <div
              className={`flex min-h-[44px] min-w-0 flex-1 flex-wrap items-center gap-1.5 rounded-[12px] border p-1.5 transition-colors ${field}`}
              onClick={() => inputRef.current?.focus()}
            >
              {chips.map((chip) => (
                <span
                  key={chip.id}
                  title={chip.valid ? chip.email : copy.invalid}
                  className={`inline-flex h-7 max-w-full items-center gap-1 rounded-lg pl-2.5 pr-1 text-[12px] ${chip.valid
                    ? isDark ? "bg-white/[0.08] text-zinc-200" : "bg-zinc-100 text-zinc-600"
                    : "bg-rose-500/10 text-rose-500"
                  }`}
                >
                  <span className="max-w-[130px] truncate">{chip.email}</span>
                  <button
                    type="button"
                    aria-label={`${copy.removeEmail} ${chip.email}`}
                    onClick={() => setChips((current) => current.filter((item) => item.id !== chip.id))}
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-md opacity-70 transition hover:bg-black/10 hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                id="stone-invite-email"
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleInputKeyDown}
                onBlur={() => draft.trim() && addEmails(draft)}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData("text");
                  if (/[\s,;]/.test(pasted.trim())) {
                    event.preventDefault();
                    addEmails(pasted);
                  }
                }}
                type="text"
                inputMode="email"
                autoComplete="off"
                title={copy.addHint}
                placeholder={chips.length ? copy.addAnother : copy.placeholder}
                className="h-7 min-w-[110px] flex-1 bg-transparent px-1.5 text-[13px] outline-none placeholder:text-zinc-400"
              />
              <div className="relative ml-auto shrink-0">
                <label htmlFor="stone-invite-role" className="sr-only">{copy.roleLabel}</label>
                <select
                  id="stone-invite-role"
                  value={role}
                  onChange={(event) => setRole(event.target.value as InviteRole)}
                  className={[
                    "h-8 cursor-pointer appearance-none rounded-lg border px-2.5 pr-7 text-[12px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-zinc-400/40",
                    isDark
                      ? "border-white/10 bg-[#242427] text-zinc-200 hover:bg-[#2b2b2e] focus:border-white/30"
                      : "border-black/[0.08] bg-white text-zinc-700 hover:bg-neutral-50 focus:border-black/25",
                  ].join(" ")}
                  style={{ colorScheme: isDark ? "dark" : "light" }}
                >
                  {ROLES.map((item) => (
                    <option key={item.value} value={item.value}>{item.value}</option>
                  ))}
                </select>
                <ChevronDown className={`pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${muted}`} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => void send()}
              disabled={sending || chips.length === 0 || invalidCount > 0}
              className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[12px] bg-[#111c26] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,.25),0_6px_14px_-6px_rgba(16,24,40,.45)] transition duration-200 hover:bg-[#0a131b] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {sending ? copy.sending : copy.send}
            </button>
          </div>

          {(invalidCount > 0 || notice) && (
            <p
              data-invite-reveal="notice"
              role="status"
              className={`mt-3 rounded-xl px-3 py-2 text-[12px] ${invalidCount > 0
                ? "bg-rose-500/10 text-rose-500"
                : notice === copy.inviteSuccess
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : isDark ? "bg-white/[0.06] text-zinc-300" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {invalidCount > 0 ? copy.invalid : notice}
            </p>
          )}

          {/* Membres */}
          <h3 data-invite-reveal="members-heading" className="mt-6 flex items-baseline gap-2 text-[14px] font-semibold">
            {copy.members}
            <span className={`text-[12px] font-normal tabular-nums ${muted}`}>{members.length}</span>
          </h3>
          <ul data-invite-reveal="members-list" className="mt-2 max-h-[240px] overflow-y-auto">
            {members.length === 0 ? (
              <li className={`rounded-xl border border-dashed px-3 py-4 text-center text-[12px] ${isDark ? "border-white/10 text-zinc-500" : "border-zinc-200 text-zinc-400"}`}>
                {copy.emptyMembers}
              </li>
            ) : members.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-2">
                <Avatar
                  name={member.name}
                  photoUrl={member.avatar}
                  isDark={isDark}
                  sizeClass="h-10 w-10"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[14px] font-medium leading-tight">{member.name}</span>
                    {member.you && (
                      <span className={`shrink-0 text-[12px] font-normal ${muted}`}>{copy.you}</span>
                    )}
                    {member.pending && (
                      <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${isDark ? "bg-white/10 text-zinc-300" : "bg-zinc-100 text-zinc-500"}`}>
                        {copy.invited}
                      </span>
                    )}
                  </span>
                  <span className={`mt-0.5 block truncate text-[12px] leading-tight ${muted}`}>{member.email}</span>
                </span>
                {member.role === "Owner" ? (
                  <span className="shrink-0 py-1 pl-2 pr-6 text-[13px]">{copy.owner}</span>
                ) : (
                  <div className="relative shrink-0">
                    <label htmlFor={`stone-invite-member-${member.id}`} className="sr-only">{copy.memberRole(member.name)}</label>
                    <select
                      id={`stone-invite-member-${member.id}`}
                      value={member.role}
                      onChange={(event) => updateMemberRole(member.id, event.target.value as InviteRole)}
                      className={[
                        "h-9 cursor-pointer appearance-none rounded-xl border px-3 pr-8 text-right text-[13px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-zinc-400/40",
                        isDark
                          ? "border-white/10 bg-[#242427] text-zinc-200 hover:bg-[#2b2b2e] focus:border-white/30"
                          : "border-black/[0.08] bg-white text-zinc-700 hover:bg-neutral-50 focus:border-black/25",
                      ].join(" ")}
                      style={{ colorScheme: isDark ? "dark" : "light" }}
                    >
                      {ROLES.map((item) => (
                        <option key={item.value} value={item.value}>{item.value}</option>
                      ))}
                    </select>
                    <ChevronDown className={`pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${muted}`} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
