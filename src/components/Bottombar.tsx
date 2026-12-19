import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { LogOut, Plus, Settings2, Trash2, UserRound, Users, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useDialog } from "../hooks/useDialog";
import { useDismiss } from "../hooks/useDismiss";
import { usePresence } from "../hooks/usePresence";
import NewIdeaModal, { type NewIdeaValues } from "./Newideamodal";
import InviteMembersModal, { type WorkspaceMember } from "./InviteMembersModal";
import WorkspaceSettingsModal from "./WorkspaceSettingsModal";
import WorkspaceNotificationsButton from "./WorkspaceNotificationsButton";
import { getWorkspaceAvatarColors } from "./workspaceAvatarColors";
import { useUser } from "../contexts/UserContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import type { Workspace } from "../services/workspaces";

/* ─────────────────────────────────────────────────────────
 * Language / i18n
 * ───────────────────────────────────────────────────────── */

type Lang = "fr" | "en";

const LANGUAGE_STORAGE_KEY = "stone:language";
const LANGUAGE_CHANGED_EVENT = "stone:language-changed";

function detectLanguage(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "fr" || stored === "en") return stored;
  } catch {
    /* stockage indisponible */
  }
  return "en";
}

function useLanguage(): Lang {
  const [lang, setLang] = useState<Lang>(() => detectLanguage());

  useEffect(() => {
    const refresh = () => setLang(detectLanguage());
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    window.addEventListener("hashchange", refresh);
    window.addEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("hashchange", refresh);
      window.removeEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    };
  }, []);

  return lang;
}

type Copy = {
  quickActionsAria: string;
  collaboratorsLabel: string;
  collaboratorsTitle: string;
  leaveWorkspace: string;
  confirmLeaveWorkspace: (workspaceName: string) => string;
  leaveWorkspaceFailed: string;
  deleteWorkspace: string;
  deleteWorkspaceFailed: string;
  deletingWorkspace: string;
  defaultAddLabel: string;
  closeMenu: string;
  menu: {
    post: { title: string; description: string };
    idea: { title: string; description: string };
  };
};

const COPY: Record<Lang, Copy> = {
  en: {
    quickActionsAria: "Quick actions",
    collaboratorsLabel: "Collaborators",
    collaboratorsTitle: "Collaborators",
    leaveWorkspace: "Leave workspace",
    confirmLeaveWorkspace: (workspaceName) => `Leave “${workspaceName}”? You will lose access to its posts, channels and team members.`,
    leaveWorkspaceFailed: "Could not leave this workspace. Please try again.",
    deleteWorkspace: "Delete workspace",
    deleteWorkspaceFailed: "Could not delete this workspace. Please try again.",
    deletingWorkspace: "Deleting…",
    defaultAddLabel: "New post",
    closeMenu: "Close menu",
    menu: {
      post: {
        title: "Post",
        description: "Publish content on a channel",
      },
      idea: {
        title: "New idea",
        description: "Save a content idea",
      },
    },
  },
  fr: {
    quickActionsAria: "Actions rapides",
    collaboratorsLabel: "Collaborateurs",
    collaboratorsTitle: "Collaborateurs",
    leaveWorkspace: "Quitter l’espace de travail",
    confirmLeaveWorkspace: (workspaceName) => `Quitter « ${workspaceName} » ? Vous perdrez l’accès à ses publications, canaux et collaborateurs.`,
    leaveWorkspaceFailed: "Impossible de quitter cet espace de travail. Réessaie.",
    deleteWorkspace: "Supprimer l’espace de travail",
    deleteWorkspaceFailed: "Impossible de supprimer cet espace de travail. Réessaie.",
    deletingWorkspace: "Suppression…",
    defaultAddLabel: "Nouvelle publication",
    closeMenu: "Fermer le menu",
    menu: {
      post: {
        title: "Publication",
        description: "Publier du contenu sur un canal",
      },
      idea: {
        title: "Nouvelle idée",
        description: "Noter une idée de contenu",
      },
    },
  },
};

/* ─────────────────────────────────────────────────────────
 * Types publics
 * ───────────────────────────────────────────────────────── */

export type BottomBarTab = "collaborators" | "add";

type BottomBarProps = {
  /** Thème. */
  isDark?: boolean;

  /** Onglet actif, piloté par le parent. */
  active?: BottomBarTab | null;

  /** Libellé accessible du bouton de création et de son menu. */
  addLabel?: string;

  /** Décalage à gauche (ex : largeur d'une sidebar). */
  offsetLeft?: number;

  /** Soumission de la modale « Nouvelle idée » (gérée par le BottomBar). */
  onSubmitIdea?: (values: NewIdeaValues) => void | Promise<void>;

  /** Choix « Publication » dans le menu de création. */
  onCreatePost?: () => void;

  /**
   * Fallback : si aucun handler de création n'est fourni,
   * le bouton de création remonte cet id via `onChange("add")`.
   */
  onChange?: (id: BottomBarTab) => void;
};

/* ─────────────────────────────────────────────────────────
 * Icônes
 * ───────────────────────────────────────────────────────── */

const svgProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Icône du panneau collaborateurs. */
// Même pictogramme et mêmes dimensions que l'indicateur Followers de Home.
const CollaboratorsIcon = <Users className="h-4 w-4" aria-hidden="true" />;

const PlusIcon = (
  <svg {...svgProps} width={20} height={20} strokeWidth={2.4}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IdeaIcon = (
  <svg {...svgProps} width={22} height={22}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />
  </svg>
);

const PostIcon = (
  <svg {...svgProps} width={22} height={22}>
    <path d="M6 3h9l5 5v13H6z" />
    <path d="M14 3v6h6M9 13h8M9 17h8" />
  </svg>
);

/* ─────────────────────────────────────────────────────────
 * Keyframes
 * ───────────────────────────────────────────────────────── */

const ANIMATION_KEYFRAMES = `
@keyframes addMenuIn {
  0%   { opacity: 0; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes addItemIn {
  0%   { opacity: 0; transform: translateY(3px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes scrimIn {
  0%   { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes bbBarIn {
  0%   { opacity: 0; transform: translateY(18px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes bbPopIn {
  0%   { opacity: 0; transform: translateY(8px) scale(0.97); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes bbRing {
  0%, 100% { rotate: 0deg; }
  20% { rotate: 14deg; }
  40% { rotate: -11deg; }
  60% { rotate: 7deg; }
  80% { rotate: -4deg; }
}
/* translate / scale / rotate (et non transform) : pas de conflit avec les keyframes. */
.bb-motion {
  transition:
    translate 420ms cubic-bezier(0.25, 1.2, 0.4, 1),
    scale 420ms cubic-bezier(0.25, 1.2, 0.4, 1),
    rotate 460ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 260ms ease-out,
    border-color 260ms ease-out,
    color 260ms ease-out;
}
.bb-bar-in { animation: bbBarIn 560ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.bb-pop {
  transform-origin: bottom left;
  animation: bbPopIn 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
/* Les lignes d'un menu arrivent l'une après l'autre. */
.bb-pop .bb-stagger {
  animation: addItemIn 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 35ms + 40ms);
}
@keyframes bbPopOut {
  to { opacity: 0; transform: translateY(6px) scale(0.98); }
}
@keyframes bbFadeOut {
  to { opacity: 0; }
}
.bb-closing { animation: bbPopOut 180ms cubic-bezier(0.4, 0, 1, 1) both !important; pointer-events: none !important; }
.bb-scrim-closing { animation: bbFadeOut 180ms ease-in both !important; }
.bb-plus-open { rotate: 45deg; }
@media (hover: hover) {
  .bb-btn:hover:not(:disabled) { translate: 0 -2px; scale: 1.04; box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.22); }
  .bb-btn:hover:not(:disabled) .bb-icon { scale: 1.12; }
  .bb-btn:hover:not(:disabled) .bb-plus { rotate: 90deg; }
  .bb-btn:hover:not(:disabled) .bb-plus-open { rotate: 135deg; }
  .bb-btn:hover .bb-bell { animation: bbRing 620ms ease-in-out; }
  .bb-row:hover .bb-row-avatar { scale: 1.08; }
  .bb-row:hover .bb-row-text { translate: 2px 0; }
  .bb-action:hover:not(:disabled) { scale: 1.08; }
  .bb-action:hover .bb-gear { rotate: 60deg; }
}
.bb-btn:active:not(:disabled), .bb-action:active:not(:disabled) {
  translate: 0 0;
  scale: 0.93;
  transition-duration: 90ms;
}
@media (prefers-reduced-motion: reduce) {
  .bb-anim, .bb-bar-in, .bb-pop, .bb-pop .bb-stagger, .bb-bell { animation: none !important; }
  .bb-closing, .bb-scrim-closing { animation: none !important; opacity: 0; }
  .bb-motion { transition: none !important; }
  .bb-btn, .bb-action, .bb-icon, .bb-row-avatar, .bb-row-text {
    translate: none !important;
    scale: 1 !important;
  }
}
`;


/* ─────────────────────────────────────────────────────────
 * Composant
 * ───────────────────────────────────────────────────────── */

// Chaque page monte sa propre barre : l'entrée ne se joue qu'au premier affichage.
let hasBarEntered = false;

export default function BottomBar({
  isDark = false,
  addLabel,
  offsetLeft = 0,
  onSubmitIdea,
  onCreatePost,
  onChange,
}: BottomBarProps) {
  const lang = useLanguage();
  const c = COPY[lang];
  const [playEntrance] = useState(() => !hasBarEntered);
  useEffect(() => { hasBarEntered = true; }, []);
  const { user } = useUser();
  const {
    workspaces,
    activeWorkspace,
    switchWorkspace,
    leaveWorkspace,
    deleteWorkspace,
    createShared,
    removeWorkspaceMember,
    transferOwnership,
    inviteMembers,
    updateMemberRole,
    inviteLink,
    renameActiveWorkspace,
    updateWorkspaceAvatar,
    } = useWorkspace();

  const members = useMemo<WorkspaceMember[]>(() => {
    if (activeWorkspace?.members?.length) {
      return activeWorkspace.members.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email || "",
        avatar: member.avatar_url || undefined,
        role: member.role,
        pending: member.pending,
        invitation_id: member.invitation_id,
        invited_at: member.invited_at,
        you: member.id === user?.id,
      }));
    }
    if (!user) return [];
    const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();
    return [{
      id: user.id,
      name: fullName || user.email.split("@")[0],
      email: user.email,
      avatar: user.avatar_url,
      role: "Owner",
      you: true,
    }];
  }, [activeWorkspace, user]);

  // Dès qu'une team existe, on affiche le sélecteur et on retire le bouton
  // Collaborateurs de la barre inférieure.
  const hasSharedWorkspace = useMemo(
    () => workspaces.some((workspace) => workspace.kind === "shared"),
    [workspaces]
  );

  const canCreateContent = activeWorkspace?.kind !== "shared" || activeWorkspace.role !== "Viewer";
  const resolvedAddLabel = addLabel ?? c.defaultAddLabel;

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isIdeaOpen, setIsIdeaOpen] = useState(false);
  const [isCollaboratorsOpen, setIsCollaboratorsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWorkspaceSetup, setIsWorkspaceSetup] = useState(false);
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [leavingWorkspaceId, setLeavingWorkspaceId] = useState<string | null>(null);
  const [workspacePendingDelete, setWorkspacePendingDelete] = useState<Workspace | null>(null);
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
  const WORKSPACE_SETUP_PENDING_KEY = "stone:pending-workspace-setup";
  // La barre reste au-dessus du voile de la modale (donc nette) pendant
  // l'ouverture et jusqu'à la fin du fondu de fermeture.
  const [isBarRaised, setIsBarRaised] = useState(false);

  const addButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const addItemRef = useRef<HTMLLIElement>(null);
  const workspaceItemRef = useRef<HTMLLIElement>(null);
  const addMenu = usePresence(isAddMenuOpen);
  const workspaceMenu = usePresence(isWorkspaceMenuOpen);

  /** La modale « idée » est toujours disponible via le menu. */
  const hasIdea = canCreateContent;
  const hasMenu = canCreateContent && (hasIdea || Boolean(onCreatePost));

  /* ── Handlers internes ─────────────────────────────────── */

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsAddMenuOpen(false);
    if (restoreFocus) addButtonRef.current?.focus();
  }, []);

  const closeWorkspaceMenu = useCallback(() => setIsWorkspaceMenuOpen(false), []);
  useDismiss(isWorkspaceMenuOpen, workspaceItemRef, closeWorkspaceMenu);
  useDismiss(isAddMenuOpen, addItemRef, closeMenu);

  const handleCollaboratorsClick = useCallback(() => {
    setIsAddMenuOpen(false);
    setIsWorkspaceMenuOpen(false);
    setIsSettingsOpen(false);
    setIsWorkspaceSetup(false);
    setIsCollaboratorsOpen(true);
  }, []);

  const handleCreateWorkspace = useCallback(async () => {
    if (isCreatingWorkspace) return;
    setIsCreatingWorkspace(true);
    setIsWorkspaceMenuOpen(false);
    setIsCollaboratorsOpen(false);
    setIsSettingsOpen(false);
    try {
      const createdWorkspace = await createShared(lang === "fr" ? "Nouvel espace de travail" : "New workspace");
      try { window.sessionStorage.setItem(WORKSPACE_SETUP_PENDING_KEY, createdWorkspace.id); } catch { /* storage unavailable */ }
      window.dispatchEvent(new Event("stone:workspace-setup-pending"));
    } catch (error) {
      console.error("[Stone] Could not create workspace:", error);
      window.alert(lang === "fr"
        ? "Impossible de créer l’espace de travail. Réessaie."
        : "Could not create the workspace. Please try again.");
    } finally {
      setIsCreatingWorkspace(false);
    }
  }, [createShared, isCreatingWorkspace, lang]);

  const closeCollaborators = useCallback(() => {
    setIsCollaboratorsOpen(false);
    setIsWorkspaceSetup(false);
  }, []);

  const handleLeaveWorkspace = useCallback(async (workspace: Workspace) => {
    if (workspace.kind !== "shared" || workspace.role === "Owner") return;
    if (!window.confirm(c.confirmLeaveWorkspace(workspace.name))) return;

    setLeavingWorkspaceId(workspace.id);
    try {
      await leaveWorkspace(workspace.id);
      setIsWorkspaceMenuOpen(false);
    } catch (error) {
      console.error("[Stone] Could not leave workspace:", error);
      window.alert(c.leaveWorkspaceFailed);
    } finally {
      setLeavingWorkspaceId(null);
    }
  }, [c, leaveWorkspace]);

  const handleDeleteWorkspace = useCallback((workspace: Workspace) => {
    if (
      workspace.kind !== "shared" ||
      workspace.role !== "Owner" ||
      workspace.owner_id !== user?.id
    ) return;

    setIsWorkspaceMenuOpen(false);
    setWorkspacePendingDelete(workspace);
  }, [user?.id]);

  const confirmDeleteWorkspace = useCallback(async (workspace: Workspace) => {
    await deleteWorkspace(workspace.id);
    setWorkspacePendingDelete(null);
  }, [deleteWorkspace]);

  const handleAddClick = useCallback(() => {
    if (!canCreateContent) return;
    if (!hasMenu) {
      onChange?.("add");
      return;
    }
    setIsAddMenuOpen((open) => !open);
  }, [canCreateContent, hasMenu, onChange]);

  const handleCreateIdea = useCallback(() => {
    setIsAddMenuOpen(false);
    setIsIdeaOpen(true);
  }, []);

  const closeIdea = useCallback(() => {
    setIsIdeaOpen(false);
    addButtonRef.current?.focus();
  }, []);

  const submitIdea = useCallback(
    async (values: NewIdeaValues) => {
      await onSubmitIdea?.(values);
    },
    [onSubmitIdea]
  );

  const handleCreatePost = useCallback(() => {
    setIsAddMenuOpen(false);
    onCreatePost?.();
  }, [onCreatePost]);

  /** Clavier dans le menu : ↑ ↓ Home End, raccourcis P / I, Tab et Échap. */
  const handleMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]'
        ) ?? []
      );
      if (items.length === 0) return;

      const index = items.indexOf(document.activeElement as HTMLButtonElement);
      const key = event.key;

      if (key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length].focus();
      } else if (key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (key === "Tab") {
        event.preventDefault();
        closeMenu(true);
      } else if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        const k = key.toLowerCase();
        if (k === "i") handleCreateIdea();
        else if (k === "p" && onCreatePost) handleCreatePost();
      }
    },
    [closeMenu, handleCreateIdea, handleCreatePost, onCreatePost]
  );

  useEffect(() => {
    const openPendingWorkspaceSetup = () => {
      let pendingId: string | null = null;
      try { pendingId = window.sessionStorage.getItem(WORKSPACE_SETUP_PENDING_KEY); } catch { /* storage unavailable */ }
      if (!pendingId || activeWorkspace?.id !== pendingId) return;

      try { window.sessionStorage.removeItem(WORKSPACE_SETUP_PENDING_KEY); } catch { /* storage unavailable */ }
      setIsWorkspaceMenuOpen(false);
      setIsSettingsOpen(false);
      setIsWorkspaceSetup(true);
      setIsCollaboratorsOpen(true);
    };

    openPendingWorkspaceSetup();
    window.addEventListener("stone:workspace-setup-pending", openPendingWorkspaceSetup);
    return () => window.removeEventListener("stone:workspace-setup-pending", openPendingWorkspaceSetup);
  }, [activeWorkspace?.id]);

  /* ── Effets ────────────────────────────────────────────── */

  // Menu : focus du premier item + Échap.
  useEffect(() => {
    if (!isAddMenuOpen) return;

    const focusTimer = window.setTimeout(() => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
        ?.focus();
    }, 30);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu(true);
    };

    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isAddMenuOpen, closeMenu]);

  useEffect(() => {
    if (isCollaboratorsOpen || isSettingsOpen) {
      setIsBarRaised(true);
      return;
    }
    const timer = window.setTimeout(() => setIsBarRaised(false), 320);
    return () => window.clearTimeout(timer);
  }, [isCollaboratorsOpen, isSettingsOpen]);

  /* ── Styles dérivés ────────────────────────────────────── */

  const focusRing = [
    "focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-neutral-500 focus-visible:ring-offset-2",
    isDark
      ? "focus-visible:ring-offset-[#1c1c1e]"
      : "focus-visible:ring-offset-[#faf9f6]",
  ].join(" ");

  // L'icône Collaborateurs garde exactement le même aspect, même lorsque
  // la modale est ouverte ou que le bouton reçoit le focus / survol.
  const collaboratorsTone = isDark
    ? "border border-white/10 bg-[#141416] text-neutral-300 hover:border-white/[0.14] hover:bg-white/[0.035] hover:text-neutral-200 hover:shadow-[0_3px_10px_rgba(0,0,0,0.16)]"
    : "border border-black/10 bg-white text-black/70 hover:border-black/[0.12] hover:bg-black/[0.025] hover:text-black/80 hover:shadow-[0_3px_10px_rgba(0,0,0,0.06)]";

  const addTone = isDark
    ? "bg-white text-neutral-900 hover:bg-neutral-200"
    : "bg-black text-white hover:bg-neutral-800";

  const barTone = isDark
    ? "border border-white/10 bg-[#1c1c1e]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_48px_-12px_rgba(0,0,0,0.7)]"
    : "border border-black/[0.06] bg-[#faf9f6]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_48px_-12px_rgba(0,0,0,0.25)]";

  const menuTone = isDark
    ? "border border-white/10 bg-[#1c1c1e]/95 text-neutral-100 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)]"
    : "border border-black/[0.06] bg-white/95 text-neutral-900 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.25)]";

  /* ── Rendu ─────────────────────────────────────────────── */

  return (
    <>
      <style>{ANIMATION_KEYFRAMES}</style>

      {/* Voile derrière le menu */}
      {addMenu.mounted && (
        <div
          aria-hidden
          data-bb-scrim
          onClick={() => closeMenu()}
          className={[
            "bb-anim fixed inset-0 z-20 cursor-pointer backdrop-blur-[3px]",
            "animate-[scrimIn_280ms_ease-out_both]",
            addMenu.closing ? "bb-scrim-closing" : "",
            isDark ? "bg-black/55" : "bg-black/25",
          ].join(" ")}
        />
      )}

      <nav
        aria-label={c.quickActionsAria}
        className={[
          "pointer-events-none fixed bottom-0 right-0 flex justify-center px-4",
          isBarRaised ? "z-[100]" : "z-30",
        ].join(" ")}
        style={{
          left: offsetLeft,
          paddingBottom: "max(16px, env(safe-area-inset-bottom))",
        }}
      >
        <div className="relative">
          <ul
            className={[
              "pointer-events-auto relative flex items-center gap-2 rounded-full p-2",
              "backdrop-blur-xl backdrop-saturate-150",
              playEntrance ? "bb-bar-in" : "",
              barTone,
            ].join(" ")}
          >
            {/* Le sélecteur apparaît dès qu'une team existe, même sans autre membre. */}
            {(hasSharedWorkspace || activeWorkspace?.kind === "shared") && <li ref={workspaceItemRef} className="relative">
              <button
                type="button"
                aria-label={activeWorkspace?.name || (lang === "fr" ? "Changer d’espace de travail" : "Switch workspace")}
                title={activeWorkspace?.name || (lang === "fr" ? "Changer d’espace de travail" : "Switch workspace")}
                aria-haspopup="menu"
                aria-expanded={isWorkspaceMenuOpen}
                onClick={() => {
                  setIsCollaboratorsOpen(false);
                  setIsWorkspaceMenuOpen((open) => !open);
                }}
                className={[
                  "bb-motion bb-btn flex h-12 cursor-pointer items-center justify-center rounded-full border px-2.5 ",
                  focusRing,
                  isDark
                    ? "border-white/10 bg-[#141416] text-neutral-200 hover:bg-white/[0.06]"
                    : "border-black/10 bg-white text-neutral-700 hover:bg-black/[0.03]",
                ].join(" ")}
              >
                <span className="bb-motion bb-icon flex shrink-0 items-center pl-1" aria-hidden="true">
                  {activeWorkspace?.kind === "shared" ? (
                    <span
                      className="grid h-7 w-7 place-items-center overflow-hidden rounded-full border-2 border-white text-white dark:border-[#1c1c1e]"
                      style={!activeWorkspace.avatar_url ? getWorkspaceAvatarColors(activeWorkspace.id) : undefined}
                    >
                      {activeWorkspace.avatar_url ? (
                        <img src={activeWorkspace.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Users className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </span>
                  ) : (
                    <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full border-2 border-white bg-zinc-200 text-zinc-600 dark:border-[#1c1c1e] dark:bg-zinc-700 dark:text-zinc-200">
                      {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <UserRound className="h-4 w-4" strokeWidth={1.7} />
                      )}
                    </span>
                  )}
                </span>
                <span className="ml-2 max-w-[118px] truncate text-[11px] font-medium">
                  {activeWorkspace?.name || (lang === "fr" ? "Espace personnel" : "Personal workspace")}
                </span>

              </button>
              {workspaceMenu.mounted && (
                <div
                  inert={workspaceMenu.closing}
                  role="menu"
                  aria-label={lang === "fr" ? "Espaces de travail" : "Workspaces"}
                  className={[
                    "bb-anim bb-pop pointer-events-auto absolute bottom-full left-0 mb-4 w-[min(300px,calc(100vw-32px))] rounded-[18px] border p-1.5 backdrop-blur-xl",
                    workspaceMenu.closing ? "bb-closing" : "",
                    menuTone,
                  ].join(" ")}
                >
                  {workspaces.map((workspace, index) => (
                    <div
                      key={workspace.id}
                      style={{ "--i": index } as CSSProperties}
                      className={[
                        "bb-row bb-stagger group flex items-center gap-1 rounded-[12px] transition-colors duration-200 ease-out",
                        activeWorkspace?.id === workspace.id
                          ? isDark ? "bg-white/[0.1]" : "bg-black/[0.05]"
                          : isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.035]",
                      ].join(" ")}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        aria-label={workspace.name}
                        aria-current={activeWorkspace?.id === workspace.id ? "page" : undefined}
                        onClick={() => {
                          if (activeWorkspace?.id === workspace.id) return;
                          switchWorkspace(workspace.id);
                          setIsWorkspaceMenuOpen(false);
                        }}
                        className={[
                          "flex min-w-0 flex-1 items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors duration-200 ease-out",
                          activeWorkspace?.id === workspace.id ? "cursor-default" : "cursor-pointer",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "bb-motion bb-row-avatar grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full text-[11px] font-semibold",
                            workspace.kind === "shared" && !workspace.avatar_url
                              ? ""
                              : "bg-gradient-to-br from-zinc-300 to-zinc-500 text-white",
                          ].join(" ")}
                          style={workspace.kind === "shared" && !workspace.avatar_url
                            ? getWorkspaceAvatarColors(workspace.id)
                            : undefined}
                        >
                          {workspace.kind === "shared" ? (
                            workspace.avatar_url ? (
                              <img src={workspace.avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <Users className="h-4 w-4" strokeWidth={2} />
                            )
                          ) : user?.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            (user?.first_name || user?.email || "P").charAt(0).toUpperCase()
                          )}
                        </span>
                        <span className="bb-motion bb-row-text min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-semibold">{workspace.name}</span>
                          <span className={["block text-[10px]", isDark ? "text-zinc-400" : "text-zinc-500"].join(" ")}>
                            {workspace.kind === "personal" ? (lang === "fr" ? "Espace personnel" : "Personal workspace") : (lang === "fr" ? "Espace partagé" : "Shared workspace")}
                          </span>
                        </span>
                      </button>
                      {workspace.kind === "shared" && (
                        <button
                          type="button"
                          role="menuitem"
                          aria-label={(lang === "fr" ? "Paramètres de collaboration" : "Collaboration settings") + ": " + workspace.name}
                          title={lang === "fr" ? "Paramètres" : "Settings"}
                          aria-haspopup="dialog"
                          aria-expanded={isSettingsOpen && activeWorkspace?.id === workspace.id}
                          onClick={() => {
                            switchWorkspace(workspace.id);
                            setIsWorkspaceMenuOpen(false);
                            setIsCollaboratorsOpen(false);
                            setIsSettingsOpen(true);
                          }}
                          className={[
                            "bb-motion bb-action grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[10px]",
                            isDark ? "text-neutral-300 hover:bg-white/[0.08]" : "text-neutral-500 hover:bg-black/[0.05]",
                            focusRing,
                          ].join(" ")}
                        >
                          <Settings2 className="bb-motion bb-gear h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                        </button>
                      )}
                      {workspace.kind === "shared" && workspace.role === "Owner" && workspace.owner_id === user?.id && (
                        <button
                          type="button"
                          role="menuitem"
                          aria-label={`${c.deleteWorkspace}: ${workspace.name}`}
                          title={c.deleteWorkspace}
                          onClick={() => void handleDeleteWorkspace(workspace)}
                          className={[
                            "bb-motion bb-action grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[10px]",
                            "text-rose-500 hover:bg-rose-500/10 hover:text-rose-600",
                            "disabled:cursor-wait disabled:opacity-50",
                            focusRing,
                          ].join(" ")}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                        </button>
                      )}
                      {workspace.kind === "shared" && workspace.role !== "Owner" && (
                        <button
                          type="button"
                          role="menuitem"
                          aria-label={`${c.leaveWorkspace}: ${workspace.name}`}
                          title={c.leaveWorkspace}
                          disabled={leavingWorkspaceId === workspace.id}
                          onClick={() => void handleLeaveWorkspace(workspace)}
                          className={[
                            "bb-motion bb-action grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[10px]",
                            "text-red-500 hover:bg-red-500/10 hover:text-red-600",
                            "disabled:cursor-wait disabled:opacity-50",
                            focusRing,
                          ].join(" ")}
                        >
                          <LogOut className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    aria-label={lang === "fr" ? "Créer un espace de travail" : "Create new workspace"}
                    aria-busy={isCreatingWorkspace}
                    disabled={isCreatingWorkspace}
                    onClick={() => void handleCreateWorkspace()}
                    className={[
                      "mt-1 flex w-full cursor-pointer items-center gap-3 rounded-[12px] border-t px-4 py-2 text-left transition-colors duration-200 ease-out",
                      "disabled:cursor-wait disabled:opacity-60",
                      isDark
                        ? "border-white/10 text-neutral-300 hover:bg-white/[0.06]"
                        : "border-black/10 text-neutral-600 hover:bg-black/[0.035]",
                      focusRing,
                    ].join(" ")}
                  >
                    <span className={[
                      "grid h-7 w-7 shrink-0 place-items-center rounded-full",
                      isDark ? "bg-white/[0.08] text-neutral-200" : "bg-black/[0.045] text-neutral-700",
                    ].join(" ")}>
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="text-[12px] font-semibold">{lang === "fr" ? "Créer un espace de travail" : "Create new workspace"}</span>
                  </button>
                </div>
              )}
            </li>}

            {activeWorkspace?.kind === "shared" && (
              <li>
                <WorkspaceNotificationsButton
                  workspaceId={activeWorkspace.id}
                  isDark={isDark}
                  lang={lang}
                />
              </li>
            )}

            {/* Le bouton Collaborateurs ne reste visible que tant qu'aucune team n'existe. */}
            {!hasSharedWorkspace && (
              <li>
                <button
                  type="button"
                  aria-label={c.collaboratorsLabel}
                  title={c.collaboratorsTitle}
                  aria-haspopup="dialog"
                  aria-expanded={isCollaboratorsOpen}
                  aria-controls="stone-invite-members-dialog"
                  onClick={handleCollaboratorsClick}
                  className={[
                    "bb-motion bb-btn relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full ",
                    focusRing,
                    collaboratorsTone,
                  ].join(" ")}
                >
                  <span className="bb-motion bb-icon flex">{CollaboratorsIcon}</span>
                </button>
              </li>
            )}

            {/* « + » */}
            <li ref={addItemRef}>
              {addMenu.mounted && (
                <div
                  ref={menuRef}
                  inert={addMenu.closing}
                  id="bottombar-add-menu"
                  role="menu"
                  aria-label={resolvedAddLabel}
                  aria-orientation="vertical"
                  onKeyDown={handleMenuKeyDown}
                  className={[
                    "bb-anim pointer-events-auto absolute bottom-full left-0 right-0 mx-auto mb-5 origin-bottom",
                    "w-[min(300px,calc(100vw-32px))] rounded-[22px] p-1.5 backdrop-blur-xl",
                    "animate-[addMenuIn_360ms_cubic-bezier(0.22,1,0.36,1)_both]",
                    addMenu.closing ? "bb-closing" : "",
                    menuTone,
                  ].join(" ")}
                >
                  {onCreatePost && (
                    <MenuItem
                      icon={PostIcon}
                      title={c.menu.post.title}
                      description={c.menu.post.description}
                      shortcut="P"
                      isDark={isDark}
                      delay={30}
                      onClick={handleCreatePost}
                    />
                  )}

                  {hasIdea && (
                    <MenuItem
                      icon={IdeaIcon}
                      title={c.menu.idea.title}
                      description={c.menu.idea.description}
                      shortcut="I"
                      isDark={isDark}
                      delay={70}
                      onClick={handleCreateIdea}
                    />
                  )}
                </div>
              )}
              <button
                ref={addButtonRef}
                type="button"
                aria-label={
                  isAddMenuOpen ? c.closeMenu : resolvedAddLabel
                }
                aria-haspopup={hasMenu ? "menu" : undefined}
                aria-expanded={hasMenu ? isAddMenuOpen : undefined}
                aria-controls={hasMenu ? "bottombar-add-menu" : undefined}
                onClick={handleAddClick}
                disabled={!canCreateContent}
                title={!canCreateContent ? (lang === "fr" ? "Consultation uniquement" : "View only") : resolvedAddLabel}
                className={[
                  "bb-motion bb-btn flex h-12 w-12 cursor-pointer items-center justify-center rounded-full",
                  focusRing,
                  addTone,
                ].join(" ")}
              >
                <span
                  className={[
                    "bb-motion bb-plus flex items-center justify-center",
                    isAddMenuOpen ? "bb-plus-open" : "",
                  ].join(" ")}
                >
                  {PlusIcon}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* Modale « Nouvelle idée » */}
      <NewIdeaModal
        isOpen={isIdeaOpen}
        onClose={closeIdea}
        onSubmit={submitIdea}
        isDark={isDark}
      />
      <InviteMembersModal
        open={isCollaboratorsOpen}
        onClose={closeCollaborators}
        isDark={isDark}
        lang={lang}
        offsetLeft={offsetLeft}
        members={members}
        workspace={activeWorkspace?.name}
        workspaceId={activeWorkspace?.id}
        workspaceKind={activeWorkspace?.kind}
        showWorkspaceSetup={isWorkspaceSetup}
        workspaceAvatarUrl={isWorkspaceSetup ? activeWorkspace?.avatar_url || undefined : undefined}
        onWorkspaceAvatarChange={isWorkspaceSetup && activeWorkspace?.kind === "shared" && (activeWorkspace.role === "Owner" || activeWorkspace.role === "Admin") ? updateWorkspaceAvatar : undefined}
        inviteLink={inviteLink || undefined}
        onInvite={inviteMembers}
        onWorkspaceNameChange={isWorkspaceSetup && (activeWorkspace?.role === "Owner" || activeWorkspace?.role === "Admin") ? renameActiveWorkspace : undefined}
        canManageMembers={activeWorkspace?.role === "Owner" || activeWorkspace?.role === "Admin"}
        canAssignAdmin={activeWorkspace?.role === "Owner"}
        onMemberRoleChange={(member, role) => updateMemberRole({
          id: member.id,
          name: member.name,
          email: member.email || null,
          avatar_url: member.avatar || null,
          role: member.role,
          pending: member.pending,
          invitation_id: member.invitation_id,
        }, role)}
      />
      <DeleteWorkspaceConfirmationModal
        workspace={workspacePendingDelete}
        isDark={isDark}
        lang={lang}
        deletingText={c.deletingWorkspace}
        failureText={c.deleteWorkspaceFailed}
        onClose={() => setWorkspacePendingDelete(null)}
        onConfirm={confirmDeleteWorkspace}
      />
      <WorkspaceSettingsModal
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDark={isDark}
        lang={lang}
        workspaceId={activeWorkspace?.id || ""}
        workspaceName={activeWorkspace?.name || ""}
        workspaceAvatarUrl={activeWorkspace?.avatar_url}
        members={members}
        canManage={activeWorkspace?.role === "Owner" || activeWorkspace?.role === "Admin"}
        canAssignAdmin={activeWorkspace?.role === "Owner"}
        onInviteMembers={() => {
          setIsSettingsOpen(false);
          setIsCollaboratorsOpen(true);
        }}
        onRename={renameActiveWorkspace}
        onAvatarChange={activeWorkspace?.role === "Owner" || activeWorkspace?.role === "Admin" ? updateWorkspaceAvatar : undefined}
        onRemoveMember={removeWorkspaceMember}
        onTransferOwnership={activeWorkspace?.role === "Owner" && activeWorkspace?.owner_id === user?.id ? transferOwnership : undefined}
        canDelete={activeWorkspace?.kind === "shared" && activeWorkspace?.role === "Owner" && activeWorkspace?.owner_id === user?.id}
        onDelete={() => activeWorkspace ? deleteWorkspace(activeWorkspace.id) : Promise.reject(new Error("No active workspace."))}
        onMemberRoleChange={(member, role) => updateMemberRole({
          id: member.id,
          name: member.name,
          email: member.email || null,
          avatar_url: member.avatar || null,
          role: member.role,
          pending: member.pending,
          invitation_id: member.invitation_id,
        }, role)}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────
 * MenuItem
 * ───────────────────────────────────────────────────────── */

type MenuItemProps = {
  icon: ReactNode;
  title: string;
  description: string;
  shortcut?: string;
  isDark: boolean;
  delay: number;
  onClick: () => void;
};

function MenuItem({
  icon,
  title,
  description,
  shortcut,
  isDark,
  delay,
  onClick,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className={[
        "bb-anim bb-motion bb-row group flex w-full cursor-pointer items-center gap-3 rounded-[16px] p-2 text-left",
        "outline-none",
        "animate-[addItemIn_320ms_cubic-bezier(0.4,0,0.2,1)_both]",
        isDark
          ? "hover:bg-white/[0.07] focus-visible:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/25"
          : "hover:bg-black/[0.04] focus-visible:bg-black/[0.05] focus-visible:ring-1 focus-visible:ring-black/20",
      ].join(" ")}
    >
      <span
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px]",
          "bb-motion bb-row-avatar",
          isDark ? "bg-white/10 text-white" : "bg-black/[0.05] text-black",
        ].join(" ")}
      >
        {icon}
      </span>

      <span className="bb-motion bb-row-text min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-tight">
          {title}
        </span>
        <span
          className={[
            "mt-0.5 block truncate text-[13px] leading-tight",
            isDark ? "text-neutral-400" : "text-neutral-500",
          ].join(" ")}
        >
          {description}
        </span>
      </span>

      {shortcut && (
        <kbd
          aria-hidden
          className={[
            "hidden shrink-0 rounded-md border px-1.5 py-0.5 sm:block",
            "font-sans text-[11px] leading-none",
            isDark
              ? "border-white/10 text-neutral-500"
              : "border-black/10 text-neutral-500",
          ].join(" ")}
        >
          {shortcut}
        </kbd>
      )}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────
 * Confirmation de suppression d'un workspace
 * ───────────────────────────────────────────────────────── */

type DeleteWorkspaceConfirmationModalProps = {
  workspace: Workspace | null;
  isDark: boolean;
  lang: Lang;
  deletingText: string;
  failureText: string;
  onClose: () => void;
  onConfirm: (workspace: Workspace) => Promise<void>;
};

function DeleteWorkspaceConfirmationModal({
  workspace,
  isDark,
  lang,
  deletingText,
  failureText,
  onClose,
  onConfirm,
}: DeleteWorkspaceConfirmationModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [confirmation, setConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useDialog({
    open: Boolean(workspace),
    onClose: () => {
      if (!deleting) onClose();
    },
    ref: dialogRef,
  });

  useEffect(() => {
    if (!workspace) return;
    setConfirmation("");
    setError("");
  }, [workspace?.id]);

  if (!workspace) return null;

  const copy = lang === "fr"
    ? {
        title: "Supprimer l’espace de travail",
        prompt: "Pour confirmer, saisissez exactement le nom de cet espace de travail :",
        placeholder: "Nom de l’espace de travail",
        cancel: "Annuler",
        confirm: "Supprimer l’espace de travail",
      }
    : {
        title: "Delete workspace",
        prompt: "To confirm, type the exact name of this workspace:",
        placeholder: "Workspace name",
        cancel: "Cancel",
        confirm: "Delete workspace",
      };

  const matchesWorkspaceName = confirmation.trim() === workspace.name;
  const surface = isDark
    ? "border-white/10 bg-[#151518] text-white"
    : "border-black/[0.07] bg-white text-neutral-900";
  const muted = isDark ? "text-neutral-400" : "text-neutral-500";
  const field = isDark
    ? "border-white/10 bg-white/[0.045] text-white"
    : "border-black/[0.08] bg-[#fafafa] text-neutral-900";

  const submit = async () => {
    if (!matchesWorkspaceName || deleting) return;
    setDeleting(true);
    setError("");
    try {
      await onConfirm(workspace);
    } catch (reason) {
      console.error("[Stone] Could not delete workspace:", reason);
      setError(failureText);
    } finally {
      setDeleting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label={lang === "fr" ? "Fermer" : "Close"}
        onClick={() => {
          if (!deleting) onClose();
        }}
        className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[5px]"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stone-delete-workspace-title"
        tabIndex={-1}
        className={`relative z-10 w-full max-w-[440px] overflow-hidden rounded-[24px] border p-6 shadow-[0_28px_90px_-28px_rgba(0,0,0,.65)] outline-none ${surface}`}
      >
        <div className="flex items-center gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[13px] ${isDark ? "bg-rose-500/10 text-rose-400" : "bg-rose-500/[0.08] text-rose-600"}`}>
            <Trash2 className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="stone-delete-workspace-title" className="text-[16px] font-semibold tracking-[-0.02em]">{copy.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!deleting) onClose();
            }}
            aria-label={lang === "fr" ? "Fermer" : "Close"}
            disabled={deleting}
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${isDark ? "text-neutral-400 hover:bg-white/10 hover:text-white" : "text-neutral-500 hover:bg-black/[0.05] hover:text-black"}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6">
          <label htmlFor="stone-bottom-bar-delete-workspace-name" className={`mb-1.5 block text-[11px] font-semibold ${muted}`}>
            {copy.prompt}
          </label>
          <input
            id="stone-bottom-bar-delete-workspace-name"
            type="text"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder={workspace.name || copy.placeholder}
            autoComplete="off"
            spellCheck={false}
            disabled={deleting}
            className={`h-10 w-full rounded-xl border px-3 text-[12px] outline-none focus-visible:ring-2 disabled:opacity-60 ${field} ${isDark ? "focus-visible:ring-rose-500/25" : "focus-visible:ring-rose-500/20"}`}
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 px-3 py-2 text-[11px] text-rose-500">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="h-9 cursor-pointer rounded-xl border border-black/[0.09] bg-white px-3 text-[12px] font-bold text-neutral-800 transition-colors hover:border-black/[0.14] hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={!matchesWorkspaceName || deleting}
            className="inline-flex h-9 items-center rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-3 text-[12px] font-semibold text-rose-600 transition-colors hover:bg-rose-500/[0.09] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? deletingText : copy.confirm}
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}

