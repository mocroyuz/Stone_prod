import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { getWorkspaceAvatarColors } from "./workspaceAvatarColors";
import { createPortal } from "react-dom";
import {
  Camera,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Link2,
  Loader2,
  Lock,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { useDialog } from "../hooks/useDialog";
import Avatar from "./Avatar";
import { invitationIdentity } from "../utils/invitationIdentity";
import type { WorkspaceInviteResult } from "../services/workspaces";

export type InviteRole = "Viewer" | "Editor" | "Admin";
type Lang = "en" | "fr";

export interface WorkspaceMember {
  id: string;
  /** Pseudo affiché dans la liste (à gauche de « Vous »). Sert de nom par défaut à l'espace pour le Owner. */
  name: string;
  email: string;
  avatar?: string;
  role: InviteRole | "Owner";
  pending?: boolean;
  invitation_id?: string;
  invited_at?: string;
  /** Le membre est l'utilisateur connecté. */
  you?: boolean;
}

type InviteMembersModalProps = {
  open: boolean;
  onClose: () => void;
  isDark?: boolean;
  lang?: Lang;
  /** Décalage à gauche (ex : sidebar) : centre la modale sur la même zone que la bottom bar. */
  offsetLeft?: number;
  workspace?: string;
  workspaceId?: string;
  workspaceKind?: "personal" | "shared";
  showWorkspaceSetup?: boolean;
  workspaceAvatarUrl?: string;
  onWorkspaceAvatarChange?: (file: File) => void | Promise<void>;
  members?: WorkspaceMember[];
  inviteLink?: string;
  onInvite?: (emails: string[], role: InviteRole, access: LinkAccess) => void | string | null | WorkspaceInviteResult | Promise<void | string | null | WorkspaceInviteResult>;
  onWorkspaceNameChange?: (name: string) => void | Promise<void>;
  canManageMembers?: boolean;
  canAssignAdmin?: boolean;
  onMemberRoleChange?: (member: WorkspaceMember, role: InviteRole) => void | Promise<void>;
};

const ROLES: { value: InviteRole; description: Record<Lang, string> }[] = [
  { value: "Viewer", description: { en: "Can view and comment on projects", fr: "Peut consulter et commenter les projets" } },
  { value: "Editor", description: { en: "Can create and edit projects", fr: "Peut créer et modifier les projets" } },
  { value: "Admin", description: { en: "Can manage members and workspace settings", fr: "Peut gérer les membres et les paramètres" } },
];

/** Dimensions de la modale (maquette : 611 × 846 px) : largeur réduite à 540 px, hauteur maximale 846 px. */
const MODAL_WIDTH = 540;
const MODAL_HEIGHT = 846;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WORKSPACE_NAME_MAX = 80;
const WORKSPACE_NAME_COUNTER_FROM = 70;

function formatInvitationTimestamp(value: string | undefined, lang: Lang): string {
  if (!value) return lang === "fr" ? "À l’instant" : "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return lang === "fr" ? "À l’instant" : "Just now";
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

type LinkAccess = "anyone" | "invited";

type EmailChip = { id: number; email: string; valid: boolean; role: InviteRole };

const COPY: Record<Lang, {
  title: string;
  subtitle: (workspace: string) => string;
  workspaceNameLabel: string;
  workspaceNamePlaceholder: string;
  workspaceAvatarLabel: string;
  workspaceAvatarDescription: string;
  changeWorkspaceAvatar: string;
  uploadingWorkspaceAvatar: string;
  workspaceAvatarUpdated: string;
  workspaceAvatarFailed: string;
  workspaceAvatarTooLarge: string;
  workspaceAvatarInvalid: string;
  resetName: string;
  nameSaved: string;
  emailLabel: string;
  placeholder: string;
  addHint: string;
  roleLabel: string;
  send: string;
  sending: string;
  members: string;
  sentInvitations: string;
  invitationLog: string;
  awaitingAcceptance: string;
  memberCount: (count: number) => string;
  emptyMembers: string;
  close: string;
  invalid: string;
  duplicate: string;
  sendingUnavailable: string;
  inviteError: string;
  inviteSuccess: string;
  inviteOutcome: (sent: string[], existingMembers: string[], alreadyInvited: string[]) => string;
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
    workspaceAvatarLabel: "Team profile photo",
    workspaceAvatarDescription: "This photo is shared with everyone in the team.",
    changeWorkspaceAvatar: "Change photo",
    uploadingWorkspaceAvatar: "Uploading…",
    workspaceAvatarUpdated: "Team photo updated.",
    workspaceAvatarFailed: "Could not update the team photo. Please try again.",
    workspaceAvatarTooLarge: "Choose an image smaller than 2 MB.",
    workspaceAvatarInvalid: "Use a PNG, JPEG, WebP or GIF image.",
    resetName: "Reset to default name",
    nameSaved: "Name saved",
    emailLabel: "Email",
    placeholder: "name@company.com",
    addHint: "Press Enter or comma to add",
    roleLabel: "Role for new invites",
    send: "Send invite",
    sending: "Sending…",
    members: "Collaborators",
    sentInvitations: "Invitations sent",
    invitationLog: "Invitation activity",
    awaitingAcceptance: "Awaiting acceptance",
    memberCount: (count) => String(count),
    emptyMembers: "No collaborators have been added yet.",
    close: "Close",
    invalid: "Enter a valid email address.",
    duplicate: "This email is already in the list.",
    sendingUnavailable: "Invitation sending is not connected yet.",
    inviteError: "The invitation link could not be created. Please try again.",
    inviteSuccess: "Invitations sent successfully.",
    inviteOutcome: (sent, existingMembers, alreadyInvited) => [
      sent.length ? `Invitations sent to: ${sent.join(", ")}.` : "",
      existingMembers.length ? `Already in this workspace: ${existingMembers.join(", ")}.` : "",
      alreadyInvited.length ? `Already invited: ${alreadyInvited.join(", ")}.` : "",
    ].filter(Boolean).join(" "),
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
    workspaceAvatarLabel: "Photo de profil de l’équipe",
    workspaceAvatarDescription: "Cette photo est visible par tous les membres de l’équipe.",
    changeWorkspaceAvatar: "Modifier la photo",
    uploadingWorkspaceAvatar: "Envoi…",
    workspaceAvatarUpdated: "Photo de l’équipe mise à jour.",
    workspaceAvatarFailed: "Impossible de modifier la photo de l’équipe. Réessayez.",
    workspaceAvatarTooLarge: "Choisissez une image de moins de 2 Mo.",
    workspaceAvatarInvalid: "Utilisez une image PNG, JPEG, WebP ou GIF.",
    resetName: "Rétablir le nom par défaut",
    nameSaved: "Nom enregistré",
    emailLabel: "E-mail",
    placeholder: "nom@entreprise.com",
    addHint: "Appuyez sur Entrée ou une virgule pour ajouter",
    roleLabel: "Rôle des nouveaux invités",
    send: "Inviter",
    sending: "Envoi…",
    members: "Collaborateurs",
    sentInvitations: "Invitations envoyées",
    invitationLog: "Journal des invitations",
    awaitingAcceptance: "En attente",
    memberCount: (count) => String(count),
    emptyMembers: "Aucun collaborateur n’a encore été ajouté.",
    close: "Fermer",
    invalid: "Saisissez une adresse e-mail valide.",
    duplicate: "Cette adresse est déjà dans la liste.",
    sendingUnavailable: "L’envoi des invitations n’est pas encore connecté.",
    inviteError: "Impossible de créer le lien d’invitation. Réessayez.",
    inviteSuccess: "Les invitations ont bien été envoyées.",
    inviteOutcome: (sent, existingMembers, alreadyInvited) => [
      sent.length ? `Invitation envoyée à : ${sent.join(", ")}.` : "",
      existingMembers.length ? `Déjà membre de cet espace : ${existingMembers.join(", ")}.` : "",
      alreadyInvited.length ? `Déjà invité, en attente de réponse : ${alreadyInvited.join(", ")}.` : "",
    ].filter(Boolean).join(" "),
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
    embed: "Code d’intégration",
    embedUnavailable: "Le code d’intégration n’est pas encore disponible.",
    removeEmail: "Retirer",
    addAnother: "Ajouter une adresse…",
    memberRole: (name) => `Rôle de ${name}`,
  },
};

/* -------------------------------------------------------------------------- */
/*  Dropdown : sélecteur personnalisé (remplace les <select> natifs)          */
/* -------------------------------------------------------------------------- */

type DropdownOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
};

type DropdownSize = "lg" | "md" | "sm";

type MenuPosition = {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  above: boolean;
  fixed: boolean;
};

/**
 * Sélecteur accessible (pattern « select-only combobox ») :
 * le focus reste sur le bouton, la liste est pilotée par aria-activedescendant.
 * Le menu est rendu dans le `role="dialog"` le plus proche pour ne pas être
 * rogné par les conteneurs `overflow` de la modale.
 */
function Dropdown<T extends string>({
  id,
  value,
  options,
  onChange,
  isDark,
  size = "md",
}: {
  id: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  isDark: boolean;
  size?: DropdownSize;
}) {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [placement, setPlacement] = useState<{ host: HTMLElement; pos: MenuPosition } | null>(null);

  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  const openMenu = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const commit = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Position du menu (calculée avant le paint pour éviter tout saut visuel).
  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!open || !trigger) {
      setPlacement(null);
      setEntered(false);
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const dialog = trigger.closest<HTMLElement>('[role="dialog"]');
    const host = dialog ?? document.body;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const base = dialog ? dialog.getBoundingClientRect() : { left: 0, top: 0, bottom: vh };
    const gap = 6;
    const margin = 8;
    const width = size === "lg" ? rect.width : Math.min(224, vw - margin * 2);
    const left =
      size === "lg"
        ? rect.left
        : Math.min(Math.max(rect.right - width, margin), vw - width - margin);
    const estimatedHeight = options.length * (size === "lg" ? 40 : 54) + 8;
    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const above = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    setPlacement({
      host,
      pos: {
        left: left - base.left,
        width,
        above,
        fixed: !dialog,
        maxHeight: Math.max(120, above ? spaceAbove : spaceBelow),
        ...(above
          ? { bottom: base.bottom - rect.top + gap }
          : { top: rect.bottom - base.top + gap }),
      },
    });
    const frame = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, [open, size, options.length]);

  // Fermeture : clic à l'extérieur, scroll d'un conteneur, redimensionnement.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScroll = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  // Garde l'option active visible dans les longues listes.
  useEffect(() => {
    if (!open || !placement) return;
    document.getElementById(`${listboxId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, placement, active, listboxId]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => Math.min(options.length - 1, index + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => Math.max(0, index - 1));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        commit(active);
        break;
      case "Escape":
        // Ferme uniquement le menu, pas la modale.
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const sizeClass = {
    lg: "h-11 w-full gap-2.5 rounded-[12px] border px-3.5 text-[14px] font-medium",
    md: "h-9 gap-1.5 rounded-xl border pl-3 pr-2 text-[13px] font-medium",
    sm: "h-6 gap-1 rounded-md pl-2 pr-1 text-[10px] font-semibold",
  }[size];

  const surface =
    size === "sm"
      ? isDark
        ? "bg-white/[0.08] text-zinc-200 hover:bg-white/[0.13]"
        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70"
      : isDark
        ? "border-white/10 bg-white/[0.06] text-zinc-100 hover:bg-white/[0.1]"
        : "border-black/[0.08] bg-white text-zinc-800 shadow-[0_1px_2px_rgba(16,24,40,.04)] hover:bg-zinc-50";

  return (
    <div onClick={(event) => event.stopPropagation()} className={size === "lg" ? "relative w-full" : "relative"}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? `${listboxId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        onKeyUp={(event) => {
          // Évite qu'un Espace relâché ne rouvre le menu qu'on vient de fermer.
          if (event.key === " ") event.preventDefault();
        }}
        onBlur={() => setOpen(false)}
        className={`inline-flex cursor-pointer select-none items-center outline-none transition motion-reduce:transition-none focus-visible:ring-2 ${isDark ? "focus-visible:ring-white/25" : "focus-visible:ring-zinc-400/40"} ${sizeClass} ${surface}`}
      >
        {selected.icon && (
          <span aria-hidden className={`shrink-0 ${muted}`}>
            {selected.icon}
          </span>
        )}
        <span className={size === "lg" ? "min-w-0 flex-1 truncate text-left" : "truncate"}>
          {selected.label}
        </span>
        <ChevronDown
          aria-hidden
          className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} ${muted} ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open &&
        placement &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            // Garde le focus sur le bouton déclencheur.
            onMouseDown={(event) => event.preventDefault()}
            style={{
              position: placement.pos.fixed ? "fixed" : "absolute",
              top: placement.pos.top,
              bottom: placement.pos.bottom,
              left: placement.pos.left,
              width: placement.pos.width,
              maxHeight: placement.pos.maxHeight,
              zIndex: 120,
            }}
            className={`overflow-y-auto rounded-[14px] border p-1 transition duration-150 ease-out motion-reduce:transition-none ${placement.pos.above ? "origin-bottom" : "origin-top"} ${entered
              ? "translate-y-0 scale-100 opacity-100"
              : `${placement.pos.above ? "translate-y-1" : "-translate-y-1"} scale-[.97] opacity-0`} ${isDark
              ? "border-white/10 bg-[#1d1d22] text-zinc-100 shadow-[0_16px_40px_-10px_rgba(0,0,0,.85),0_2px_6px_rgba(0,0,0,.4)]"
              : "border-black/[0.06] bg-white text-zinc-900 shadow-[0_18px_40px_-12px_rgba(16,24,40,.3),0_2px_6px_rgba(16,24,40,.06)]"}`}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <div
                  key={option.value}
                  id={`${listboxId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseMove={() => index !== active && setActive(index)}
                  onClick={() => commit(index)}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-[10px] px-2.5 py-2 transition-colors motion-reduce:transition-none ${index === active
                    ? isDark ? "bg-white/[0.08]" : "bg-black/[0.045]"
                    : ""}`}
                >
                  {option.icon && (
                    <span aria-hidden className={`mt-0.5 shrink-0 ${muted}`}>
                      {option.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] leading-tight ${isSelected ? "font-semibold" : "font-medium"}`}>
                      {option.label}
                    </span>
                    {option.description && (
                      <span className={`mt-0.5 block text-[11.5px] leading-snug ${muted}`}>
                        {option.description}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />}
                </div>
              );
            })}
          </div>,
          placement.host
        )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  InviteMembersModal                                                        */
/* -------------------------------------------------------------------------- */

export default function InviteMembersModal({
  open,
  onClose,
  isDark = false,
  lang = "en",
  workspace,
  workspaceId,
  workspaceKind,
  showWorkspaceSetup = false,
  workspaceAvatarUrl,
  onWorkspaceAvatarChange,
  members: initialMembers = [],
  inviteLink,
  onInvite,
  onWorkspaceNameChange,
  canManageMembers = false,
  canAssignAdmin = false,
  onMemberRoleChange,
}: InviteMembersModalProps) {
  const copy = COPY[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const workspaceNameInputRef = useRef<HTMLInputElement>(null);
  const workspaceAvatarInputRef = useRef<HTMLInputElement>(null);
  // Les invitations envoyées pendant la session s'ajoutent aux membres reçus
  // en props (qui peuvent arriver après coup, ex. profil chargé en différé).
  const [invited, setInvited] = useState<WorkspaceMember[]>([]);
  const [roleOverrides, setRoleOverrides] = useState<Record<string, InviteRole>>({});
  const members = useMemo<WorkspaceMember[]>(() => {
    // Serveur = source prioritaire : dès qu'il renvoie le vrai profil de la
    // personne invitée, il remplace la ligne optimiste créée dans cette session.
    const persistedEmails = new Set(
      initialMembers.map((member) => member.email.trim().toLowerCase()).filter(Boolean)
    );
    const optimisticOnly = invited.filter(
      (member) => !persistedEmails.has(member.email.trim().toLowerCase())
    );
    return [...initialMembers, ...optimisticOnly].map((member) =>
      member.role !== "Owner" && roleOverrides[member.id]
        ? { ...member, role: roleOverrides[member.id] }
        : member
    );
  }, [invited, initialMembers, roleOverrides]);

  // Nom de l'espace de travail.
  // - Valeur par défaut : le nom du Owner, tel qu'affiché à gauche de « Vous » dans la liste.
  // - `null` = jamais modifié : on affiche ce nom. Une chaîne, même vide, est un choix
  //   explicite de l'utilisateur et prime toujours.
  // - Indépendant de la liste des collaborateurs, et sans effet sur le profil du Owner.
  const owner = members.find((member) => member.role === "Owner");
  const ownerName = owner?.name.trim() ?? "";
  const workspaceNameStorageKey = workspaceId
    ? `stone:workspace-name:${workspaceId}`
    : owner?.id ? `stone:workspace-name:${owner.id}` : null;
  const [customWorkspaceName, setCustomWorkspaceName] = useState<string | null>(null);
  const defaultWorkspaceName = workspace?.trim() || ownerName;
  const workspaceName = customWorkspaceName ?? defaultWorkspaceName;
  const canResetWorkspaceName =
    defaultWorkspaceName !== "" && customWorkspaceName !== null && customWorkspaceName !== defaultWorkspaceName;
  const [nameSaved, setNameSaved] = useState(false);
  const [workspaceAvatarUploading, setWorkspaceAvatarUploading] = useState(false);
  const nameSavedTimerRef = useRef<number | undefined>(undefined);

  const [chips, setChips] = useState<EmailChip[]>([]);
  const [draft, setDraft] = useState("");
  const [role] = useState<InviteRole>("Editor");
  const [createdInviteLinks, setCreatedInviteLinks] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | undefined>(undefined);
  const [notice, setNotice] = useState("");
  const [access, setAccess] = useState<LinkAccess>("anyone");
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

  // Nettoyage des minuteries d'indicateurs (coche « enregistré », « copié »).
  useEffect(
    () => () => {
      window.clearTimeout(nameSavedTimerRef.current);
      window.clearTimeout(copiedTimerRef.current);
    },
    []
  );

  // Restaure le nom enregistré dès que le Owner (donc la clé) est connu.
  // Ne dépend pas de `open` : rouvrir la modale ne réinitialise rien.
  useEffect(() => {
    setCustomWorkspaceName(null);
    if (!workspaceNameStorageKey) return;
    try {
      const saved = window.localStorage.getItem(workspaceNameStorageKey);
      if (saved !== null) setCustomWorkspaceName(saved);
    } catch {
      // Le nom reste modifiable pendant la session même sans stockage local.
    }
  }, [workspaceNameStorageKey]);

  const flashNameSaved = () => {
    window.clearTimeout(nameSavedTimerRef.current);
    setNameSaved(true);
    nameSavedTimerRef.current = window.setTimeout(() => setNameSaved(false), 1500);
  };

  const handleWorkspaceNameChange = (value: string) => {
    setCustomWorkspaceName(value);
    if (!workspaceNameStorageKey) return;
    try {
      window.localStorage.setItem(workspaceNameStorageKey, value);
      flashNameSaved();
    } catch {
      // Le champ reste utilisable pendant la session (sans indicateur « enregistré »).
    }
  };

  const handleWorkspaceAvatarSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onWorkspaceAvatarChange) return;

    const acceptedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
    if (!acceptedTypes.includes(file.type)) {
      setNotice(copy.workspaceAvatarInvalid);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNotice(copy.workspaceAvatarTooLarge);
      return;
    }

    setWorkspaceAvatarUploading(true);
    setNotice("");
    try {
      await onWorkspaceAvatarChange(file);
      setNotice(copy.workspaceAvatarUpdated);
    } catch (error) {
      console.error("[Stone] Could not update workspace photo:", error);
      setNotice(copy.workspaceAvatarFailed);
    } finally {
      setWorkspaceAvatarUploading(false);
    }
  };

  const resetWorkspaceName = () => {
    setCustomWorkspaceName(null);
    if (defaultWorkspaceName) void onWorkspaceNameChange?.(defaultWorkspaceName);
    if (!workspaceNameStorageKey) return;
    try {
      window.localStorage.removeItem(workspaceNameStorageKey);
      flashNameSaved();
    } catch {
      // Sans stockage local, le nom par défaut est tout de même rétabli pour la session.
    }
  };

  const addEmails = (raw: string) => {
    const values = [...new Set(raw
      .split(/[\\s,;]+/)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean))];
    if (!values.length) return;

    const currentChips = new Set(chips.map((chip) => chip.email));
    const memberByEmail = new Map(
      members
        .filter((member) => member.email.trim())
        .map((member) => [member.email.trim().toLowerCase(), member])
    );
    const alreadyMembers: string[] = [];
    const alreadyInvited: string[] = [];
    const alreadyInList: string[] = [];
    const additions: EmailChip[] = [];

    values.forEach((email) => {
      const member = memberByEmail.get(email);
      if (member) {
        (member.pending ? alreadyInvited : alreadyMembers).push(email);
      } else if (currentChips.has(email)) {
        alreadyInList.push(email);
      } else {
        currentChips.add(email);
        additions.push({ id: nextId.current++, email, valid: EMAIL_RE.test(email), role });
      }
    });

    if (additions.length) setChips((current) => [...current, ...additions]);
    setDraft("");
    const messages = [
      copy.inviteOutcome([], alreadyMembers, alreadyInvited),
      alreadyInList.length ? copy.duplicate : "",
    ].filter(Boolean);
    setNotice(messages.join(" "));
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
    if (sending) return;

    // Include aussi le texte encore présent dans le champ : l'utilisateur
    // n'est pas obligé de presser Entrée avant de cliquer sur « Inviter ».
    const chipEmails = new Set(chips.map((chip) => chip.email.trim().toLowerCase()));
    const memberByEmail = new Map(
      members
        .filter((member) => member.email.trim())
        .map((member) => [member.email.trim().toLowerCase(), member])
    );
    const draftAlreadyMembers: string[] = [];
    const draftAlreadyInvited: string[] = [];
    const draftChips: EmailChip[] = [];
    draft.split(/[\\s,;]+/).map((value) => value.trim().toLowerCase()).filter(Boolean).forEach((email) => {
      if (chipEmails.has(email)) return;
      const member = memberByEmail.get(email);
      if (member) {
        (member.pending ? draftAlreadyInvited : draftAlreadyMembers).push(email);
        return;
      }
      chipEmails.add(email);
      draftChips.push({ id: nextId.current++, email, valid: EMAIL_RE.test(email), role });
    });

    const allChips = [...chips, ...draftChips];
    if (allChips.length === 0) {
      setDraft("");
      setNotice(copy.inviteOutcome([], draftAlreadyMembers, draftAlreadyInvited));
      return;
    }
    const invalidEmails = allChips.filter((chip) => !chip.valid);
    if (invalidEmails.length > 0) {
      setChips(allChips);
      setDraft("");
      setNotice(copy.invalid);
      return;
    }
    if (!onInvite) {
      setNotice(copy.sendingUnavailable);
      return;
    }

    setSending(true);
    setNotice("");
    try {
      const sentChips = [...allChips];
      const groups = new Map<InviteRole, string[]>();
      sentChips.forEach((chip) => groups.set(chip.role, [...(groups.get(chip.role) || []), chip.email]));
      const links: string[] = [];
      const results: WorkspaceInviteResult["results"] = [];

      for (const [inviteRole, emails] of groups) {
        const response = await onInvite(emails, inviteRole, access);
        if (typeof response === "string" && response) {
          links.push(response);
          emails.forEach((email) => results.push({ email, status: "invited" }));
        } else if (response && typeof response === "object") {
          if (response.inviteUrl) links.push(response.inviteUrl);
          results.push(...response.results);
        } else {
          emails.forEach((email) => results.push({ email, status: "invited" }));
        }
      }

      const sentEmails = results.filter((item) => item.status === "invited").map((item) => item.email);
      const existingMemberEmails = [
        ...draftAlreadyMembers,
        ...results.filter((item) => item.status === "already_member").map((item) => item.email),
      ];
      const alreadyInvitedEmails = [
        ...draftAlreadyInvited,
        ...results.filter((item) => item.status === "already_invited").map((item) => item.email),
      ];

      setCreatedInviteLinks(links);
      // Seuls les nouveaux destinataires sont ajoutés au journal local ;
      // les membres et invitations déjà existants gardent leur entrée actuelle.
      setInvited((current) => {
        const byEmail = new Map(current.map((member) => [member.email.trim().toLowerCase(), member]));
        sentChips
          .filter((chip) => sentEmails.includes(chip.email.trim().toLowerCase()))
          .forEach((chip) => {
            const email = chip.email.trim().toLowerCase();
            if (!byEmail.has(email)) {
              byEmail.set(email, {
                id: `pending-local-${email}`,
                name: email.split("@")[0].replace(/[._-]+/g, " "),
                email,
                avatar: undefined,
                role: chip.role,
                pending: true,
                invited_at: new Date().toISOString(),
              });
            }
          });
        return [...byEmail.values()];
      });

      setChips([]);
      setDraft("");
      setNotice(copy.inviteOutcome(sentEmails, existingMemberEmails, alreadyInvitedEmails) || copy.inviteSuccess);
    } catch (error) {
      console.error("[Stone] Invite collaborators failed:", error);
      setNotice(copy.inviteError);
    } finally {
      setSending(false);
    }
  };

  const copyInviteLink = async () => {
    const linksToCopy = createdInviteLinks.length ? createdInviteLinks.join("\\n") : inviteLink;
    if (!linksToCopy) {
      setNotice(copy.linkUnavailable);
      return;
    }
    try {
      await navigator.clipboard.writeText(linksToCopy);
      setNotice("");
      setCopied(true);
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice(copy.copyFailed);
    }
  };

  const updateMemberRole = async (id: string, next: InviteRole) => {
    if (!canManageMembers) return;
    const member = members.find((item) => item.id === id);
    if (!member) return;
    try {
      await onMemberRoleChange?.(member, next);
      setRoleOverrides((current) => ({ ...current, [id]: next }));
    } catch (error) {
      console.error("[Stone] Could not update workspace member role:", error);
      setNotice(copy.inviteError);
    }
  };

  // Options des sélecteurs.
  const accessOptions: DropdownOption<LinkAccess>[] = [
    { value: "anyone", label: copy.linkAccess.anyone, icon: <Globe className="h-4 w-4" /> },
    { value: "invited", label: copy.linkAccess.invited, icon: <Lock className="h-4 w-4" /> },
  ];
  const roleOptions = useMemo<DropdownOption<InviteRole>[]>(
    () =>
      ROLES.filter((item) => canAssignAdmin || item.value !== "Admin").map((item) => ({
        value: item.value,
        label: item.value,
        description: item.description[lang],
      })),
    [lang, canAssignAdmin]
  );

  const displayName = workspaceName.trim();
  const sentInvitationLogs = useMemo(
    () => members
      .filter((member) => member.pending && Boolean(member.email))
      .sort((a, b) => {
        const aTime = a.invited_at ? Date.parse(a.invited_at) : 0;
        const bTime = b.invited_at ? Date.parse(b.invited_at) : 0;
        return bTime - aTime;
      }),
    [members]
  );
  // Les invitations en attente sont présentées dans le journal dédié ;
  // la liste des collaborateurs ne contient que les personnes ayant rejoint l'espace.
  const visibleWorkspaceMembers = useMemo(
    () => members.filter((member) => !member.pending),
    [members]
  );

  const card = isDark
    ? "bg-[#151519] text-white shadow-[0_2px_6px_rgba(0,0,0,.4),0_30px_80px_-24px_rgba(0,0,0,.85)]"
    : "bg-white text-zinc-900 shadow-[0_2px_6px_rgba(16,24,40,.06),0_30px_80px_-28px_rgba(16,24,40,.35)]";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";
  const success = isDark ? "text-emerald-400" : "text-emerald-600";
  const section = isDark ? "bg-white/[0.04]" : "bg-[#f3f4f6]";
  const divider = isDark ? "border-white/[0.08]" : "border-zinc-200/80";
  const raised = isDark
    ? "bg-white/[0.07] text-white shadow-[0_1px_2px_rgba(0,0,0,.35)]"
    : "bg-white text-zinc-800 shadow-[0_1px_2px_rgba(16,24,40,.07),0_0_0_1px_rgba(16,24,40,.04)]";
  // Style commun à tous les champs de saisie (e-mail, nom de l'espace), focus compris.
  const field = isDark
    ? "border-white/10 bg-white/[0.04] focus-within:border-white/25 focus-within:ring-2 focus-within:ring-white/10"
    : "border-zinc-200 bg-white focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-400/20";

  return (
    <div
      aria-hidden={!open}
      data-motion="refined"
      data-open={open}
      id="stone-invite-members-dialog"
      className="stone-invite-backdrop fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{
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
          tabIndex={-1}
        data-motion="refined"
        data-open={open}
        className="stone-invite-panel relative w-full outline-none"
        style={{ maxWidth: MODAL_WIDTH }}
      >
        <div
          className={`rounded-[26px] p-4 ${card} overflow-y-auto`}
          style={{
            // Hauteur = contenu, plafonnée à la hauteur de la maquette (846 px).
            maxHeight: `min(${MODAL_HEIGHT}px, calc(100dvh - 2rem))`,
          }}
        >
          <>
          {/* En-tête : icône fixe et neutre (jamais modifiée par le nom de l'espace) */}
          <div data-invite-reveal="header" className="flex items-center gap-3">
            <span
              aria-hidden
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border ${isDark
                ? "border-white/10 bg-white/[0.05] text-zinc-300 shadow-[0_1px_2px_rgba(0,0,0,.4)]"
                : "border-black/[0.06] bg-white text-zinc-500 shadow-[0_1px_2px_rgba(16,24,40,.06),0_4px_10px_-6px_rgba(16,24,40,.12)]"}`}
            >
              <Users className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="stone-invite-title" className="truncate font-display text-[21px] font-semibold leading-tight tracking-[-0.02em]">
                {copy.title}
              </h2>
              {displayName && (
                <p className={`mt-0.5 truncate text-[12px] leading-4 ${muted}`}>
                  {copy.subtitle(displayName)}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className={`-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors motion-reduce:transition-none ${muted} ${isDark ? "hover:bg-white/[0.08]" : "hover:bg-black/[0.05]"}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Lien de partage */}
          <div data-invite-reveal="share" className={`mt-6 rounded-[18px] p-3.5 ${section}`}>
            <div className="flex flex-col gap-3 px-0.5">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold leading-tight">{copy.linkTitle}</p>
                <p className={`mt-1 text-[12px] leading-4 ${muted}`}>{copy.linkSubtitle[access]}</p>
              </div>
              <div>
                <label htmlFor="stone-invite-access" className="sr-only">{copy.linkTitle}</label>
                <Dropdown
                  id="stone-invite-access"
                  size="lg"
                  isDark={isDark}
                  value={access}
                  options={accessOptions}
                  onChange={setAccess}
                />
              </div>
            </div>

            <div className={`mt-3 border-t pt-3 ${divider}`}>
              <div className="flex items-center gap-2">
                <div className={`flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] pl-3 pr-1.5 ${raised}`}>
                  <Link2 aria-hidden className={`h-3.5 w-3.5 shrink-0 ${muted}`} />
                  <span className={`min-w-0 flex-1 truncate text-[12px] ${(createdInviteLinks.length || inviteLink) ? "" : muted}`} title={createdInviteLinks.length ? createdInviteLinks.join("\n") : inviteLink || undefined}>
                    {createdInviteLinks.length > 1
                      ? (lang === "fr" ? `${createdInviteLinks.length} liens d’invitation prêts` : `${createdInviteLinks.length} invitation links ready`)
                      : createdInviteLinks[0] ?? inviteLink ?? copy.linkUnavailable}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyInviteLink()}
                    aria-label={copy.copyLink}
                    title={copy.copyLink}
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition motion-reduce:transition-none ${muted} ${isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-zinc-100 hover:text-zinc-800"}`}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {showWorkspaceSetup && workspaceKind === "shared" && (
            <div data-invite-reveal="workspace-avatar" className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={!onWorkspaceAvatarChange || workspaceAvatarUploading}
                onClick={() => workspaceAvatarInputRef.current?.click()}
                aria-label={copy.changeWorkspaceAvatar}
                title={copy.changeWorkspaceAvatar}
                className={`group relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border transition-colors disabled:cursor-default ${divider} ${isDark ? "bg-white/[0.06]" : "bg-zinc-100"}`}
                style={!workspaceAvatarUrl ? getWorkspaceAvatarColors(workspaceId) : undefined}
              >
                {workspaceAvatarUrl ? (
                  <img src={workspaceAvatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Users className="h-6 w-6" strokeWidth={1.7} />
                )}
                {onWorkspaceAvatarChange && (
                  <span className="absolute inset-0 grid place-items-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {workspaceAvatarUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </span>
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold">{copy.workspaceAvatarLabel}</p>
                <p className={`mt-0.5 text-[11px] leading-4 ${muted}`}>{copy.workspaceAvatarDescription}</p>
                {onWorkspaceAvatarChange && (
                  <button
                    type="button"
                    disabled={workspaceAvatarUploading}
                    onClick={() => workspaceAvatarInputRef.current?.click()}
                    className={`mt-1 text-[11px] font-semibold underline underline-offset-4 disabled:opacity-50 ${isDark ? "text-zinc-200" : "text-zinc-700"}`}
                  >
                    {workspaceAvatarUploading ? copy.uploadingWorkspaceAvatar : copy.changeWorkspaceAvatar}
                  </button>
                )}
                <input
                  ref={workspaceAvatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={(event) => void handleWorkspaceAvatarSelection(event)}
                  disabled={!onWorkspaceAvatarChange || workspaceAvatarUploading}
                  tabIndex={-1}
                />
              </div>
            </div>
          )}

          {/* Nom de l'espace de travail : même gabarit que le champ e-mail.
              Cliquer sur le cadre place le curseur dans le champ et sélectionne le nom. */}
          <div data-invite-reveal="workspace-name" className="mt-6">
            <label htmlFor="stone-workspace-name" className="block text-[14px] font-semibold">
              {copy.workspaceNameLabel}
            </label>
            <div
              className={`mt-2 flex min-h-[44px] min-w-0 cursor-text items-center gap-1 rounded-[12px] border p-1.5 transition-colors motion-reduce:transition-none ${field}`}
              onClick={() => workspaceNameInputRef.current?.focus()}
            >
              <input
                id="stone-workspace-name"
                ref={workspaceNameInputRef}
                type="text"
                value={workspaceName}
                onChange={(event) => handleWorkspaceNameChange(event.target.value)}
                  onBlur={() => { if (workspaceName.trim()) void onWorkspaceNameChange?.(workspaceName.trim()); }}
                onFocus={(event) => {
                  // Sélectionne tout le nom : taper remplace directement le pseudo par défaut.
                  const input = event.currentTarget;
                  window.requestAnimationFrame(() => input.select());
                }}
                maxLength={WORKSPACE_NAME_MAX}
                autoComplete="off"
                spellCheck={false}
                placeholder={copy.workspaceNamePlaceholder}
                className="h-8 min-w-0 flex-1 bg-transparent px-1.5 text-[13px] outline-none placeholder:text-zinc-400"
              />
              <div className="flex shrink-0 items-center gap-1 pr-0.5">
                {workspaceName.length >= WORKSPACE_NAME_COUNTER_FROM && (
                  <span className={`text-[11px] tabular-nums ${muted}`}>
                    {workspaceName.length}/{WORKSPACE_NAME_MAX}
                  </span>
                )}
                <Check
                  aria-hidden
                  className={`h-4 w-4 shrink-0 transition-opacity duration-300 motion-reduce:transition-none ${success} ${nameSaved ? "opacity-100" : "opacity-0"}`}
                />
                {canResetWorkspaceName && (
                  <button
                    type="button"
                    onClick={resetWorkspaceName}
                    aria-label={copy.resetName}
                    title={copy.resetName}
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition motion-reduce:transition-none ${muted} ${isDark ? "hover:bg-white/10 hover:text-white" : "hover:bg-zinc-100 hover:text-zinc-800"}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <span role="status" className="sr-only">{nameSaved ? copy.nameSaved : ""}</span>
            </div>
          </div>

          {/* E-mail */}
          <label data-invite-reveal="email-label" htmlFor="stone-invite-email" className="mt-6 block text-[14px] font-semibold">
            {copy.emailLabel}
          </label>
          <div data-invite-reveal="email-form" className="mt-2 flex flex-col gap-2">
            <div
              className={`flex min-h-[44px] min-w-0 flex-1 flex-wrap items-center gap-1.5 rounded-[12px] border p-1.5 transition-colors motion-reduce:transition-none ${field}`}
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
                  {chip.valid && (
                    <div className="relative inline-flex items-center">
                      <label htmlFor={`stone-invite-chip-role-${chip.id}`} className="sr-only">
                        {`${copy.roleLabel}: ${chip.email}`}
                      </label>
                      <Dropdown
                        id={`stone-invite-chip-role-${chip.id}`}
                        size="sm"
                        isDark={isDark}
                        value={chip.role}
                        options={roleOptions}
                        onChange={(nextRole) => {
                          setChips((current) => current.map((item) =>
                            item.id === chip.id ? { ...item, role: nextRole } : item
                          ));
                        }}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    aria-label={`${copy.removeEmail} ${chip.email}`}
                    onClick={() => setChips((current) => current.filter((item) => item.id !== chip.id))}
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-md opacity-70 transition motion-reduce:transition-none hover:bg-black/10 hover:opacity-100"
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

            </div>
            <button
              type="button"
              onClick={() => void send()}
              disabled={sending || (chips.length === 0 && !draft.trim()) || invalidCount > 0}
              className={`flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[12px] px-4 text-[13px] font-semibold shadow-[0_1px_2px_rgba(16,24,40,.25),0_6px_14px_-6px_rgba(16,24,40,.45)] transition duration-200 motion-reduce:transition-none active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 ${isDark
                ? "bg-white text-zinc-900 hover:bg-zinc-200"
                : "bg-[#111c26] text-white hover:bg-[#0a131b]"}`}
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
                  ? `bg-emerald-500/10 ${success}`
                  : isDark ? "bg-white/[0.06] text-zinc-300" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {invalidCount > 0 ? copy.invalid : notice}
            </p>
          )}

          <section data-invite-reveal="invitation-log" className="mt-6">
              <h3 className="flex items-baseline gap-2 text-[14px] font-semibold">
                {copy.invitationLog}
                <span className={`text-[12px] font-normal tabular-nums ${muted}`}>{sentInvitationLogs.length}</span>
              </h3>
              <ul className="mt-2 max-h-[240px] space-y-2 overflow-y-auto">
                {sentInvitationLogs.length === 0 ? (
                  <li className={`rounded-xl border border-dashed px-3 py-4 text-center text-[12px] ${isDark ? "border-white/10 text-zinc-500" : "border-zinc-200 text-zinc-400"}`}>
                    {lang === "fr" ? "Les invitations envoyées apparaîtront ici." : "Invitations you send will appear here."}
                  </li>
                ) : sentInvitationLogs.map((member) => {
                  // Photo de profil + prénom nom + email de la personne invitée.
                  const identity = invitationIdentity(member);
                  const primary = identity.displayName ?? identity.email;
                  return (
                    <li
                      key={member.id}
                      data-invitation-log-item
                      className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-3 ${isDark ? "border-white/[0.08] bg-white/[0.035]" : "border-zinc-200/80 bg-zinc-50/70"}`}
                    >
                      <Avatar
                        name={primary}
                        photoUrl={member.avatar}
                        isDark={isDark}
                        sizeClass="h-10 w-10"
                      />
                      <span className="min-w-0 flex-1">
                        <span data-invitation-name className="block truncate text-[13px] font-semibold leading-tight" title={primary}>
                          {primary}
                        </span>
                        {identity.displayName && (
                          <span data-invitation-email className={`mt-0.5 block truncate text-[12px] leading-tight ${muted}`} title={identity.email}>
                            {identity.email}
                          </span>
                        )}
                        <span className={`mt-1 block truncate text-[11px] ${muted}`}>
                          {member.role} · {formatInvitationTimestamp(member.invited_at, lang)}
                        </span>
                      </span>
                      <span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-medium ${isDark ? "bg-white/[0.07] text-zinc-300" : "bg-white text-zinc-500"}`}>
                        {copy.awaitingAcceptance}
                      </span>
                    </li>
                  );
                })}
              </ul>
          </section>

          {showWorkspaceSetup && (
            <>
              <h3 data-invite-reveal="members-heading" className="mt-6 flex items-baseline gap-2 text-[14px] font-semibold">
                {copy.members}
                <span className={`text-[12px] font-normal tabular-nums ${muted}`}>{visibleWorkspaceMembers.length}</span>
              </h3>
              <ul data-invite-reveal="members-list" className="mt-2 max-h-[240px] overflow-y-auto">
                {visibleWorkspaceMembers.length === 0 ? (
                  <li className={`rounded-xl border border-dashed px-3 py-4 text-center text-[12px] ${isDark ? "border-white/10 text-zinc-500" : "border-zinc-200 text-zinc-400"}`}>
                    {copy.emptyMembers}
                  </li>
                ) : visibleWorkspaceMembers.map((member) => (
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
                    {member.role === "Owner" || !canManageMembers || member.you || (member.role === "Admin" && !canAssignAdmin) ? (
                      <span className="shrink-0 py-1 pl-2 pr-6 text-[13px]">{member.role === "Owner" ? copy.owner : member.role}</span>
                    ) : (
                      <div className="shrink-0">
                        <label htmlFor={`stone-invite-member-${member.id}`} className="sr-only">{copy.memberRole(member.name)}</label>
                        <Dropdown
                          id={`stone-invite-member-${member.id}`}
                          size="md"
                          isDark={isDark}
                          value={member.role}
                          options={roleOptions}
                          onChange={(next) => updateMemberRole(member.id, next)}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}


          </>
        </div>
      </div>
    </div>
  );
}
