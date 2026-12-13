import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { Camera, Check, ChevronDown, Crown, Settings2, Trash2, Users, X } from "lucide-react";
import { useDialog } from "../hooks/useDialog";
import Avatar from "./Avatar";
import { getWorkspaceAvatarColors } from "./workspaceAvatarColors";
import type { WorkspaceMember, InviteRole } from "./InviteMembersModal";

type Lang = "fr" | "en";

type Props = {
  open: boolean;
  onClose: () => void;
  isDark?: boolean;
  lang?: Lang;
  workspaceId: string;
  workspaceName: string;
  workspaceAvatarUrl?: string | null;
  members: WorkspaceMember[];
  canManage: boolean;
  canAssignAdmin: boolean;
  onInviteMembers: () => void;
  onRename: (name: string) => Promise<void>;
  onAvatarChange?: (file: File) => void | Promise<void>;
  onMemberRoleChange: (member: WorkspaceMember, role: InviteRole) => Promise<void>;
  onRemoveMember?: (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id" | "email">) => Promise<void>;
  onTransferOwnership?: (member: Pick<WorkspaceMember, "id" | "role" | "pending" | "invitation_id">) => Promise<void>;
  requirePostApproval?: boolean;
  onRequirePostApprovalChange?: (enabled: boolean) => Promise<void>;
  canDelete?: boolean;
  onDelete?: () => Promise<void>;
};

const COPY = {
  fr: {
    title: "Paramètres de collaboration",
    description: "Gérez votre espace et les accès de votre équipe.",
    workspace: "Espace de travail",
    name: "Nom de l’équipe",
    save: "Enregistrer",
    saved: "Enregistré",
    photo: "Photo de l’équipe",
    changePhoto: "Modifier la photo",
    uploading: "Envoi…",
    photoUpdated: "Photo mise à jour.",
    invalidPhoto: "Utilisez une image PNG, JPEG, WebP ou GIF de moins de 2 Mo.",
    photoFailed: "Impossible de modifier la photo.",
    members: "Membres et permissions",
    removeMember: "Retirer",
    removeMemberConfirm: (name: string) => `Retirer ${name} de ce workspace ?`,
    transferOwnership: "Transférer la propriété",
    transferOwnershipConfirm: (name: string) => `Transférer la propriété de ce workspace à ${name} ? Tu deviendras Admin.`,
    inviteMembers: "Inviter des membres",
    memberCount: (count: number) => `${count} membre${count > 1 ? "s" : ""}`,
    owner: "Propriétaire",
    invited: "Invitation en attente",
    readOnly: "Vous pouvez consulter ces paramètres, mais pas les modifier.",
    saveFailed: "Impossible d’enregistrer le nom de l’équipe.",
    close: "Fermer",
    viewer: "Lecteur",
    editor: "Éditeur",
    admin: "Admin",
    approvalTitle: "Validation des publications",
    approvalDescription: "Les publications créées par les éditeurs devront être approuvées par un Owner ou un Admin avant leur publication.",
    approvalSaving: "Mise à jour…",
    approvalFailed: "Impossible de modifier le réglage de validation.",
    deleteWorkspace: "Supprimer l’espace de travail",
    deleteWorkspaceHint: "Pour confirmer, saisissez exactement le nom de cet espace de travail :",
    deleteWorkspacePlaceholder: "Nom de l’espace de travail",
    deleting: "Suppression…",
    deleteConfirm: "Supprimer définitivement cet espace de travail ? Tous ses membres et contenus associés seront supprimés. Cette action est irréversible.",
    deleteFailed: "Impossible de supprimer cet espace de travail.",
  },
  en: {
    title: "Collaboration settings",
    description: "Manage your workspace and your team's access.",
    workspace: "Workspace",
    name: "Team name",
    save: "Save",
    saved: "Saved",
    photo: "Team photo",
    changePhoto: "Change photo",
    uploading: "Uploading…",
    photoUpdated: "Photo updated.",
    invalidPhoto: "Use a PNG, JPEG, WebP or GIF image under 2 MB.",
    photoFailed: "Could not update the team photo.",
    members: "Members and permissions",
    removeMember: "Remove",
    removeMemberConfirm: (name: string) => `Remove ${name} from this workspace?`,
    transferOwnership: "Transfer ownership",
    transferOwnershipConfirm: (name: string) => `Transfer this workspace to ${name}? You will become an Admin.`,
    inviteMembers: "Invite members",
    memberCount: (count: number) => `${count} member${count === 1 ? "" : "s"}`,
    owner: "Owner",
    invited: "Invitation pending",
    readOnly: "You can view these settings, but cannot change them.",
    saveFailed: "Could not save the team name.",
    close: "Close",
    viewer: "Viewer",
    editor: "Editor",
    admin: "Admin",
    approvalTitle: "Post approval",
    approvalDescription: "Posts created by Editors must be approved by an Owner or Admin before publishing.",
    approvalSaving: "Updating…",
    approvalFailed: "Could not update the approval setting.",
    deleteWorkspace: "Delete workspace",
    deleteWorkspaceHint: "To confirm, type the exact name of this workspace:",
    deleteWorkspacePlaceholder: "Workspace name",
    deleting: "Deleting…",
    deleteConfirm: "Permanently delete this workspace? All members and associated content will be removed. This cannot be undone.",
    deleteFailed: "Could not delete this workspace.",
  },
} as const;

export default function WorkspaceSettingsModal({
  open,
  onClose,
  isDark = false,
  lang = "fr",
  workspaceId,
  workspaceName,
  workspaceAvatarUrl,
  members,
  canManage,
  canAssignAdmin,
  onInviteMembers,
  onRename,
  onAvatarChange,
  onMemberRoleChange,
  onRemoveMember,
  onTransferOwnership,
  requirePostApproval = false,
  onRequirePostApprovalChange,
  canDelete = false,
  onDelete,
}: Props) {
  const copy = COPY[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(workspaceName);
  const [savingName, setSavingName] = useState(false);
  const [savedName, setSavedName] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [savingApproval, setSavingApproval] = useState(false);
  const [deletingWorkspace, setDeletingWorkspace] = useState(false);
  const [deleteNameConfirmation, setDeleteNameConfirmation] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useDialog({ open, onClose, ref: dialogRef });

  useEffect(() => {
    if (open) {
      setName(workspaceName);
      setNotice("");
      setError("");
      setSavedName(false);
      setDeleteNameConfirmation("");
    }
  }, [open, workspaceName]);

  useEffect(() => {
    if (!savedName) return;
    const timer = window.setTimeout(() => setSavedName(false), 1600);
    return () => window.clearTimeout(timer);
  }, [savedName]);

  if (!open) return null;

  const surface = isDark
    ? "border-white/10 bg-[#151518] text-white"
    : "border-black/[0.07] bg-white text-neutral-900";
  const muted = isDark ? "text-neutral-400" : "text-neutral-500";
  const field = isDark
    ? "border-white/10 bg-white/[0.045] text-white"
    : "border-black/[0.08] bg-[#fafafa] text-neutral-900";

  const saveName = async () => {
    const next = name.trim();
    if (!canManage || !next || next === workspaceName || savingName) return;
    setSavingName(true);
    setError("");
    try {
      await onRename(next);
      setName(next);
      setSavedName(true);
    } catch (e) {
      console.error("[Stone] Could not rename shared workspace:", e);
      setError(copy.saveFailed);
    } finally {
      setSavingName(false);
    }
  };

  const handleRemoveMember = async (member: WorkspaceMember) => {
    if (!onRemoveMember || busyMemberId || member.role === "Owner" || member.you) return;
    if (!window.confirm(copy.removeMemberConfirm(member.name))) return;
    setBusyMemberId(member.id);
    setError("");
    try {
      await onRemoveMember(member);
    } catch (e) {
      console.error("[Stone] Could not remove workspace member:", e);
      setError(lang === "fr" ? "Impossible de retirer ce membre ou cette invitation." : "Could not remove this member or invitation.");
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleTransferOwnership = async (member: WorkspaceMember) => {
    if (!onTransferOwnership || busyMemberId || member.pending || member.role === "Owner" || member.you) return;
    if (!window.confirm(copy.transferOwnershipConfirm(member.name))) return;
    setBusyMemberId(member.id);
    setError("");
    try {
      await onTransferOwnership(member);
      setNotice("");
    } catch (e) {
      console.error("[Stone] Could not transfer workspace ownership:", e);
      setError(lang === "fr" ? "Impossible de transférer la propriété." : "Could not transfer ownership.");
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleApprovalChange = async (enabled: boolean) => {
    if (!canManage || !onRequirePostApprovalChange || savingApproval) return;
    setSavingApproval(true);
    setError("");
    try {
      await onRequirePostApprovalChange(enabled);
      setNotice("");
    } catch (e) {
      console.error("[Stone] Could not update post approval setting:", e);
      setError(copy.approvalFailed);
    } finally {
      setSavingApproval(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!canDelete || !onDelete || deletingWorkspace || deleteNameConfirmation.trim() !== workspaceName) return;
    if (!window.confirm(copy.deleteConfirm)) return;
    setDeletingWorkspace(true);
    setError("");
    try {
      await onDelete();
      onClose();
    } catch (e) {
      console.error("[Stone] Could not delete shared workspace:", e);
      setError(copy.deleteFailed);
    } finally {
      setDeletingWorkspace(false);
    }
  };

  const handleAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onAvatarChange || !canManage) return;
    const accepted = ["image/png", "image/jpeg", "image/webp", "image/gif"];
    if (!accepted.includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError(copy.invalidPhoto);
      return;
    }
    setUploading(true);
    setError("");
    try {
      await onAvatarChange(file);
      setNotice(copy.photoUpdated);
    } catch (e) {
      console.error("[Stone] Could not update workspace avatar:", e);
      setError(copy.photoFailed);
    } finally {
      setUploading(false);
    }
  };

  const changeRole = async (member: WorkspaceMember, next: InviteRole) => {
    if (!canManage || member.role === "Owner" || member.you || busyMemberId) return;
    setBusyMemberId(member.id);
    setError("");
    try {
      await onMemberRoleChange(member, next);
    } catch (e) {
      console.error("[Stone] Could not update workspace role:", e);
      setError(lang === "fr" ? "Impossible de modifier ce rôle." : "Could not update this role.");
    } finally {
      setBusyMemberId(null);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label={copy.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[5px]"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stone-collaboration-settings-title"
        tabIndex={-1}
        className={`relative z-10 flex max-h-[min(760px,88dvh)] w-full max-w-[560px] flex-col overflow-hidden rounded-[24px] border shadow-[0_28px_90px_-28px_rgba(0,0,0,.65)] outline-none ${surface}`}
      >
        <header className={`flex shrink-0 items-start justify-between gap-4 border-b px-6 py-5 ${isDark ? "border-white/[0.08]" : "border-black/[0.06]"}`}>
          <div className="flex min-w-0 items-start gap-3">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[13px] ${isDark ? "bg-white/[0.08]" : "bg-black/[0.045]"}`}>
              <Settings2 className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h2 id="stone-collaboration-settings-title" className="text-[16px] font-semibold tracking-[-0.02em]">{copy.title}</h2>
              <p className={`mt-1 text-[12px] leading-5 ${muted}`}>{copy.description}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={copy.close} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${isDark ? "text-neutral-400 hover:bg-white/10 hover:text-white" : "text-neutral-500 hover:bg-black/[0.05] hover:text-black"}`}>
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <div className="mb-3">
              <h3 className="text-[13px] font-semibold">{copy.workspace}</h3>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => canManage && avatarInputRef.current?.click()}
                disabled={!canManage || uploading || !onAvatarChange}
                aria-label={copy.changePhoto}
                title={copy.changePhoto}
                className={`group relative grid h-[58px] w-[58px] shrink-0 place-items-center overflow-hidden rounded-[17px] border disabled:cursor-default ${field}`}
                style={!workspaceAvatarUrl ? getWorkspaceAvatarColors(workspaceId) : undefined}
              >
                {workspaceAvatarUrl ? (
                  <img src={workspaceAvatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Users className="h-6 w-6 text-white/90" strokeWidth={1.7} />
                )}
                {canManage && onAvatarChange && (
                  <span className="absolute inset-0 grid place-items-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Camera className="h-4 w-4" />
                  </span>
                )}
                {uploading && <span className="absolute inset-0 grid place-items-center bg-black/55 text-white"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /></span>}
              </button>
              <input ref={avatarInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(event) => void handleAvatar(event)} disabled={!canManage || uploading} />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold">{copy.photo}</p>
                <button type="button" onClick={() => avatarInputRef.current?.click()} disabled={!canManage || uploading || !onAvatarChange} className={`mt-1 text-[11px] font-semibold underline underline-offset-4 disabled:cursor-default disabled:no-underline disabled:opacity-50 ${muted}`}>
                  {uploading ? copy.uploading : copy.changePhoto}
                </button>
              </div>
            </div>

            <label htmlFor="stone-settings-workspace-name" className={`mb-1.5 mt-5 block text-[11px] font-semibold ${muted}`}>{copy.name}</label>
            <div className="flex items-center gap-2">
              <input
                id="stone-settings-workspace-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onBlur={() => void saveName()}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.currentTarget.blur();
                  }
                }}
                maxLength={80}
                disabled={!canManage || savingName}
                className={`h-10 min-w-0 flex-1 rounded-xl border px-3 text-[13px] outline-none focus-visible:ring-2 disabled:opacity-65 ${field} ${isDark ? "focus-visible:ring-white/20" : "focus-visible:ring-black/15"}`}
              />
              <span role="status" className={`flex h-8 w-8 shrink-0 items-center justify-center ${savedName ? "opacity-100" : "opacity-0"} text-emerald-500`}>
                <Check className="h-4 w-4" />
              </span>
            </div>
          </section>

          <section className={`flex items-center justify-between gap-4 rounded-xl border px-3.5 py-3 ${isDark ? "border-white/[0.07] bg-white/[0.025]" : "border-black/[0.06] bg-[#fafafa]"}`}>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-semibold">{copy.approvalTitle}</span>
              <span className={`mt-1 block text-[10.5px] leading-5 ${muted}`}>{copy.approvalDescription}</span>
              {savingApproval && <span className={`mt-1 block text-[10px] ${muted}`}>{copy.approvalSaving}</span>}
            </span>
            <input
              type="checkbox"
              aria-label={copy.approvalTitle}
              checked={requirePostApproval}
              onChange={(event) => void handleApprovalChange(event.target.checked)}
              disabled={!canManage || !onRequirePostApprovalChange || savingApproval}
              className="h-4 w-4 shrink-0 cursor-pointer accent-neutral-900 disabled:cursor-default disabled:opacity-50"
            />
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <h3 className="text-[13px] font-semibold">{copy.members}</h3>
                <span className={`text-[11px] tabular-nums ${muted}`}>{copy.memberCount(members.length)}</span>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={onInviteMembers}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${isDark ? "border-white/10 text-neutral-200 hover:bg-white/[0.07]" : "border-black/[0.08] text-neutral-700 hover:bg-black/[0.035]"}`}
                >
                  <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {copy.inviteMembers}
                </button>
              )}
            </div>
            <ul className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-black/[0.06]"}`}>
              {members.map((member) => {
                const locked = member.role === "Owner" || member.you || !canManage || (member.role === "Admin" && !canAssignAdmin);
                const options: Array<{ value: InviteRole; label: string }> = [
                  { value: "Viewer", label: copy.viewer },
                  { value: "Editor", label: copy.editor },
                  ...(canAssignAdmin ? [{ value: "Admin" as const, label: copy.admin }] : []),
                ];
                return (
                  <li key={member.id} className="flex items-center gap-3 py-3">
                    <Avatar name={member.name} photoUrl={member.avatar} isDark={isDark} sizeClass="h-9 w-9" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium">{member.name}</span>
                      <span className={`mt-0.5 block truncate text-[10px] ${muted}`}>{member.pending ? copy.invited : member.email}</span>
                    </span>
                    {member.role === "Owner" ? (
                      <span className={`text-[11px] font-medium ${muted}`}>{copy.owner}</span>
                    ) : (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <div className="relative">
                          <select
                            aria-label={`Role of ${member.name}`}
                            value={member.role}
                            disabled={locked || busyMemberId === member.id}
                            onChange={(event) => void changeRole(member, event.target.value as InviteRole)}
                            className={`h-8 appearance-none rounded-lg border py-0 pl-2.5 pr-7 text-[11px] outline-none disabled:cursor-default disabled:opacity-60 ${field}`}
                          >
                            {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                            {!options.some((option) => option.value === member.role) && <option value={member.role}>{member.role}</option>}
                          </select>
                          <ChevronDown className={`pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 ${muted}`} />
                        </div>
                        {canAssignAdmin && onTransferOwnership && !member.pending && (
                          <button
                            type="button"
                            title={copy.transferOwnership}
                            aria-label={`${copy.transferOwnership}: ${member.name}`}
                            disabled={busyMemberId === member.id || member.you}
                            onClick={() => void handleTransferOwnership(member)}
                            className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg transition-colors disabled:cursor-default disabled:opacity-30 ${isDark ? "text-neutral-400 hover:bg-white/[0.07] hover:text-amber-300" : "text-neutral-400 hover:bg-black/[0.04] hover:text-amber-600"}`}
                          >
                            <Crown className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {onRemoveMember && (
                          <button
                            type="button"
                            title={copy.removeMember}
                            aria-label={`${copy.removeMember}: ${member.name}`}
                            disabled={!canManage || member.you || busyMemberId === member.id || (member.role === "Admin" && !canAssignAdmin)}
                            onClick={() => void handleRemoveMember(member)}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-rose-500/70 transition-colors hover:bg-rose-500/[0.07] hover:text-rose-600 disabled:cursor-default disabled:opacity-25"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
          {!canManage && <p className={`rounded-xl px-3 py-2.5 text-[11px] ${isDark ? "bg-white/[0.05] text-neutral-400" : "bg-black/[0.035] text-neutral-500"}`}>{copy.readOnly}</p>}
          {(error || notice) && <p role="status" className={`rounded-xl px-3 py-2 text-[11px] ${error ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-600"}`}>{error || notice}</p>}
          {canDelete && (
            <section className={`border-t pt-5 ${isDark ? "border-white/[0.08]" : "border-black/[0.06]"}`}>
              <h3 className="text-[13px] font-semibold text-rose-600">{copy.deleteWorkspace}</h3>
              <p className={`mt-1.5 text-[11px] leading-5 ${muted}`}>{copy.deleteWorkspaceHint}</p>
              <input
                type="text"
                value={deleteNameConfirmation}
                onChange={(event) => setDeleteNameConfirmation(event.target.value)}
                placeholder={workspaceName || copy.deleteWorkspacePlaceholder}
                autoComplete="off"
                spellCheck={false}
                aria-label={copy.deleteWorkspaceHint}
                className={`mt-3 h-10 w-full rounded-xl border px-3 text-[12px] outline-none focus-visible:ring-2 ${field} ${isDark ? "focus-visible:ring-rose-500/25" : "focus-visible:ring-rose-500/20"}`}
              />
              <button
                type="button"
                onClick={() => void handleDeleteWorkspace()}
                disabled={deletingWorkspace || deleteNameConfirmation.trim() !== workspaceName}
                className="mt-3 inline-flex h-9 items-center rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-3 text-[12px] font-semibold text-rose-600 transition-colors hover:bg-rose-500/[0.09] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {deletingWorkspace ? copy.deleting : copy.deleteWorkspace}
              </button>
            </section>
          )}
        </div>

      </section>
    </div>,
    document.body
  );
}
