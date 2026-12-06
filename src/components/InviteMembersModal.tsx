import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Link2,
  Loader2,
  Send,
  UserPlus,
  X,
} from "lucide-react";
import { useDialog } from "../hooks/useDialog";

export type InviteRole = "Viewer" | "Editor" | "Admin";
type Lang = "en" | "fr";

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: InviteRole | "Owner";
  pending?: boolean;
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

const ROLE_BADGE: Record<InviteRole | "Owner", string> = {
  Owner: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  Admin: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  Editor: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  Viewer: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type EmailChip = { id: number; email: string; valid: boolean };

const COPY: Record<Lang, {
  title: string;
  subtitle: (workspace: string) => string;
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
}> = {
  en: {
    title: "Invite to workspace",
    subtitle: (workspace) => `Collaborate with your team on ${workspace}.`,
    emailLabel: "Email addresses",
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
  },
  fr: {
    title: "Inviter des collaborateurs",
    subtitle: (workspace) => `Travaillez avec votre équipe sur ${workspace}.`,
    emailLabel: "Adresses e-mail",
    placeholder: "nom@entreprise.com",
    addHint: "Appuyez sur Entrée ou une virgule pour ajouter",
    roleLabel: "Rôle des nouveaux invités",
    send: "Envoyer l’invitation",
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
  },
};

export default function InviteMembersModal({
  open,
  onClose,
  isDark = false,
  lang = "en",
  offsetLeft = 0,
  workspace = "Stone",
  members: initialMembers = [],
  inviteLink,
  onInvite,
}: InviteMembersModalProps) {
  const copy = COPY[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>(initialMembers);
  const [chips, setChips] = useState<EmailChip[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<InviteRole>("Editor");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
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
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  const addEmails = (raw: string) => {
    const values = raw
      .split(/[\\s,;]+/)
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
      setMembers((current) => [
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
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice(lang === "fr" ? "Impossible de copier le lien." : "Could not copy the invite link.");
    }
  };

  const surface = isDark
    ? "border-white/10 bg-[#151519] text-white shadow-[0_30px_90px_-28px_rgba(0,0,0,.8)]"
    : "border-black/[0.07] bg-white text-zinc-900 shadow-[0_30px_90px_-28px_rgba(0,0,0,.28)]";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";
  const field = isDark
    ? "border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus:border-white/25 focus:bg-white/[0.06]"
    : "border-zinc-200 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white";
  const soft = isDark
    ? "border-white/[0.08] bg-white/[0.035] hover:bg-white/[0.07]"
    : "border-zinc-200 bg-zinc-50/70 hover:bg-zinc-100";

  return (
    <div
      aria-hidden={!open}
      id="stone-invite-members-dialog"
      className="stone-invite-backdrop fixed inset-0 z-[90] flex items-end justify-center px-4"
      style={{
        // Collée à la bottom bar : safe-area/16px + barre (64px) + 12px d'écart.
        paddingLeft: `calc(1rem + ${offsetLeft}px)`,
        paddingBottom: "calc(max(16px, env(safe-area-inset-bottom)) + 64px + 12px)",
        opacity: open ? 1 : 0,
        visibility: open ? "visible" : "hidden",
        pointerEvents: open ? "auto" : "none",
        background: isDark ? "rgba(0,0,0,.54)" : "rgba(14,14,18,.28)",
        backdropFilter: open ? "blur(7px)" : "blur(0px)",
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stone-invite-title"
        tabIndex={-1}
        className={`stone-invite-panel relative w-full max-w-[430px] overflow-y-auto rounded-[26px] border p-5 sm:p-6 outline-none ${surface}`}
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0) scale(1)" : "translateY(28px) scale(.96)",
          transformOrigin: "bottom center",
          maxHeight: "calc(100dvh - 112px - max(16px, env(safe-area-inset-bottom)))",
        }}
      >
        <div className="flex items-start gap-3">
          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${soft}`}>
            <UserPlus className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="stone-invite-title" className="text-[16px] font-semibold tracking-tight">
              {copy.title}
            </h2>
            <p className={`mt-1 text-[12px] leading-5 ${muted}`}>
              {copy.subtitle(workspace)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors ${muted} hover:bg-black/[0.06] dark:hover:bg-white/[0.08]`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className={`mt-5 block text-[10px] font-semibold uppercase tracking-[.13em] ${muted}`}>
          {copy.emailLabel}
        </label>
        <div
          className={`mt-2 flex min-h-[48px] flex-wrap items-center gap-1.5 rounded-2xl border p-2 transition-colors ${field}`}
          onClick={() => inputRef.current?.focus()}
        >
          {chips.map((chip) => (
            <span
              key={chip.id}
              title={chip.valid ? chip.email : copy.invalid}
              className={`inline-flex h-7 max-w-full items-center gap-1 rounded-full border pl-2.5 pr-1 text-[11px] ${chip.valid
                ? isDark ? "border-white/10 bg-white/[0.07] text-zinc-200" : "border-zinc-200 bg-white text-zinc-700"
                : "border-rose-300 bg-rose-500/10 text-rose-500"
              }`}
            >
              <span className="max-w-[220px] truncate">{chip.email}</span>
              <button
                type="button"
                aria-label={`Remove ${chip.email}`}
                onClick={() => setChips((current) => current.filter((item) => item.id !== chip.id))}
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full opacity-70 transition hover:bg-black/10 hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleInputKeyDown}
            onBlur={() => draft.trim() && addEmails(draft)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text");
              if (/[\\s,;]/.test(pasted.trim())) {
                event.preventDefault();
                addEmails(pasted);
              }
            }}
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder={chips.length ? (lang === "fr" ? "Ajouter une adresse…" : "Add another…") : copy.placeholder}
            className="h-7 min-w-[145px] flex-1 bg-transparent px-1 text-[12px] outline-none"
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className={`min-w-0 text-[11px] ${muted}`}>
            {invalidCount > 0
              ? copy.invalid
              : chips.length > 0
                ? lang === "fr" ? `${validChips.length} adresse(s) prête(s)` : `${validChips.length} address(es) ready`
                : copy.addHint}
          </p>
          <div className="relative shrink-0">
            <label htmlFor="stone-invite-role" className="sr-only">{copy.roleLabel}</label>
            <select
              id="stone-invite-role"
              value={role}
              onChange={(event) => setRole(event.target.value as InviteRole)}
              className={`h-8 appearance-none rounded-lg border py-1 pl-2.5 pr-7 text-[11px] font-medium outline-none transition focus:ring-2 focus:ring-zinc-400/30 ${field}`}
            >
              {ROLES.map((item) => (
                <option key={item.value} value={item.value}>{item.value}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 opacity-60" />
          </div>
        </div>

        {notice && (
          <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-[11px] ${notice === copy.inviteSuccess
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : isDark ? "bg-white/[0.06] text-zinc-300" : "bg-zinc-100 text-zinc-600"
          }`}>
            {notice}
          </p>
        )}

        <button
          type="button"
          onClick={() => void send()}
          disabled={sending || chips.length === 0 || invalidCount > 0}
          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#171719] px-4 text-[12px] font-semibold text-white transition duration-200 hover:bg-black active:scale-[.985] disabled:cursor-not-allowed disabled:opacity-35 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          {sending ? copy.sending : copy.send}
        </button>

        <div className="mt-5 flex items-center justify-between">
          <span className={`text-[10px] font-semibold uppercase tracking-[.13em] ${muted}`}>
            {copy.members}
          </span>
          <span className={`text-[10px] tabular-nums ${muted}`}>
            {copy.memberCount(members.length)}
          </span>
        </div>
        <ul className="mt-2 max-h-[190px] space-y-1 overflow-y-auto">
          {members.length === 0 ? (
            <li className={`rounded-xl border border-dashed px-3 py-4 text-center text-[11px] ${isDark ? "border-white/10 text-zinc-500" : "border-zinc-200 text-zinc-400"}`}>
              {copy.emptyMembers}
            </li>
          ) : members.map((member) => (
            <li key={member.id} className={`flex items-center gap-2.5 rounded-xl px-2 py-2 ${isDark ? "hover:bg-white/[0.04]" : "hover:bg-zinc-50"}`}>
              {member.avatar ? (
                <img src={member.avatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
              ) : (
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold uppercase ${isDark ? "bg-white/10 text-zinc-300" : "bg-zinc-100 text-zinc-600"}`}>
                  {member.email.slice(0, 1)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium">{member.name}</span>
                <span className={`block truncate text-[10px] ${muted}`}>{member.email}</span>
              </span>
              <span className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium ${ROLE_BADGE[member.role]}`}>
                {member.role === "Owner" ? copy.owner : member.pending ? copy.invited : member.role}
              </span>
            </li>
          ))}
        </ul>

        {inviteLink && (
          <div className={`mt-4 flex items-center gap-2 rounded-xl border p-2 pl-3 ${soft}`}>
            <Link2 className={`h-3.5 w-3.5 shrink-0 ${muted}`} />
            <span className={`min-w-0 flex-1 truncate text-[10px] ${muted}`}>{inviteLink.replace(/^https?:\/\//, "")}</span>
            <button
              type="button"
              onClick={() => void copyInviteLink()}
              className={`flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium transition ${isDark ? "border-white/10 bg-white/[0.06] hover:bg-white/10" : "border-zinc-200 bg-white hover:bg-zinc-50"}`}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
