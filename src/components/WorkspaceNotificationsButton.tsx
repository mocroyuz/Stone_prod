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

type NotificationDetails = {
  actor: string;
  action: string;
  target?: string;
};

function notificationDetails(item: WorkspaceNotification, lang: Lang): NotificationDetails {
  const who = item.actor_name || (lang === "fr" ? "Un membre" : "A teammate");
  const rawTitle = String(item.message || "").trim();
  const target = !rawTitle || rawTitle === "A new post was added."
    ? undefined
    : rawTitle === "Untitled post"
      ? (lang === "fr" ? "« Sans titre »" : "“Untitled post”")
      : (lang === "fr" ? `«${rawTitle}»` : `“${rawTitle}”`);

  const actions: Record<string, string> = lang === "fr"
    ? {
        post_created: "a ajouté une publication",
        post_rescheduled: "a reprogrammé une publication",
        post_assigned: "t’a attribué une publication",
        post_approval_requested: "demande la validation de",
        post_approved: "a approuvé",
        post_changes_requested: "demande des modifications sur",
        post_published: "a publié",
        post_comment: "a commenté",
        post_mention: "t’a mentionné dans un commentaire sur",
        workspace_role_updated: "a modifié ton rôle dans l’espace de travail",
        workspace_member_joined: "a rejoint l’espace de travail",
      }
    : {
        post_created: "added a post",
        post_rescheduled: "rescheduled a post",
        post_assigned: "assigned a post to you",
        post_approval_requested: "requested approval for",
        post_approved: "approved",
        post_changes_requested: "requested changes to",
        post_published: "published",
        post_comment: "commented on",
        post_mention: "mentioned you in a comment on",
        workspace_role_updated: "changed your workspace role",
        workspace_member_joined: "joined the workspace",
      };

  if (item.notification_type === "workspace_ownership_transferred") {
    return {
      actor: "",
      action: lang === "fr"
        ? "Tu es maintenant propriétaire de l’espace de travail."
        : "You are now the workspace owner.",
    };
  }

  return {
    actor: who,
    action: actions[item.notification_type] || item.message || (lang === "fr" ? "a effectué une action" : "performed an action"),
    target: item.notification_type.startsWith("post_") ? target : undefined,
  };
}

function timestampLabel(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function timeAgoLabel(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffMinutes = Math.floor(Math.max(0, Date.now() - date.getTime()) / 60_000);
  const relative = new Intl.RelativeTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    numeric: "auto",
  });

  if (diffMinutes < 1) return lang === "fr" ? "À l’instant" : "Just now";
  if (diffMinutes < 60) return relative.format(-diffMinutes, "minute");

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return relative.format(-diffHours, "hour");

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return relative.format(-diffDays, "day");

  return relative.format(-Math.floor(diffDays / 7), "week");
}

export default function WorkspaceNotificationsButton({ workspaceId, isDark, lang }: Props) {
  const [open, setOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "activity" | "mentions">("all");
  const [loadError, setLoadError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeModalRef = useRef<HTMLButtonElement>(null);
  const requestIdRef = useRef(0);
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
        activity: "Activité",
        mentions: "Mentions",
        all: "Toutes",
        unreadCount: (count: number) => `${count} non lue${count > 1 ? "s" : ""}`,
        retry: "Réessayer",
        loadError: "Impossible de charger les notifications.",
        total: "au total",
      }
    : {
        title: "Notifications",
        allTitle: "All notifications",
        empty: "No notifications.",
        allRead: "Mark all as read",
        viewMore: "View more",
        close: "Close",
        activity: "Activity",
        mentions: "Mentions",
        all: "All",
        unreadCount: (count: number) => `${count} unread`,
        retry: "Try again",
        loadError: "Couldn't load notifications.",
        total: "in total",
      };

  const refresh = useCallback(async () => {
    if (!workspaceId) {
      requestIdRef.current += 1;
      setNotifications([]);
      setLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setLoadError(false);
      const next = await fetchWorkspaceNotifications(workspaceId);
      if (requestId === requestIdRef.current) setNotifications(next);
    } catch (error) {
      if (requestId === requestIdRef.current) setLoadError(true);
      console.warn("[Stone] Could not load workspace notifications:", error);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    // Clear the previous workspace immediately to prevent stale notifications
    // from flashing when the user switches between personal and team workspaces.
    setNotifications([]);
    setOpen(false);
    setAllOpen(false);
    setFilter("all");
    setLoadError(false);

    if (!workspaceId) {
      setLoading(false);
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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeModalRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAllOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [allOpen]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read_at).length,
    [notifications]
  );
  const mentionCount = useMemo(
    () => notifications.filter((item) => item.notification_type === "post_mention").length,
    [notifications]
  );
  const activityCount = notifications.length - mentionCount;

  const visibleNotifications = useMemo(() => {
    if (filter === "mentions") {
      return notifications.filter((item) => item.notification_type === "post_mention");
    }
    if (filter === "activity") {
      return notifications.filter((item) => item.notification_type !== "post_mention");
    }
    return notifications;
  }, [filter, notifications]);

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

  const renderNotificationItems = (items: WorkspaceNotification[], compact = false) => items.map((item) => {
    const details = notificationDetails(item, lang);
    const initials = (item.actor_name || (lang === "fr" ? "Membre" : "Member"))
      .trim()
      .split(/\\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => void openNotification(item)}
        className={[
          "w-full text-left transition-colors",
          compact ? "py-3 first:pt-0 last:pb-0" : "py-4 first:pt-0 last:pb-0",
          isDark ? "hover:bg-white/[0.025]" : "hover:bg-black/[0.015]",
        ].join(" ")}
      >
        <span className="flex items-start gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border ${isDark ? "border-white/[0.08] bg-white/[0.07]" : "border-black/[0.06] bg-black/[0.035]"}`}>
            {item.actor_avatar_url ? (
              <img src={item.actor_avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className={`text-[13px] font-semibold tracking-wide ${isDark ? "text-neutral-300" : "text-neutral-600"}`}>
                {initials}
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-start justify-between gap-2">
              <span className="min-w-0 text-[13px] leading-[1.55]">
                {details.actor && <span className="font-semibold">{details.actor}</span>}
                {details.actor && " "}
                <span className={isDark ? "text-neutral-400" : "text-neutral-500"}>{details.action}</span>
                {details.target && (
                  <>
                    {" "}
                    <span className="font-semibold">{details.target}</span>
                  </>
                )}
              </span>
              {!item.read_at && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
            </span>

            <span className={`mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[10px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
              <time>{timestampLabel(item.created_at, lang)}</time>
              <time className="tabular-nums">{timeAgoLabel(item.created_at, lang)}</time>
            </span>
          </span>
        </span>
      </button>
    );
  });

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
          <header className="flex items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <h3 className="text-[13px] font-semibold tracking-[-0.01em]">{copy.title}</h3>
              <p className={`mt-0.5 text-[10px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
                {copy.unreadCount(unreadCount)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={!unreadCount}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors disabled:cursor-default disabled:opacity-35 ${isDark ? "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200" : "text-neutral-500 hover:bg-black/[0.035] hover:text-neutral-800"}`}
            >
              <CheckCheck className="h-3 w-3" />
              {copy.allRead}
            </button>
          </header>
          <div className="max-h-[min(330px,52dvh)] overflow-y-auto px-1">
            {loadError ? (
              <div className="px-3 py-6 text-center">
                <p className={`text-[11px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>{copy.loadError}</p>
                <button type="button" onClick={() => void refresh()} className={`mt-2 text-[10px] font-semibold underline underline-offset-2 ${isDark ? "text-neutral-200" : "text-neutral-700"}`}>
                  {copy.retry}
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-3 py-7 text-center">
                <span className={`mx-auto mb-2 grid h-9 w-9 place-items-center rounded-full ${isDark ? "bg-white/[0.06] text-neutral-500" : "bg-black/[0.04] text-neutral-400"}`}>
                  <Bell className="h-4 w-4" />
                </span>
                <p className={`text-[11px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
                  {loading ? (lang === "fr" ? "Chargement…" : "Loading…") : copy.empty}
                </p>
              </div>
            ) : (
              renderNotificationItems(notifications.slice(0, 3), true)
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setOpen(false);
              setAllOpen(true);
              if (loadError) void refresh();
            }}
            className={[
              "mt-1 flex w-full items-center justify-center gap-2 rounded-xl border-t px-3 py-3 text-[11px] font-semibold transition-colors",
              isDark ? "border-white/[0.07] text-neutral-200 hover:bg-white/[0.045]" : "border-black/[0.06] text-neutral-700 hover:bg-black/[0.025]",
            ].join(" ")}
          >
            {copy.viewMore}
            <span className="text-[14px] leading-none opacity-60">→</span>
          </button>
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
              "flex max-h-[min(760px,86dvh)] w-full max-w-[520px] flex-col gap-6 overflow-hidden rounded-[18px] border p-4 shadow-none md:p-8",
              isDark
                ? "border-white/10 bg-[#151517] text-neutral-100"
                : "border-black/[0.08] bg-white text-neutral-900",
            ].join(" ")}
          >
            <header className="flex shrink-0 items-center justify-between gap-3 pb-5 pt-1">
              <div className="min-w-0">
                <h2 id="stone-notifications-modal-title" className="text-base font-semibold leading-none tracking-[-0.006em]">
                  {copy.allTitle}
                </h2>
                <p className={`mt-1.5 text-[11px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
                  {notifications.length} {copy.total} · {copy.unreadCount(unreadCount)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => void markAllRead()}
                  disabled={!unreadCount}
                  title={copy.allRead}
                  aria-label={copy.allRead}
                  className={`grid h-8 w-8 place-items-center rounded-lg transition-colors disabled:opacity-35 ${isDark ? "text-neutral-400 hover:bg-white/[0.07] hover:text-white" : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"}`}
                >
                  <CheckCheck className="h-4 w-4" />
                </button>
                <button
                  ref={closeModalRef}
                  type="button"
                  onClick={() => setAllOpen(false)}
                  aria-label={copy.close}
                  title={copy.close}
                  className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${isDark ? "text-neutral-400 hover:bg-white/[0.07] hover:text-white" : "text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900"}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            <div className={`flex shrink-0 items-center gap-1.5 border-b pb-4 ${isDark ? "border-white/[0.07]" : "border-black/[0.06]"}`}>
              {([
                { key: "all", label: copy.all, count: notifications.length },
                { key: "activity", label: copy.activity, count: activityCount },
                { key: "mentions", label: copy.mentions, count: mentionCount },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  aria-pressed={filter === tab.key}
                  className={[
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors",
                    filter === tab.key
                      ? isDark ? "bg-white/[0.1] text-white" : "bg-black/[0.055] text-neutral-900"
                      : isDark ? "text-neutral-400 hover:bg-white/[0.05]" : "text-neutral-500 hover:bg-black/[0.035]",
                  ].join(" ")}
                >
                  {tab.label}
                  <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] ${filter === tab.key ? (isDark ? "bg-white/[0.12]" : "bg-black/[0.07]") : (isDark ? "bg-white/[0.06]" : "bg-black/[0.04]")}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-2">
              {loadError ? (
                <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                  <p className={`text-[12px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>{copy.loadError}</p>
                  <button type="button" onClick={() => void refresh()} className={`mt-3 rounded-lg px-3 py-2 text-[11px] font-semibold ${isDark ? "bg-white/[0.08] text-white hover:bg-white/[0.12]" : "bg-black/[0.05] text-neutral-800 hover:bg-black/[0.08]"}`}>
                    {copy.retry}
                  </button>
                </div>
              ) : visibleNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                  <span className={`mb-3 grid h-12 w-12 place-items-center rounded-2xl ${isDark ? "bg-white/[0.06] text-neutral-500" : "bg-black/[0.04] text-neutral-400"}`}>
                    <Bell className="h-5 w-5" />
                  </span>
                  <p className={`text-[13px] font-medium ${isDark ? "text-neutral-300" : "text-neutral-700"}`}>
                    {loading ? (lang === "fr" ? "Chargement…" : "Loading…") : filter === "mentions" ? (lang === "fr" ? "Aucune mention" : "No mentions") : filter === "activity" ? (lang === "fr" ? "Aucune activité" : "No activity") : copy.empty}
                  </p>
                  <p className={`mt-1 text-[11px] ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
                    {filter === "mentions" ? (lang === "fr" ? "Lorsqu’un membre te mentionnera, tu retrouveras son message ici." : "When a teammate mentions you, it will appear here.") : (lang === "fr" ? "Les nouveautés de votre espace apparaîtront ici." : "New activity in your workspace will show up here.")}
                  </p>
                </div>
              ) : (
                <div className={`flex flex-col divide-y divide-dashed ${isDark ? "divide-white/[0.1]" : "divide-black/[0.09]"}`}>
                  {renderNotificationItems(visibleNotifications)}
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
