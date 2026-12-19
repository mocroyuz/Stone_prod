import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { createPortal } from "react-dom";
import { navigate } from "../hooks/useHashRoute";
import { useDismiss } from "../hooks/useDismiss";
import { usePresence } from "../hooks/usePresence";
import {
  fetchWorkspaceNotifications,
  markWorkspaceNotificationsRead,
  type WorkspaceNotification,
} from "../services/postCollaboration";

type Lang = "fr" | "en";

type Props = {
  workspaceId: string | null;
  isDark: boolean;
  lang: Lang;
};

function notificationLabel(item: WorkspaceNotification, lang: Lang): string {
  const who = item.actor_name || (lang === "fr" ? "Un membre" : "A teammate");
  const rawTitle = String(item.message || "").trim();
  const postTitle = !rawTitle || rawTitle === "A new post was added."
    ? ""
    : rawTitle === "Untitled post"
      ? (lang === "fr" ? " « Sans titre »" : " “Untitled post”")
      : (lang === "fr" ? ` «${rawTitle}»` : ` “${rawTitle}”`);
  if (lang === "fr") {
    switch (item.notification_type) {
      case "post_created": return `${who} a ajouté une publication${postTitle}.`;
      case "post_rescheduled": return `${who} a reprogrammé une publication${postTitle}.`;
      case "post_assigned": return `${who} t’a attribué une publication.`;
      case "post_approval_requested": return `${who} demande la validation d’une publication.`;
      case "post_approved": return `${who} a approuvé ta publication.`;
      case "post_changes_requested": return `${who} demande des modifications sur ta publication.`;
      case "post_published": return `${who} a publié une publication.`;
      case "post_comment": return `${who} a commenté une publication.`;
      case "post_mention": return `${who} t’a mentionné dans un commentaire.`;
      case "workspace_role_updated": return `${who} a modifié ton rôle dans l’espace de travail.`;
      case "workspace_member_joined": return `${who} a rejoint l’espace de travail.`;
      case "workspace_ownership_transferred": return "Tu es maintenant propriétaire de l’espace de travail.";
      default: return item.message;
    }
  }
  switch (item.notification_type) {
    case "post_created": return `${who} added a post${postTitle}.`;
    case "post_rescheduled": return `${who} rescheduled a post${postTitle}.`;
    case "post_assigned": return `${who} assigned a post to you.`;
    case "post_approval_requested": return `${who} requested post approval.`;
    case "post_approved": return `${who} approved your post.`;
    case "post_changes_requested": return `${who} requested changes to your post.`;
    case "post_published": return `${who} published a post.`;
      case "post_comment": return `${who} commented on a post.`;
    case "post_mention": return `${who} mentioned you in a comment.`;
    case "workspace_role_updated": return `${who} changed your workspace role.`;
    case "workspace_member_joined": return `${who} joined the workspace.`;
    case "workspace_ownership_transferred": return "You are now the workspace owner.";
    default: return item.message;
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

export default function WorkspaceNotificationsButton({ workspaceId, isDark, lang }: Props) {
  const [open, setOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panel = usePresence(open);
  const closePanel = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, closePanel);
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const copy = lang === "fr"
    ? {
        title: "Notifications",
        allTitle: "Toutes les notifications",
        empty: "Aucune notification.",
        allRead: "Tout marquer comme lu",
        viewMore: "Voir plus",
        close: "Fermer",
      }
    : {
        title: "Notifications",
        allTitle: "All notifications",
        empty: "No notifications.",
        allRead: "Mark all as read",
        viewMore: "View more",
        close: "Close",
      };

  const refresh = useCallback(async () => {
    if (!workspaceId) {
      setNotifications([]);
      return;
    }
    try {
      setLoading(true);
      const next = await fetchWorkspaceNotifications(workspaceId);
      setNotifications(next);
    } catch (error) {
      console.warn("[Stone] Could not load workspace notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) {
      setNotifications([]);
      setOpen(false);
      setAllOpen(false);
      return;
    }
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 30_000);
    const onFocus = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [workspaceId, refresh]);

  useEffect(() => {
    if (!allOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAllOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [allOpen]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read_at).length,
    [notifications]
  );

  const markAllRead = async () => {
    if (!workspaceId || unreadCount === 0) return;
    try {
      await markWorkspaceNotificationsRead(workspaceId);
      const now = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at || now })));
    } catch (error) {
      console.warn("[Stone] Could not mark notifications as read:", error);
    }
  };

  const openNotification = async (item: WorkspaceNotification) => {
    if (workspaceId && !item.read_at) {
      try {
        await markWorkspaceNotificationsRead(workspaceId, item.id);
        setNotifications((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: new Date().toISOString() } : entry));
      } catch (error) {
        console.warn("[Stone] Could not mark notification as read:", error);
      }
    }
    setOpen(false);
    setAllOpen(false);
    if (
      item.entity_type === "post" ||
      item.notification_type === "post_created" ||
      item.notification_type === "post_rescheduled"
    ) {
      navigate("schedule");
    }
  };

  const renderNotificationItems = (items: WorkspaceNotification[]) => items.map((item) => (
    <button
      key={item.id}
      type="button"
      onClick={() => void openNotification(item)}
      className={[
        "flex w-full cursor-pointer items-start gap-2.5 rounded-[12px] px-2.5 py-2.5 text-left transition-colors",
        isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.035]",
        !item.read_at ? isDark ? "bg-white/[0.035]" : "bg-black/[0.018]" : "",
      ].join(" ")}
    >
      <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full ${isDark ? "bg-white/[0.07]" : "bg-black/[0.05]"}`}>
        {item.actor_avatar_url ? (
          <img src={item.actor_avatar_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <Bell className={`h-3.5 w-3.5 ${isDark ? "text-neutral-400" : "text-neutral-500"}`} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] leading-[1.55]">{notificationLabel(item, lang)}</span>
        <time className={`mt-1 block text-[10px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
          {timeLabel(item.created_at, lang)}
        </time>
      </span>
      {!item.read_at && <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />}
    </button>
  ));

  if (!workspaceId) return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={copy.title}
        title={copy.title}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          if (!open) void refresh();
        }}
        className={[
          "bb-motion bb-btn relative grid h-12 w-12 cursor-pointer place-items-center rounded-full",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500",
          isDark
            ? "border border-white/10 bg-[#141416] text-neutral-300 hover:bg-white/[0.035] hover:text-neutral-200"
            : "border border-black/10 bg-white text-black/70 hover:bg-black/[0.025] hover:text-black/80",
        ].join(" ")}
      >
        <Bell className="bb-bell h-4 w-4 origin-top" strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-[#faf9f6] bg-rose-500 px-1 text-[9px] font-bold leading-none text-white dark:border-[#1c1c1e]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {panel.mounted && (
        <section
          inert={panel.closing}
          role="dialog"
          aria-label={copy.title}
          className={[
            "bb-anim bb-pop pointer-events-auto absolute bottom-full left-0 z-40 mb-4 w-[min(320px,calc(100vw-32px))] overflow-hidden rounded-[18px] border p-1.5 backdrop-blur-xl",
            panel.closing ? "bb-closing" : "",
            isDark
              ? "border-white/10 bg-[#1c1c1e]/95 text-neutral-100 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)]"
              : "border-black/[0.06] bg-white/95 text-neutral-900 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.25)]",
          ].join(" ")}
        >
          <header className="flex items-center justify-between gap-2 px-2.5 py-2">
            <h3 className="text-[12px] font-semibold">{copy.title}</h3>
            <button type="button" onClick={() => void markAllRead()} disabled={!unreadCount} className={`inline-flex cursor-pointer items-center gap-1 text-[9px] font-medium disabled:cursor-default disabled:opacity-40 ${isDark ? "text-neutral-400 hover:text-neutral-200" : "text-neutral-500 hover:text-neutral-800"}`}>
              <CheckCheck className="h-3 w-3" />
              {copy.allRead}
            </button>
          </header>
          <div className="max-h-[min(360px,55dvh)] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className={`px-3 py-6 text-center text-[11px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
                {loading ? (lang === "fr" ? "Chargement…" : "Loading…") : copy.empty}
              </p>
            ) : (
              renderNotificationItems(notifications.slice(0, 3))
            )}
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setAllOpen(true);
                void refresh();
              }}
              className={[
                "mt-1 flex w-full items-center justify-center rounded-xl px-3 py-2.5 text-[11px] font-semibold transition-colors",
                isDark ? "text-neutral-200 hover:bg-white/[0.06]" : "text-neutral-700 hover:bg-black/[0.04]",
              ].join(" ")}
            >
              {copy.viewMore}
            </button>
          )}
        </section>
      )}

      {allOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAllOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="stone-notifications-modal-title"
            className={[
              "flex max-h-[min(760px,86dvh)] w-full max-w-[560px] flex-col overflow-hidden rounded-[22px] border shadow-[0_28px_90px_-28px_rgba(0,0,0,.65)]",
              isDark
                ? "border-white/10 bg-[#151517] text-neutral-100"
                : "border-black/[0.08] bg-white text-neutral-900",
            ].join(" ")}
          >
            <header className={[
              "flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4",
              isDark ? "border-white/[0.08]" : "border-black/[0.07]",
            ].join(" ")}>
              <div className="min-w-0">
                <h2 id="stone-notifications-modal-title" className="text-[15px] font-semibold tracking-[-0.02em]">
                  {copy.allTitle}
                </h2>
                <p className={[
                  "mt-1 text-[11px]",
                  isDark ? "text-neutral-500" : "text-neutral-400",
                ].join(" ")}>
                  {notifications.length} {lang === "fr" ? "notifications" : "notifications"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => void markAllRead()}
                  disabled={!unreadCount}
                  className={[
                    "inline-flex items-center gap-1.5 text-[10px] font-medium transition-colors disabled:cursor-default disabled:opacity-40",
                    isDark ? "text-neutral-400 hover:text-white" : "text-neutral-500 hover:text-neutral-900",
                  ].join(" ")}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {copy.allRead}
                </button>
                <button
                  type="button"
                  onClick={() => setAllOpen(false)}
                  aria-label={copy.close}
                  className={[
                    "grid h-8 w-8 place-items-center rounded-full transition-colors",
                    isDark ? "text-neutral-400 hover:bg-white/[0.08] hover:text-white" : "text-neutral-500 hover:bg-black/[0.05] hover:text-black",
                  ].join(" ")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
              {notifications.length === 0 ? (
                <p className={[
                  "px-3 py-12 text-center text-[12px]",
                  isDark ? "text-neutral-500" : "text-neutral-400",
                ].join(" ")}>
                  {loading ? (lang === "fr" ? "Chargement…" : "Loading…") : copy.empty}
                </p>
              ) : (
                <div className="flex flex-col gap-1">
                  {renderNotificationItems(notifications)}
                </div>
              )}
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}
