import { useMemo } from "react";
import { UserRound } from "lucide-react";
import DashboardSidebar, { useSidebarOffset } from "../components/DashboardSidebar";
import BottomBar, { type BottomBarTab } from "../components/Bottombar";
import HelpChatButton from "../components/Helpchatbutton";
import type { NewIdeaValues } from "../components/Newideamodal";
import { useTheme } from "../hooks/useTheme";
import { navigate } from "../hooks/useHashRoute";
import { useUser } from "../contexts/UserContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { createWorkspaceIdea } from "../services/workspaceIdeas";
import { UNASSIGNED } from "../services/boardMeta";

type TeamMember = {
  id: string;
  avatar_url?: string | null;
  pending?: boolean;
};

function isFrenchLanguage(): boolean {
  try {
    return window.localStorage.getItem("stone:language") === "fr";
  } catch {
    return false;
  }
}

function MemberAvatar({
  member,
  online,
}: {
  member: TeamMember;
  online: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={online ? "Membre connecté" : "Membre hors ligne"}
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

export default function WorkspaceHome() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const sidebarOffset = useSidebarOffset();
  const { user } = useUser();
  const { activeWorkspace, onlineMemberIds } = useWorkspace();
  const isFrench = isFrenchLanguage();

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
                  {activeWorkspace?.name || "Workspace"}
                </h1>
              </div>
            </header>

            <div className="mt-14">
              {onlineMembers.length > 0 && (
                <section aria-label="Membres connectés">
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
                      <MemberAvatar key={member.id} member={member} online />
                    ))}
                  </div>
                </section>
              )}

              {offlineMembers.length > 0 && (
                <section
                  aria-label="Membres hors ligne"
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
                      <MemberAvatar key={member.id} member={member} online={false} />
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
