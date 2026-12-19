import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Clock3, MessageCircle, Send, UserRound, X } from "lucide-react";
import { useDialog } from "../hooks/useDialog";
import type { CalendarPost } from "../services/posts";
import type { WorkspaceMember, WorkspaceRole } from "../services/workspaces";
import {
  addPostComment,
  fetchPostCollaboration,
  updatePostCollaboration,
  type PostCollaborationActivity,
  type PostCollaborationComment,
  type PostCollaborationDetails,
} from "../services/postCollaboration";

type Lang = "fr" | "en";

type Props = {
  open: boolean;
  post: CalendarPost | null;
  isDark: boolean;
  lang: Lang;
  members: WorkspaceMember[];
  currentRole: WorkspaceRole;
  teamWorkspace: boolean;
  onClose: () => void;
  onChanged?: () => void;
};

const COPY = {
  fr: {
    title: "Collaboration sur la publication",
    scheduledBy: "Programmé par",
    loading: "Chargement…",
    assignment: "Attribuée à",
    unassigned: "Personne",
    approval: "Validation",
    notRequired: "Pas de validation requise",
    pending: "À VALIDER",
    approved: "Approuvée",
    teamApproval: "Validation Owner/Admin",
    approvalProgress: (done: number, total: number) => `${done}/${total} approbateur(s) ont validé`,
    accepted: "A accepté",
    waiting: "En attente",
    accept: "Approuver",
    youAccepted: "Vous avez accepté",
    changes: "Modifications demandées",
    requestApproval: "Envoyer pour validation",
    approve: "Approuver",
    requestChanges: "Demander des modifications",
    comments: "Commentaires",
    placeholder: "Écrire un commentaire à l’équipe…",
    mention: "Mentionner un membre…",
    send: "Envoyer",
    emptyComments: "Aucun commentaire pour le moment.",
    activity: "Historique",
    noActivity: "Aucune activité pour cette publication.",
    postCreated: "a créé cette publication",
    postPublished: "a publié cette publication",
    assigned: "a modifié l’attribution",
    requested: "a demandé une validation",
    approvedAction: "a approuvé la publication",
    voteAction: "a accepté la publication",
    changesAction: "a demandé des modifications",
    commentAction: "a ajouté un commentaire",
    saving: "Enregistrement…",
    failed: "Impossible de charger ou de mettre à jour la collaboration.",
    close: "Fermer",
  },
  en: {
    title: "Post collaboration",
    scheduledBy: "Scheduled by",
    loading: "Loading…",
    assignment: "Assigned to",
    unassigned: "Unassigned",
    approval: "Approval",
    notRequired: "No approval required",
    pending: "REQUEST",
    approved: "Approved",
    teamApproval: "Owner/Admin approval",
    approvalProgress: (done: number, total: number) => `${done}/${total} approvers approved`,
    accepted: "Accepted",
    waiting: "Waiting",
    accept: "Approve",
    youAccepted: "You accepted",
    changes: "Changes requested",
    requestApproval: "Request approval",
    approve: "Approve",
    requestChanges: "Request changes",
    comments: "Comments",
    placeholder: "Write a comment to the team…",
    mention: "Mention a member…",
    send: "Send",
    emptyComments: "No comments yet.",
    activity: "Activity",
    noActivity: "No activity for this post yet.",
    postCreated: "created this post",
    postPublished: "published this post",
    assigned: "changed the assignment",
    requested: "requested approval",
    approvedAction: "approved the post",
    voteAction: "accepted the post",
    changesAction: "requested changes",
    commentAction: "added a comment",
    saving: "Saving…",
    failed: "Could not load or update collaboration.",
    close: "Close",
  },
} as const;

function activityText(action: string, c: (typeof COPY)[keyof typeof COPY]): string {
  switch (action) {
    case "post_created": return c.postCreated;
    case "post_published": return c.postPublished;
    case "post_assigned": return c.assigned;
    case "post_approval_requested": return c.requested;
    case "post_approved": return c.approvedAction;
    case "post_approval_vote": return c.voteAction;
    case "post_changes_requested": return c.changesAction;
    case "post_comment_added": return c.commentAction;
    default: return action.replace(/_/g, " ");
  }
}

function timeLabel(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function WorkspacePostModal({
  open,
  post,
  isDark,
  lang,
  members,
  currentRole,
  teamWorkspace,
  onClose,
  onChanged,
}: Props) {
  const c = COPY[lang];
  const dialogRef = useRef<HTMLDivElement>(null);
  const [details, setDetails] = useState<PostCollaborationDetails | null>(null);
  const [comments, setComments] = useState<PostCollaborationComment[]>([]);
  const [activity, setActivity] = useState<PostCollaborationActivity[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentMentionIds, setCommentMentionIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useDialog({ open: open && Boolean(post), onClose, ref: dialogRef });

  const load = useCallback(async () => {
    if (!post?.id) return;
    setLoading(true);
    setError("");
    try {
      const result = await fetchPostCollaboration(post.id);
      setDetails(result.post);
      setComments(result.comments || []);
      setActivity(result.activity || []);
    } catch (e) {
      console.error("[Stone] Could not load post collaboration:", e);
      setError(c.failed);
    } finally {
      setLoading(false);
    }
  }, [post?.id, c.failed]);

  useEffect(() => {
    if (!open || !post) {
      setDetails(null);
      setComments([]);
      setActivity([]);
      setCommentText("");
      setCommentMentionIds([]);
      setError("");
      return;
    }
    void load();
  }, [open, post?.id, load]);

  if (!open || !post) return null;

  const canEdit = currentRole === "Owner" || currentRole === "Admin" || currentRole === "Editor";
  const canRequestChanges = currentRole === "Owner" || currentRole === "Admin";
  const canVote = teamWorkspace && (currentRole === "Owner" || currentRole === "Admin");
  const approvalStatus = details?.approval_status || post.approvalStatus || "not_required";
  const approvalCount = details?.approval_count ?? 0;
  const approvalTotal = details?.approval_total ?? 1;
  const approvalMembers = members.filter(
    (member) => !member.pending && (member.role === "Owner" || member.role === "Admin")
  );
  const title = (post.network === "youtube" ? post.videoTitle?.trim() : "") || post.title?.trim() || post.content.slice(0, 72) || (lang === "fr" ? "Publication sans titre" : "Untitled post");
  const creatorId = details?.created_by || post.createdBy;
  const creatorMember = members.find((member) => member.id === creatorId);
  const creatorName = details?.created_by_name || creatorMember?.name || "";
  const creatorAvatar = details?.created_by_avatar_url || creatorMember?.avatar_url || null;
  const surface = isDark
    ? "border-white/[0.09] bg-[#151518] text-neutral-100"
    : "border-black/[0.07] bg-white text-neutral-900";
  const muted = isDark ? "text-neutral-400" : "text-neutral-500";
  const field = isDark
    ? "border-white/10 bg-white/[0.045] text-white placeholder:text-neutral-500"
    : "border-black/[0.08] bg-[#fafafa] text-neutral-900 placeholder:text-neutral-400";
  const quietButton = isDark
    ? "border-white/10 text-neutral-200 hover:bg-white/[0.06]"
    : "border-black/[0.08] text-neutral-700 hover:bg-black/[0.035]";

  const changeAssignment = async (value: string) => {
    if (!canEdit || busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await updatePostCollaboration(post.id, "assign", value || null);
      setDetails((current) => current ? { ...current, ...updated } : updated);
      await load();
      onChanged?.();
    } catch (e) {
      console.error("[Stone] Could not assign post:", e);
      setError(c.failed);
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (action: "request_approval" | "approve" | "request_changes") => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const updated = await updatePostCollaboration(post.id, action);
      setDetails((current) => current ? { ...current, ...updated } : updated);
      await load();
      onChanged?.();
    } catch (e) {
      console.error("[Stone] Could not update post approval:", e);
      setError(c.failed);
    } finally {
      setBusy(false);
    }
  };

  const sendComment = async () => {
    const value = commentText.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const added = await addPostComment(post.id, value, commentMentionIds);
      setComments((current) => [...current, added]);
      setCommentText("");
      setCommentMentionIds([]);
      await load();
      onChanged?.();
    } catch (e) {
      console.error("[Stone] Could not add post comment:", e);
      setError(c.failed);
    } finally {
      setBusy(false);
    }
  };

  const appendMention = (memberId: string) => {
    const member = members.find((item) => item.id === memberId);
    if (!member) return;
    setCommentText((current) => `${current}${current && !/\s$/.test(current) ? " " : ""}@${member.name} `);
    setCommentMentionIds((current) => current.includes(memberId) ? current : [...current, memberId]);
  };

  const statusText = approvalStatus === "pending"
    ? c.pending
    : approvalStatus === "approved"
      ? c.approved
      : approvalStatus === "changes_requested"
        ? c.changes
        : c.notRequired;

  const statusTone = approvalStatus === "pending"
    ? "bg-amber-500/10 text-amber-600"
    : approvalStatus === "approved"
      ? "bg-emerald-500/10 text-emerald-600"
      : approvalStatus === "changes_requested"
        ? "bg-rose-500/10 text-rose-600"
        : isDark ? "bg-white/[0.06] text-neutral-400" : "bg-black/[0.04] text-neutral-500";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        aria-label={c.close}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/45 backdrop-blur-[5px]"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={c.title}
        tabIndex={-1}
        className={`relative z-10 flex max-h-[88dvh] w-full max-w-[620px] flex-col overflow-hidden rounded-[22px] border shadow-2xl outline-none ${surface}`}
      >
        <header className={`flex items-start justify-between gap-4 border-b px-5 py-4 ${isDark ? "border-white/[0.07]" : "border-black/[0.06]"}`}>
          <div className="min-w-0">
            <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${muted}`}>{c.title}</p>
            <h2 className="mt-1 truncate text-[15px] font-semibold">{title}</h2>
            <p className={`mt-1 truncate text-[11px] ${muted}`}>{post.network} · {timeLabel(post.scheduledAt, lang)}</p>
            {creatorName && (
              <div className="mt-2 flex min-w-0 items-center gap-2">
                <span className={`grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full ${isDark ? "bg-white/[0.08]" : "bg-black/[0.06]"}`}>
                  {creatorAvatar ? (
                    <img src={creatorAvatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className={`h-3.5 w-3.5 ${muted}`} />
                  )}
                </span>
                <span className={`min-w-0 truncate text-[10px] ${muted}`}>
                  {c.scheduledBy} <span className="font-semibold">{creatorName}</span>
                </span>
              </div>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label={c.close} className={`grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg ${muted} ${isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.04]"}`}>
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {loading && !details && <p className={`text-[12px] ${muted}`}>{c.loading}</p>}

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[12px] font-semibold">{c.approval}</h3>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusTone}`}>
                <Clock3 className="h-3 w-3" />
                {statusText}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className={`text-[11px] font-medium ${muted}`} htmlFor="stone-post-assignee">{c.assignment}</label>
              <select
                id="stone-post-assignee"
                value={details?.assigned_to || ""}
                onChange={(event) => void changeAssignment(event.target.value)}
                disabled={!canEdit || busy || loading}
                className={`h-9 min-w-[160px] flex-1 rounded-xl border px-3 text-[11px] outline-none disabled:opacity-55 ${field}`}
              >
                <option value="">{c.unassigned}</option>
                {members.filter((member) => !member.pending).map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>

            {teamWorkspace && approvalStatus === "pending" && (
              <div className={`rounded-xl border p-3 ${isDark ? "border-white/[0.08] bg-white/[0.025]" : "border-black/[0.07] bg-black/[0.015]"}`}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold">{c.teamApproval}</p>
                    <p className={`mt-0.5 text-[11px] ${muted}`}>{c.approvalProgress(approvalCount, approvalTotal)}</p>
                  </div>
                  {details?.has_approved ? (
                    <span className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold text-emerald-600">
                      <Check className="h-3.5 w-3.5" />
                      {c.youAccepted}
                    </span>
                  ) : canVote ? (
                    <button
                      type="button"
                      onClick={() => void runAction("approve")}
                      disabled={busy || loading || !details}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {c.accept}
                    </button>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  {approvalMembers.map((member) => {
                    const accepted = Boolean(details?.approvals?.some((vote) => vote.user_id === member.id));
                    return (
                      <div key={member.id} className="flex items-center gap-2">
                        <span className={`grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full ${isDark ? "bg-white/[0.07]" : "bg-black/[0.05]"}`}>
                          {member.avatar_url
                            ? <img src={member.avatar_url} alt="" className="h-full w-full object-cover" />
                            : <UserRound className={`h-3.5 w-3.5 ${muted}`} />}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11px] font-medium">{member.name}</span>
                        <span className={`inline-flex shrink-0 items-center gap-1 text-[10px] ${accepted ? "text-emerald-600" : muted}`}>
                          {accepted && <Check className="h-3 w-3" />}
                          {accepted ? c.accepted : c.waiting}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {teamWorkspace && canEdit && approvalStatus !== "pending" && approvalStatus !== "approved" && (
                <button type="button" onClick={() => void runAction("request_approval")} disabled={busy || loading} className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-[11px] font-semibold transition-colors disabled:cursor-wait disabled:opacity-50 ${quietButton}`}>
                  <Send className="h-3.5 w-3.5" />
                  {c.requestApproval}
                </button>
              )}
              {teamWorkspace && canRequestChanges && approvalStatus === "pending" && (
                <button type="button" onClick={() => void runAction("request_changes")} disabled={busy || loading} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-rose-500/20 px-3 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-500/[0.06] disabled:cursor-wait disabled:opacity-50">
                  {c.requestChanges}
                </button>
              )}
            </div>
          </section>

          <section className={`border-t pt-4 ${isDark ? "border-white/[0.07]" : "border-black/[0.06]"}`}>
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold">
              <MessageCircle className="h-3.5 w-3.5" />
              {c.comments}
            </h3>
            {comments.length === 0 ? (
              <p className={`text-[11px] ${muted}`}>{c.emptyComments}</p>
            ) : (
              <div className="space-y-3">
                {comments.map((item) => (
                  <article key={item.id} className="flex gap-2.5">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full ${isDark ? "bg-white/[0.07]" : "bg-black/[0.05]"}`}>
                      {item.author_avatar_url
                        ? <img src={item.author_avatar_url} alt="" className="h-full w-full object-cover" />
                        : <UserRound className={`h-3.5 w-3.5 ${muted}`} />}
                    </span>
                    <div className={`min-w-0 flex-1 rounded-xl px-3 py-2 ${isDark ? "bg-white/[0.035]" : "bg-black/[0.025]"}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold">{item.author_name}</span>
                        <time className={`text-[9px] ${muted}`}>{timeLabel(item.created_at, lang)}</time>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-[11px] leading-5">{item.content}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="mt-3 flex flex-wrap items-end gap-2">
              {members.some((member) => !member.pending) && (
                <select
                  aria-label={c.mention}
                  value=""
                  disabled={busy || loading}
                  onChange={(event) => {
                    if (event.target.value) appendMention(event.target.value);
                  }}
                  className={`h-8 max-w-full rounded-lg border px-2 text-[10px] outline-none disabled:opacity-50 ${field}`}
                >
                  <option value="">{c.mention}</option>
                  {members.filter((member) => !member.pending).map((member) => (
                    <option key={member.id} value={member.id}>@{member.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="flex items-end gap-2">
              <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                rows={2}
                maxLength={2000}
                placeholder={c.placeholder}
                className={`min-h-[58px] min-w-0 flex-1 resize-none rounded-xl border px-3 py-2 text-[11px] outline-none focus-visible:ring-2 ${field} ${isDark ? "focus-visible:ring-white/15" : "focus-visible:ring-black/10"}`}
              />
              <button type="button" onClick={() => void sendComment()} disabled={!commentText.trim() || busy} aria-label={c.send} className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-neutral-900 text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200">
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          <section className={`border-t pt-4 ${isDark ? "border-white/[0.07]" : "border-black/[0.06]"}`}>
            <h3 className="mb-3 text-[12px] font-semibold">{c.activity}</h3>
            {activity.length === 0 ? (
              <p className={`text-[11px] ${muted}`}>{c.noActivity}</p>
            ) : (
              <div className="space-y-2.5">
                {activity.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3">
                    <p className="min-w-0 text-[10.5px] leading-5">
                      <span className="font-semibold">{item.actor_name}</span>{" "}
                      <span className={muted}>{activityText(item.action, c)}</span>
                    </p>
                    <time className={`shrink-0 text-[9px] ${muted}`}>{timeLabel(item.created_at, lang)}</time>
                  </div>
                ))}
              </div>
            )}
          </section>

          {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-[11px] text-rose-500">{error}</p>}
          {busy && <p className={`text-[10px] ${muted}`}>{c.saving}</p>}
        </div>
      </section>
    </div>,
    document.body
  );
}
