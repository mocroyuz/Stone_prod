import { useCallback, useEffect, useMemo, useState } from "react";
import { UserRound } from "lucide-react";
import DashboardSidebar, { useSidebarOffset } from "../components/DashboardSidebar";
import BottomBar, { type BottomBarTab } from "../components/Bottombar";
import HelpChatButton from "../components/Helpchatbutton";
import type { NewIdeaValues } from "../components/Newideamodal";
import { useTheme } from "../hooks/useTheme";
import { useLanguage } from "../hooks/useLanguage";
import { navigate } from "../hooks/useHashRoute";
import { useUser } from "../contexts/UserContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { createWorkspaceIdea } from "../services/workspaceIdeas";
import { UNASSIGNED } from "../services/boardMeta";
import { fetchWorkspaceActivity, type WorkspaceActivityEntry } from "../services/postCollaboration";

type TeamMember = {
  id: string;
  avatar_url?: string | null;
  pending?: boolean;
};

function MemberAvatar({
  member,
  online,
  isFrench,
}: {
  member: TeamMember;
  online: boolean;
  isFrench: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={online ? (isFrench ? "Membre connecté" : "Online member") : (isFrench ? "Membre hors ligne" : "Offline member")}
      className={[
        "relative flex h-[76px] w-[76px] shrink-0 items-center justify-center",
        "overflow-hidden rounded-full border shadow-sm transition-all duration-300",
        online
          ? "border-black/[0.06] bg-white dark:border-white/10 dark:bg-[#202023]"
          : "border-black/[0.05] bg-[#e8e8e8] grayscale opacity-45 dark:border-white/[0.06] dark:bg-[#252529]",
      ].join(" ")}
    >
      {member.avatar_url ? (
        <img
          src={member.avatar_url}
          alt=""
          draggable={false}
          className={[
            "h-full w-full rounded-full object-cover transition-[filter,opacity] duration-300",
            online ? "" : "grayscale",
          ].join(" ")}
        />
      ) : (
        <UserRound
          className={[
            "h-8 w-8",
            online ? "text-neutral-400 dark:text-neutral-500" : "text-neutral-500 dark:text-neutral-600",
          ].join(" ")}
          strokeWidth={1.35}
        />
      )}
    </div>
  );
}

function activityActionLabel(action: string, isFrench: boolean, metadata?: Record<string, unknown>): string {
  const count = Number(metadata?.invitee_count || 0);
  const labels: Record<string, [string, string]> = {
    post_created: ["a créé une publication", "created a post"],
    post_published: ["a publié une publication", "published a post"],
    post_assigned: ["a attribué une publication", "assigned a post"],
    post_approval_requested: ["a demandé une validation", "requested post approval"],
    post_approved: ["a approuvé une publication", "approved a post"],
    post_changes_requested: ["a demandé des modifications", "requested changes"],
    post_comment_added: ["a commenté une publication", "commented on a post"],
    workspace_approval_setting_updated: ["a modifié la règle de validation", "changed the approval setting"],
    workspace_member_removed: ["a retiré un membre", "removed a member"],
    workspace_member_left: ["a quitté l’espace de travail", "left the workspace"],
    workspace_member_role_updated: ["a modifié un rôle", "changed a member role"],
    workspace_invitations_sent: [
      `a envoyé ${count || ""} invitation${count > 1 ? "s" : ""}`.trim(),
      `sent ${count || ""} invitation${count === 1 ? "" : "s"}`.trim(),
    ],
    workspace_invitation_revoked: ["a révoqué une invitation", "revoked an invitation"],
    workspace_ownership_transferred: ["a transféré la propriété", "transferred ownership"],
    workspace_member_joined: ["a rejoint l’espace de travail", "joined the workspace"],
  };
  const labelsForAction = labels[action];
  return labelsForAction ? labelsForAction[isFrench ? 0 : 1] : action.replace(/_/g, " ");
}

function activityTime(value: string, isFrench: boolean): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(isFrench ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function WorkspaceHome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isFrench = useLanguage() === "fr";
  const sidebarOffset = useSidebarOffset();
  const { user } = useUser();
  const { activeWorkspace, onlineMemberIds } = useWorkspace();

  const [activity, setActivity] = useState<WorkspaceActivityEntry[]>([]);
  const refreshActivity = useCallback(async () => {
    if (!activeWorkspace?.id || activeWorkspace.kind !== "shared") {
      setActivity([]);
      return;
    }
    try {
      const next = await fetchWorkspaceActivity(activeWorkspace.id, 30);
      setActivity(next);
    } catch (error) {
      console.warn("[Stone] Could not load workspace activity:", error);
    }
  }, [activeWorkspace?.id, activeWorkspace?.kind]);

  useEffect(() => {
    void refreshActivity();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshActivity();
    }, 30_000);
    const onFocus = () => {
      if (document.visibilityState === "visible") void refreshActivity();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshActivity]);

  const onlineSet = useMemo(() => new Set(onlineMemberIds), [onlineMemberIds]);
  const members = useMemo<TeamMember[]>(() => {
    const current = (activeWorkspace?.members || [])
      .filter((member) => !member.pending)
      .map((member) => ({
        id: member.id,
        avatar_url: member.id === user?.id
          ? member.avatar_url || user?.avatar_url || null
          : member.avatar_url || null,
      }));

    if (user && !current.some((member) => member.id === user.id)) {
      current.unshift({ id: user.id, avatar_url: user.avatar_url || null });
    }

    return current;
  }, [activeWorkspace?.members, user?.id, user?.avatar_url]);

  const onlineMembers = useMemo(
    () => members.filter((member) => onlineSet.has(member.id)),
    [members, onlineSet]
  );
  const offlineMembers = useMemo(
    () => members.filter((member) => !onlineSet.has(member.id)),
    [members, onlineSet]
  );

  const handleCreateIdea = async (values: NewIdeaValues) => {
    await createWorkspaceIdea({
      id: crypto.randomUUID(),
      title: values.title,
      description: values.notes || "",
      groupId: values.groupId || UNASSIGNED,
      tagIds: values.tagIds || [],
    });
  };

  const handleBottomBarChange = (id: BottomBarTab) => {
    if (id === "add") navigate("schedule");
  };

  return (
    <main
      className={[
        "relative h-dvh min-h-dvh w-full overflow-hidden overscroll-none",
        "compact-window transition-colors duration-300",
        isDark ? "bg-[#09090b]" : "bg-[#f3f2ee]",
      ].join(" ")}
    >
      <DashboardSidebar theme={theme} />

      <div
        className={[
          "h-full min-h-0 px-2 py-2 md:py-3 md:pl-0 md:pr-3",
          "max-md:pt-[calc(3.5rem+env(safe-area-inset-top))]",
          "transition-[padding-left] duration-[380ms] ease-[cubic-bezier(0.4,0,0.2,1)]",
        ].join(" ")}
        style={{ paddingLeft: sidebarOffset }}
      >
        <section
          className={[
            "h-full min-h-0 overflow-y-auto overflow-x-hidden rounded-2xl border md:rounded-[28px]",
            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            isDark ? "border-white/[0.07] bg-[#111113]" : "border-black/[0.06] bg-white",
          ].join(" ")}
        >
          <div className="mx-auto flex min-h-full w-full max-w-[1500px] flex-col px-[clamp(20px,5vw,72px)] pb-32 pt-[clamp(28px,5vw,64px)]">
            <header className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className={[
                  "text-[10px] font-semibold uppercase tracking-[0.24em]",
                  isDark ? "text-neutral-500" : "text-neutral-400",
                ].join(" ")}>
                  {isFrench ? "Espace d’équipe" : "Team workspace"}
                </p>
                <h1 className={[
                  "mt-2 break-words text-[clamp(28px,4vw,48px)] font-semibold leading-[1.05] tracking-[-0.045em]",
                  isDark ? "text-white" : "text-[#181818]",
                ].join(" ")}>
                  {activeWorkspace?.name || (isFrench ? "Espace de travail" : "Workspace")}
                </h1>
              </div>
            </header>

            <div className="mt-14">
              {onlineMembers.length > 0 && (
                <section aria-label={isFrench ? "Membres connectés" : "Online members"}>
                  <div className="mb-6 flex items-center gap-3">
                    <span className={[
                      "h-2 w-2 rounded-full",
                      isDark ? "bg-emerald-400" : "bg-emerald-500",
                    ].join(" ")} />
                    <h2 className={[
                      "text-[12px] font-medium tracking-wide",
                      isDark ? "text-neutral-300" : "text-neutral-600",
                    ].join(" ")}>
                      {isFrench ? "En ligne" : "Online"}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-5">
                    {onlineMembers.map((member) => (
                      <MemberAvatar key={member.id} member={member} online isFrench={isFrench} />
                    ))}
                  </div>
                </section>
              )}

              {offlineMembers.length > 0 && (
                <section
                  aria-label={isFrench ? "Membres hors ligne" : "Offline members"}
                  className={onlineMembers.length > 0
                    ? ["mt-12 border-t pt-9", isDark ? "border-white/[0.07]" : "border-black/[0.06]"].join(" ")
                    : ""}
                >
                  <h2 className={[
                    "mb-6 text-[12px] font-medium tracking-wide",
                    isDark ? "text-neutral-500" : "text-neutral-400",
                  ].join(" ")}>
                    {isFrench ? "Hors ligne" : "Offline"}
                  </h2>
                  <div className="flex flex-wrap items-center gap-5">
                    {offlineMembers.map((member) => (
                      <MemberAvatar key={member.id} member={member} online={false} isFrench={isFrench} />
                    ))}
                  </div>
                </section>
              )}

              {members.length === 0 && (
                <p className={[
                  "text-sm",
                  isDark ? "text-neutral-500" : "text-neutral-400",
                ].join(" ")}>
                  {isFrench
                    ? "Aucun membre dans cet espace pour le moment."
                    : "No members in this workspace yet."}
                </p>
              )}

              {activeWorkspace?.kind === "shared" && (
                <section
                  aria-label={isFrench ? "Activité récente" : "Recent activity"}
                  className={["mt-12 border-t pt-9", isDark ? "border-white/[0.07]" : "border-black/[0.06]"].join(" ")}
                >
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <h2 className={["text-[12px] font-medium tracking-wide", isDark ? "text-neutral-300" : "text-neutral-600"].join(" ")}>
                      {isFrench ? "Activité récente" : "Recent activity"}
                    </h2>
                    <span className={["text-[10px] tabular-nums", isDark ? "text-neutral-500" : "text-neutral-400"].join(" ")}>
                      {activity.length}
                    </span>
                  </div>
                  {activity.length === 0 ? (
                    <p className={["text-[11px]", isDark ? "text-neutral-500" : "text-neutral-400"].join(" ")}>
                      {isFrench ? "Les actions de l’équipe apparaîtront ici." : "Team activity will appear here."}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {activity.map((item) => (
                        <article key={item.id} className="flex items-start gap-3">
                          <span className={["grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full", isDark ? "bg-white/[0.07]" : "bg-black/[0.045]"].join(" ")}>
                            {item.actor_avatar_url ? (
                              <img src={item.actor_avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <UserRound className={["h-4 w-4", isDark ? "text-neutral-500" : "text-neutral-400"].join(" ")} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] leading-5">
                              <span className="font-semibold">{item.actor_name}</span>{" "}
                              <span className={isDark ? "text-neutral-400" : "text-neutral-500"}>
                                {activityActionLabel(item.action, isFrench, item.metadata)}
                              </span>
                            </p>
                            <time className={["mt-0.5 block text-[9px]", isDark ? "text-neutral-600" : "text-neutral-400"].join(" ")}>
                              {activityTime(item.created_at, isFrench)}
                            </time>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </section>
      </div>

      <BottomBar
        isDark={isDark}
        offsetLeft={sidebarOffset}
        onChange={handleBottomBarChange}
        onCreatePost={() => navigate("schedule")}
        onSubmitIdea={handleCreateIdea}
      />
      <HelpChatButton isDark={isDark} />
    </main>
  );
}
