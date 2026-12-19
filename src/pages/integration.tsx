import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { useDialog } from "../hooks/useDialog";
import { createPortal } from "react-dom";
import { useTheme } from "../hooks/useTheme";
import { useLanguage, type AppLanguage } from "../hooks/useLanguage";
import DashboardSidebar, {
  useSidebarOffset,
  useFavorites,
} from "../components/DashboardSidebar";
import BottomBar, { type BottomBarTab } from "../components/Bottombar";
import NewPostModal, {
  type NewPostPayload,
  submitNewPost,
} from "../components/Newpostmodal";
import HelpChatButton from "../components/Helpchatbutton";
import {
  ClaudeIcon,
  ChatGPTIcon,
  GrokIcon,
  PerplexityIcon,
  GoogleIcon,
  DropboxIcon,
  GoogleDriveIcon,
  CanvaIcon,
} from "../components/IntegrationIcons";
import {
  getCanvaAuthUrl,
  getCanvaStatus,
  openCanvaPopup,
  waitForCanvaConnection,
  disconnectCanva,
} from "../services/canva";
import {
  getDropboxAuthUrl,
  getDropboxStatus,
  disconnectDropbox,
} from "../services/dropbox";
import {
  getGoogleDriveAuthUrl,
  getGoogleDriveStatus,
  disconnectGoogleDrive,
} from "../services/googledrive";
import {
  getGooglePhotosAuthUrl,
  getGooglePhotosStatus,
  disconnectGooglePhotos,
} from "../services/googlephotos";

/** Route de cette page dans la sidebar (section Favorite). */
const PAGE_ROUTE = "integrations";

/* ============================================================
   MOBILE
============================================================ */
const MOBILE_QUERY = "(max-width: 767px)";

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState<boolean>(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia(MOBILE_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

/* ============================================================
   BOTTOM SHEET (mobile) — feuille glissable, comme sur Home
============================================================ */
function BottomSheet({
  isDark,
  title,
  onClose,
  children,
}: {
  isDark: boolean;
  title: string;
  onClose: () => void;
  children: (close: () => void) => React.ReactNode;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startT: number } | null>(null);

  const [shown, setShown] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragY, setDragY] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setShown(true))
    );
    return () => cancelAnimationFrame(id);
  }, []);

  const requestClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    setDragging(false);
    window.setTimeout(onClose, 300);
  }, [closing, onClose]);

  useDialog({ open: true, onClose: requestClose, ref: sheetRef });

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (closing) return;
    drag.current = { startY: e.clientY, startT: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    setDragY(Math.max(0, e.clientY - d.startY));
  };

  const onDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);

    const dy = Math.max(0, e.clientY - d.startY);
    const velocity = dy / Math.max(1, performance.now() - d.startT);
    const height = sheetRef.current?.offsetHeight ?? 500;

    if (dy > height * 0.25 || velocity > 0.5) requestClose();
    else setDragY(0);
  };

  const hidden = closing || !shown;
  const height = sheetRef.current?.offsetHeight ?? 600;
  const backdropOpacity = hidden ? 0 : 1 - Math.min(1, dragY / height);
  const ease = "cubic-bezier(0.32, 0.72, 0, 1)";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        style={{
          opacity: backdropOpacity,
          transition: dragging ? "none" : `opacity 300ms ${ease}`,
        }}
        onClick={requestClose}
      />
      <div
        ref={sheetRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          transform: hidden ? "translateY(100%)" : `translateY(${dragY}px)`,
          transition: dragging ? "none" : `transform 300ms ${ease}`,
          willChange: "transform",
        }}
        className={[
          "relative z-10 flex max-h-[92dvh] w-full flex-col overflow-y-auto overscroll-contain border p-4 shadow-2xl",
          "rounded-t-3xl pb-[calc(1rem+env(safe-area-inset-bottom))]",
          isDark
            ? "border-white/[0.08] bg-[#101012]"
            : "border-black/[0.06] bg-[#f6f4f0]",
        ].join(" ")}
      >
        <div
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          className="-mx-4 -mt-4 mb-1 shrink-0 cursor-grab touch-none select-none px-4 pb-3 pt-3 active:cursor-grabbing"
        >
          <div
            className={[
              "mx-auto mb-3 h-1.5 w-12 rounded-full",
              isDark ? "bg-white/25" : "bg-black/15",
            ].join(" ")}
          />
          <h2
            className={[
              "truncate text-center text-[17px] font-semibold tracking-[-0.02em]",
              isDark ? "text-white" : "text-neutral-900",
            ].join(" ")}
          >
            {title}
          </h2>
        </div>

        {children(requestClose)}
      </div>
    </div>,
    document.body
  );
}

/* ============================================================
   SHELL (aligné sur Home)
============================================================ */

const pageBgClass = (isDark: boolean) =>
  isDark ? "bg-[#09090a]" : "bg-[#f5f3ef]";

const mainPanelClass = (isDark: boolean) =>
  isDark
    ? "border-white/[0.07] bg-[#0f0f11]"
    : "border-black/[0.06] bg-white";

const mutedClass = (isDark: boolean) =>
  isDark ? "text-neutral-500" : "text-neutral-500";

const strongClass = (isDark: boolean) =>
  isDark ? "text-white" : "text-neutral-900";

const focusRingClass = (isDark: boolean) =>
  isDark
    ? "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
    : "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25";

/* ============================================================
   ICONS
============================================================ */

function PlugIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[17px] w-[17px] sm:h-4 sm:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 3v4M15 3v4" />
      <path d="M6.5 7h11v4.5a5.5 5.5 0 0 1-11 0V7Z" />
      <path d="M12 17v4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.4" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function BookmarkIcon({
  className,
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "h-4 w-4"}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.8L6 20V5.5a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "h-[20px] w-[20px]"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 sm:h-4 sm:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21v-5h5" />
    </svg>
  );
}

function DisconnectIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
    </svg>
  );
}

function GooglePhotosIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M12 2a5 5 0 0 1 5 5v5h-5V2Z" />
      <path fill="#4285F4" d="M22 12a5 5 0 0 1-5 5h-5v-5h10Z" />
      <path fill="#34A853" d="M12 22a5 5 0 0 1-5-5v-5h5v10Z" />
      <path fill="#FBBC04" d="M2 12a5 5 0 0 1 5-5h5v5H2Z" />
    </svg>
  );
}

/* ============================================================
   DATA
============================================================ */

type IntegrationKind = "native" | "mcp";

type IntegrationCardData = {
  title: string;
  body: string;
  category: string;
  kind: IntegrationKind;
};

const CATEGORY_AI = "AI assistants";
const CATEGORY_MEDIA = "Media & import";

const INTEGRATIONS: IntegrationCardData[] = [
  { title: "ChatGPT", category: CATEGORY_AI, kind: "mcp", body: "Reach your Stone workspaces from any MCP-compatible assistant." },
  { title: "Claude", category: CATEGORY_AI, kind: "mcp", body: "Analyze your content and drive Stone from Claude through MCP." },
  { title: "Gemini", category: CATEGORY_AI, kind: "mcp", body: "Link your Stone workspace to a compatible AI assistant." },
  { title: "Perplexity", category: CATEGORY_AI, kind: "mcp", body: "Bring research and content workflows into Stone." },
  { title: "Grok", category: CATEGORY_AI, kind: "mcp", body: "Browse and organize Stone from a compatible assistant." },
  { title: "Canva", category: CATEGORY_MEDIA, kind: "native", body: "Import your Canva designs straight into your posts." },
  { title: "Google Drive", category: CATEGORY_MEDIA, kind: "native", body: "Find your Drive files and media in your library." },
  { title: "Google Photos", category: CATEGORY_MEDIA, kind: "native", body: "Import photos and videos from your Google library." },
  { title: "Dropbox", category: CATEGORY_MEDIA, kind: "native", body: "Use your Dropbox media without leaving Stone." },
];

type FilterId = "all" | "ai" | "media" | "connected";

const FILTER_IDS: FilterId[] = ["all", "ai", "media", "connected"];

function localizedCategory(category: string, lang: AppLanguage): string {
  if (lang === "fr") {
    return category === CATEGORY_AI ? "Assistants IA" : "Médias et import";
  }
  return category;
}

function localizedIntegrationBody(title: string, lang: AppLanguage): string {
  const copy: Record<string, { fr: string; en: string }> = {
    ChatGPT: {
      fr: "Accédez à vos espaces Stone depuis tout assistant compatible avec MCP.",
      en: "Reach your Stone workspaces from any MCP-compatible assistant.",
    },
    Claude: {
      fr: "Analysez vos contenus et pilotez Stone depuis Claude grâce à MCP.",
      en: "Analyze your content and drive Stone from Claude through MCP.",
    },
    Gemini: {
      fr: "Reliez votre espace Stone à un assistant IA compatible.",
      en: "Link your Stone workspace to a compatible AI assistant.",
    },
    Perplexity: {
      fr: "Intégrez la recherche et la création de contenu à votre flux Stone.",
      en: "Bring research and content workflows into Stone.",
    },
    Grok: {
      fr: "Consultez et organisez Stone depuis un assistant compatible.",
      en: "Browse and organize Stone from a compatible assistant.",
    },
    Canva: {
      fr: "Importez directement vos créations Canva dans vos publications.",
      en: "Import your Canva designs straight into your posts.",
    },
    "Google Drive": {
      fr: "Retrouvez vos fichiers et médias Drive dans votre bibliothèque.",
      en: "Find your Drive files and media in your library.",
    },
    "Google Photos": {
      fr: "Importez des photos et vidéos depuis votre bibliothèque Google.",
      en: "Import photos and videos from your Google library.",
    },
    Dropbox: {
      fr: "Utilisez vos médias Dropbox sans quitter Stone.",
      en: "Use your Dropbox media without leaving Stone.",
    },
  };
  return copy[title]?.[lang] ?? title;
}

function localizedFilterLabel(id: FilterId, lang: AppLanguage): string {
  const labels: Record<FilterId, Record<AppLanguage, string>> = {
    all: { fr: "Tout", en: "All" },
    ai: { fr: "Assistants IA", en: "AI assistants" },
    media: { fr: "Médias et import", en: "Media & import" },
    connected: { fr: "Connectées", en: "Connected" },
  };
  return labels[id][lang];
}

const ICONS: Record<string, (props: { className?: string }) => ReactElement | null> = {
  Claude: ClaudeIcon,
  ChatGPT: ChatGPTIcon,
  Grok: GrokIcon,
  Perplexity: PerplexityIcon,
  Dropbox: DropboxIcon,
  Canva: CanvaIcon,
  "Google Drive": GoogleDriveIcon,
  "Google Photos": GooglePhotosIcon,
  Gemini: GoogleIcon,
};
const MCP_ENDPOINT = "https://stone-mcp.onrender.com/mcp";


/* ============================================================
   ROW
============================================================ */

type ServiceConnection = {
  /** false tant que l'état de connexion n'a pas été vérifié. */
  ready: boolean;
  connected: boolean;
  busy: boolean;
  error: string | null;
  onConnect: () => void;
  onReconnect: () => void;
  onDisconnect: () => void;
};

const outlineButtonClass = (isDark: boolean) =>
  [
    "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[10px] border px-3.5 text-[13px] font-medium",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out",
    "active:scale-[0.97] disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100",
    focusRingClass(isDark),
    isDark
      ? "border-white/[0.12] bg-white/[0.05] text-neutral-100 hover:border-white/[0.2] hover:bg-white/[0.09]"
      : "border-black/[0.1] bg-white text-neutral-800 shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:border-black/[0.18] hover:bg-neutral-50 hover:shadow-[0_2px_6px_rgba(15,23,42,0.08)]",
  ].join(" ");

function IntegrationRow({
  data,
  isDark,
  service,
  index,
  copied,
  onCopy,
  lang,
}: {
  data: IntegrationCardData;
  isDark: boolean;
  lang: AppLanguage;
  service?: ServiceConnection;
  index: number;
  copied: boolean;
  onCopy: () => void;
}) {
  const Icon = ICONS[data.title];
  const isFrench = lang === "fr";
  const body = localizedIntegrationBody(data.title, lang);
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen || isMobile) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, isMobile]);

  const menuItemClass = (danger: boolean) =>
    [
      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors duration-150 disabled:opacity-40",
      focusRingClass(isDark),
      danger
        ? isDark
          ? "text-rose-400 hover:bg-rose-500/[0.1]"
          : "text-rose-600 hover:bg-rose-500/[0.07]"
        : isDark
          ? "text-neutral-200 hover:bg-white/[0.07]"
          : "text-neutral-700 hover:bg-black/[0.04]",
    ].join(" ");

  let action: React.ReactNode;
  if (service && !service.ready) {
    action = (
      <span
        aria-hidden="true"
        className={["h-9 w-24 animate-pulse rounded-[10px]", isDark ? "bg-white/[0.07]" : "bg-black/[0.06]"].join(" ")}
      />
    );
  } else if (service?.connected) {
    action = (
      <div ref={menuRef} className="relative flex items-center gap-2.5">
        <span
          className={[
            "integ-fade hidden items-center gap-1.5 text-[13px] font-medium sm:inline-flex",
            isDark ? "text-neutral-300" : "text-neutral-600",
          ].join(" ")}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          {isFrench ? "Connecté" : "Connected"}
        </span>
        <button
          type="button"
          aria-label={isFrench ? `Gérer ${data.title}` : `Manage ${data.title}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen || sheetOpen}
          disabled={service.busy}
          onClick={() => (isMobile ? setSheetOpen(true) : setMenuOpen((v) => !v))}
          className={[outlineButtonClass(isDark), "w-9 px-0"].join(" ")}
        >
          {service.busy ? <Spinner /> : <MoreIcon />}
        </button>

        {menuOpen && !isMobile && (
          <div
            role="menu"
            className={[
              "integ-pop absolute right-0 top-11 z-50 w-48 rounded-xl border p-1.5",
              isDark
                ? "border-white/[0.1] bg-[#1b1b1f] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                : "border-black/[0.08] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.14)]",
            ].join(" ")}
          >
            <button type="button" role="menuitem" disabled={service.busy} onClick={() => { setMenuOpen(false); service.onReconnect(); }} className={menuItemClass(false)}>
              <RefreshIcon />
              {isFrench ? "Reconnecter" : "Reconnect"}
            </button>
            <div className={["my-1 h-px", isDark ? "bg-white/[0.07]" : "bg-black/[0.06]"].join(" ")} />
            <button type="button" role="menuitem" disabled={service.busy} onClick={() => { setMenuOpen(false); service.onDisconnect(); }} className={menuItemClass(true)}>
              <DisconnectIcon />
              {isFrench ? "Déconnecter" : "Disconnect"}
            </button>
          </div>
        )}

        {sheetOpen && isMobile && (
          <BottomSheet isDark={isDark} title={data.title} onClose={() => setSheetOpen(false)}>
            {(close) => (
              <div role="menu" className="flex flex-col gap-1 pt-1">
                <button type="button" role="menuitem" disabled={service.busy} onClick={() => { close(); service.onReconnect(); }} className={[menuItemClass(false), "min-h-14 rounded-2xl text-[15px] font-semibold"].join(" ")}>
                  <RefreshIcon />
                  {isFrench ? "Reconnecter" : "Reconnect"}
                </button>
                <button type="button" role="menuitem" disabled={service.busy} onClick={() => { close(); service.onDisconnect(); }} className={[menuItemClass(true), "min-h-14 rounded-2xl text-[15px] font-semibold"].join(" ")}>
                  <DisconnectIcon />
                  {isFrench ? "Déconnecter" : "Disconnect"}
                </button>
              </div>
            )}
          </BottomSheet>
        )}
      </div>
    );
  } else if (service) {
    action = (
      <button
        type="button"
        onClick={service.onConnect}
        disabled={service.busy}
        aria-busy={service.busy}
        aria-label={isFrench ? `Connecter ${data.title}` : `Connect ${data.title}`}
        className={outlineButtonClass(isDark)}
      >
        {service.busy ? (
          <>
            <Spinner />
            <span className="hidden sm:inline">{isFrench ? "Connexion…" : "Connecting"}</span>
          </>
        ) : (
          (isFrench ? "Connecter" : "Connect")
        )}
      </button>
    );
  } else {
    action = (
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? (isFrench ? "Adresse MCP copiée" : "MCP address copied") : (isFrench ? `Connecter ${data.title}` : `Connect ${data.title}`)}
        className={outlineButtonClass(isDark)}
      >
        <span key={copied ? "done" : "idle"} className="integ-fade inline-flex items-center gap-2">
          {copied ? (
            <>
              <CheckIcon className="h-4 w-4 text-emerald-500" />
              {isFrench ? "Copié" : "Copied"}
            </>
          ) : (
(isFrench ? "Connecter" : "Connect")
          )}
        </span>
      </button>
    );
  }

  return (
    <li
      style={{ "--i": index + 3 } as React.CSSProperties}
      className={[
        "integ-rise -mx-3 flex min-w-0 items-center gap-3.5 rounded-xl px-3 py-3.5 transition-colors duration-200 motion-reduce:transition-none sm:gap-4 sm:py-4",
        isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.025]",
      ].join(" ")}
    >
      <div
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
          isDark
            ? "border-white/[0.1] bg-[#1c1c20]"
            : "border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.07)]",
        ].join(" ")}
      >
        {Icon ? <Icon className="h-6 w-6" /> : <PlugIcon />}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className={["truncate text-[14px] font-medium leading-5 sm:text-[15px]", strongClass(isDark)].join(" ")}>
          {data.title}
        </h3>
        <p className={["mt-0.5 line-clamp-2 text-[13px] leading-[1.45] sm:text-[14px]", mutedClass(isDark)].join(" ")}>
          {body}
        </p>
        {service?.error && (
          <p role="alert" className="mt-1 text-[12px] leading-relaxed text-red-500">
            {service.error}
          </p>
        )}
      </div>

      <div className="shrink-0">{action}</div>
    </li>
  );
}

/* ============================================================
   PAGE
============================================================ */

type IntegrationsProps = { embedded?: boolean };

export default function Integrations({ embedded = false }: IntegrationsProps) {
  const lang = useLanguage();
  const isFrench = lang === "fr";
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const sidebarOffset = useSidebarOffset();
  const isMobile = useIsMobile();

  const { isFavorite, toggle: toggleFavorite } = useFavorites();
  const saved = isFavorite(PAGE_ROUTE);


  const [isNewPostOpen, setIsNewPostOpen] = useState(false);

  /** true une fois l'état de connexion de chaque service connu (succès ou échec). */
  const [checked, setChecked] = useState({
    canva: false,
    dropbox: false,
    gdrive: false,
    gphotos: false,
  });
  const markChecked = useCallback(
    (key: "canva" | "dropbox" | "gdrive" | "gphotos") =>
      setChecked((prev) => (prev[key] ? prev : { ...prev, [key]: true })),
    []
  );

  const [canvaConnected, setCanvaConnected] = useState(false);
  const [canvaBusy, setCanvaBusy] = useState(false);
  const [canvaError, setCanvaError] = useState<string | null>(null);

  const [dropboxConnected, setDropboxConnected] = useState(false);
  const [dropboxBusy, setDropboxBusy] = useState(false);
  const [dropboxError, setDropboxError] = useState<string | null>(null);

  const [gdriveConnected, setGdriveConnected] = useState(false);
  const [gdriveBusy, setGdriveBusy] = useState(false);
  const [gdriveError, setGdriveError] = useState<string | null>(
    () => new URLSearchParams(window.location.search).has("gdrive_error") ? (lang === "fr" ? "Impossible de connecter Google Drive. Réessayez." : "Could not connect Google Drive. Please try again.") : null
  );

  const [gphotosConnected, setGphotosConnected] = useState(false);
  const [gphotosBusy, setGphotosBusy] = useState(false);
  const [gphotosError, setGphotosError] = useState<string | null>(
    () => new URLSearchParams(window.location.search).has("gphotos_error") ? (lang === "fr" ? "Impossible de connecter Google Photos. Réessayez." : "Could not connect Google Photos. Please try again.") : null
  );

  useEffect(() => {
    let active = true;

    getCanvaStatus()
      .then((status) => {
        if (!active) return;
        setCanvaConnected(status.connected);
      })
      .catch((error: unknown) => {
        console.warn("[Stone] Could not check Canva connection:", error);
        if (active) {
          setCanvaError(
            lang === "fr" ? "Impossible de vérifier la connexion Canva." : "Could not check the Canva connection."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("canva");
      });

    return () => {
      active = false;
    };
  }, [markChecked, lang]);

  useEffect(() => {
    let active = true;

    getDropboxStatus()
      .then((status) => {
        if (!active) return;
        setDropboxConnected(status.connected);
      })
      .catch((error: unknown) => {
        console.warn("[Stone] Could not check Dropbox connection:", error);
        if (active) {
          setDropboxError(
            lang === "fr" ? "Impossible de vérifier la connexion Dropbox." : "Could not check the Dropbox connection."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("dropbox");
      });

    return () => {
      active = false;
    };
  }, [markChecked, lang]);

  useEffect(() => {
    let active = true;

    getGoogleDriveStatus()
      .then((status) => {
        if (active) setGdriveConnected(status.connected);
      })
      .catch((error: unknown) => {
        console.warn("[Stone] Could not check Google Drive connection:", error);
        if (active) {
          setGdriveError(
            lang === "fr" ? "Impossible de vérifier la connexion Google Drive." : "Could not check the Google Drive connection."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("gdrive");
      });

    return () => {
      active = false;
    };
  }, [markChecked, lang]);

  useEffect(() => {
    let active = true;

    getGooglePhotosStatus()
      .then((status) => {
        if (active) setGphotosConnected(status.connected);
      })
      .catch((error: unknown) => {
        console.warn("[Stone] Could not check Google Photos connection:", error);
        if (active) {
          setGphotosError(
            lang === "fr" ? "Impossible de vérifier la connexion Google Photos." : "Could not check the Google Photos connection."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("gphotos");
      });

    return () => {
      active = false;
    };
  }, [markChecked, lang]);


  const handleBottomBarChange = (id: BottomBarTab) => {
    switch (id) {
      case "add":
        setIsNewPostOpen(true);
        break;
    }
  };

  const handleCreatePost = (payload: NewPostPayload) => submitNewPost(payload);

  const handleCanvaConnect = async () => {
    if (canvaBusy || canvaConnected) return;

    const popup = openCanvaPopup();
    if (!popup) {
      setCanvaError(
        lang === "fr" ? "Autorisez les fenêtres pop-up pour ce site, puis réessayez." : "Allow pop-up windows for this site, then try again."
      );
      return;
    }

    setCanvaError(null);
    setCanvaBusy(true);

    try {
      popup.document.body.innerText = lang === "fr" ? "Ouverture de Canva…" : "Opening Canva…";
      popup.location.href = await getCanvaAuthUrl();

      const connected = await waitForCanvaConnection(popup);
      if (!connected) {
        throw new Error(lang === "fr" ? "La connexion Canva n’a pas été terminée." : "The Canva connection was not completed.");
      }

      setCanvaConnected(true);
      popup.close();
    } catch (error) {
      console.error("[Stone] Integration Canva connect failed:", error);
      popup.close();
      setCanvaError(
        lang === "fr" ? "Impossible de connecter Canva. Réessayez." : "Could not connect Canva. Please try again."
      );
    } finally {
      setCanvaBusy(false);
    }
  };

  const handleCanvaReconnect = async () => {
    if (canvaBusy) return;

    setCanvaError(null);
    setCanvaBusy(true);
    let redirecting = false;

    try {
      await disconnectCanva();
      setCanvaConnected(false);

      const url = await getCanvaAuthUrl();
      redirecting = true;
      window.location.assign(url);
    } catch (error) {
      console.error("[Stone] Integration Canva action failed:", error);
      setCanvaError(
        lang === "fr" ? "Impossible de reconnecter Canva. Réessayez." : "Could not reconnect Canva. Please try again."
      );
    } finally {
      if (!redirecting) setCanvaBusy(false);
    }
  };

  const handleCanvaDisconnect = async () => {
    if (canvaBusy) return;

    setCanvaError(null);
    setCanvaBusy(true);

    try {
      await disconnectCanva();
      setCanvaConnected(false);
    } catch (error) {
      console.error("[Stone] Integration Canva action failed:", error);
      setCanvaError(
        lang === "fr" ? "Impossible de déconnecter Canva. Réessayez." : "Could not disconnect Canva. Please try again."
      );
    } finally {
      setCanvaBusy(false);
    }
  };

  const handleDropboxDisconnect = async () => {
    if (dropboxBusy) return;

    setDropboxError(null);
    setDropboxBusy(true);

    try {
      await disconnectDropbox();
      setDropboxConnected(false);
    } catch (error) {
      console.error("[Stone] Integration Dropbox action failed:", error);
      setDropboxError(
        lang === "fr" ? "Impossible de déconnecter Dropbox. Réessayez." : "Could not disconnect Dropbox. Please try again."
      );
    } finally {
      setDropboxBusy(false);
    }
  };

  const handleDropboxConnect = async (reconnect = false) => {
    if (dropboxBusy || (dropboxConnected && !reconnect)) return;

    setDropboxError(null);
    setDropboxBusy(true);

    try {
      const { url } = await getDropboxAuthUrl();
      const authUrl = new URL(url);
      const hostname = authUrl.hostname.toLowerCase();
      if (
        authUrl.protocol !== "https:" ||
        (hostname !== "dropbox.com" && !hostname.endsWith(".dropbox.com"))
      ) {
        throw new Error(lang === "fr" ? "Le backend a renvoyé une URL Dropbox invalide." : "The backend returned an invalid Dropbox URL.");
      }

      if (reconnect) {
        authUrl.searchParams.set("force_reapprove", "true");
        authUrl.searchParams.set("force_reauthentication", "false");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      console.error("[Stone] Integration Dropbox action failed:", error);
      setDropboxError(
        lang === "fr" ? "Impossible de démarrer la connexion Dropbox. Réessayez." : "Could not start the Dropbox connection. Please try again."
      );
      setDropboxBusy(false);
    }
  };

  const handleGDriveDisconnect = async () => {
    if (gdriveBusy) return;

    setGdriveError(null);
    setGdriveBusy(true);

    try {
      await disconnectGoogleDrive();
      setGdriveConnected(false);
    } catch (error) {
      console.error("[Stone] Integration Gdrive action failed:", error);
      setGdriveError(
        lang === "fr" ? "Impossible de déconnecter Google Drive. Réessayez." : "Could not disconnect Google Drive. Please try again."
      );
    } finally {
      setGdriveBusy(false);
    }
  };

  const handleGDriveConnect = async () => {
    if (gdriveBusy) return;

    setGdriveError(null);
    setGdriveBusy(true);

    try {
      const { url } = await getGoogleDriveAuthUrl();
      const authUrl = new URL(url);

      if (
        authUrl.protocol !== "https:" ||
        authUrl.hostname.toLowerCase() !== "accounts.google.com"
      ) {
        throw new Error(lang === "fr" ? "Le backend a renvoyé une URL Google invalide." : "The backend returned an invalid Google URL.");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      console.error("[Stone] Integration Gdrive action failed:", error);
      setGdriveError(
        lang === "fr" ? "Impossible de démarrer la connexion Google Drive. Réessayez." : "Could not start the Google Drive connection. Please try again."
      );
      setGdriveBusy(false);
    }
  };

  const handleGPhotosDisconnect = async () => {
    if (gphotosBusy) return;

    setGphotosError(null);
    setGphotosBusy(true);

    try {
      await disconnectGooglePhotos();
      setGphotosConnected(false);
    } catch (error) {
      console.error("[Stone] Integration Gphotos action failed:", error);
      setGphotosError(
        lang === "fr" ? "Impossible de déconnecter Google Photos. Réessayez." : "Could not disconnect Google Photos. Please try again."
      );
    } finally {
      setGphotosBusy(false);
    }
  };

  const handleGPhotosConnect = async () => {
    if (gphotosBusy) return;

    setGphotosError(null);
    setGphotosBusy(true);

    try {
      const { url } = await getGooglePhotosAuthUrl();
      const authUrl = new URL(url);

      if (
        authUrl.protocol !== "https:" ||
        authUrl.hostname.toLowerCase() !== "accounts.google.com"
      ) {
        throw new Error(lang === "fr" ? "Le backend a renvoyé une URL Google invalide." : "The backend returned an invalid Google URL.");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      console.error("[Stone] Integration Gphotos action failed:", error);
      setGphotosError(
        lang === "fr" ? "Impossible de démarrer la connexion Google Photos. Réessayez." : "Could not start the Google Photos connection. Please try again."
      );
      setGphotosBusy(false);
    }
  };

  const services: Record<string, ServiceConnection> = {
    Canva: {
      ready: checked.canva,
      connected: canvaConnected,
      busy: canvaBusy,
      error: canvaError,
      onConnect: () => handleCanvaConnect(),
      onReconnect: handleCanvaReconnect,
      onDisconnect: handleCanvaDisconnect,
    },
    Dropbox: {
      ready: checked.dropbox,
      connected: dropboxConnected,
      busy: dropboxBusy,
      error: dropboxError,
      onConnect: () => handleDropboxConnect(),
      onReconnect: () => handleDropboxConnect(true),
      onDisconnect: handleDropboxDisconnect,
    },
    "Google Drive": {
      ready: checked.gdrive,
      connected: gdriveConnected,
      busy: gdriveBusy,
      error: gdriveError,
      onConnect: handleGDriveConnect,
      onReconnect: handleGDriveConnect,
      onDisconnect: handleGDriveDisconnect,
    },
    "Google Photos": {
      ready: checked.gphotos,
      connected: gphotosConnected,
      busy: gphotosBusy,
      error: gphotosError,
      onConnect: handleGPhotosConnect,
      onReconnect: handleGPhotosConnect,
      onDisconnect: handleGPhotosDisconnect,
    },
  };

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const handleCopyMcpUrl = useCallback(async (key: string) => {
    try {
      await navigator.clipboard.writeText(MCP_ENDPOINT);
    } catch (error) {
      console.error("Unable to copy the Stone MCP URL:", error);
      return;
    }
    setCopiedKey(key);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopiedKey(null), 1800);
  }, []);

  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // Raccourci « / » pour aller à la recherche.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const [filter, setFilter] = useState<FilterId>("all");
  const filters = FILTER_IDS.map((id) => ({ id, label: localizedFilterLabel(id, lang) }));

  const connectedCount = INTEGRATIONS.filter((i) => services[i.title]?.connected).length;
  const q = query.trim().toLowerCase();
  const visible = INTEGRATIONS.filter((item) => {
    if (q && ![item.title, item.body, localizedIntegrationBody(item.title, lang), localizedCategory(item.category, lang)].some((t) => t.toLowerCase().includes(q))) return false;
    switch (filter) {
      case "ai": return item.category === CATEGORY_AI;
      case "media": return item.category === CATEGORY_MEDIA;
      case "connected": return services[item.title]?.connected === true;
      default: return true;
    }
  });
  const groups =
    filter === "connected"
      ? [{ label: localizedFilterLabel("connected", lang), items: visible }]
      : [CATEGORY_AI, CATEGORY_MEDIA]
          .map((label) => ({ label: localizedCategory(label, lang), items: visible.filter((i) => i.category === label) }))
          .filter((g) => g.items.length > 0);

  const PageContainer = embedded ? "div" : "main";

  return (
    <PageContainer
      className={[
        "relative w-full min-w-0 transition-colors duration-300",
        embedded ? "min-h-0" : "h-dvh min-h-dvh overflow-hidden overscroll-none",
        embedded ? "" : pageBgClass(isDark),
      ].join(" ")}
    >
      {!embedded && <DashboardSidebar theme={theme} />}

      <div
        className={[
          "min-w-0",
          embedded
            ? "w-full"
            : [
                "h-full min-h-0 px-2 py-2 md:py-3 md:pl-0 md:pr-3",
                "max-md:pt-[calc(3.5rem+env(safe-area-inset-top))]",
                "transition-[padding-left] duration-[380ms]",
                "ease-[cubic-bezier(0.4,0,0.2,1)]",
                "motion-reduce:transition-none",
              ].join(" "),
        ].join(" ")}
        style={embedded || isMobile ? undefined : { paddingLeft: sidebarOffset }}
      >
        <div
          className={[
            "min-w-0",
            embedded
              ? "w-full"
              : [
                  "h-full min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain",
                  "rounded-2xl border md:rounded-[28px]",
                  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                  "transition-colors duration-300",
                  mainPanelClass(isDark),
                ].join(" "),
          ].join(" ")}
        >
          <div
            className={[
              "mx-auto flex w-full min-w-0 max-w-[1720px] flex-col",
              embedded
                ? "px-0 pb-0 pt-0"
                : [
                    "px-[clamp(18px,1.8vw,30px)]",
                    "pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-[clamp(16px,3vw,30px)]",
                  ].join(" "),
            ].join(" ")}
          >
            <div className={["w-full max-w-[880px]", embedded ? "" : "mx-auto"].join(" ")}>
              <header
                style={{ "--i": 0 } as React.CSSProperties}
                className="integ-rise flex min-w-0 items-start justify-between gap-4"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="min-w-0">
                    {!embedded && (
                      <h1 className={["text-[22px] font-semibold leading-7 tracking-[-0.025em]", strongClass(isDark)].join(" ")}>
                        {isFrench ? "Intégrations" : "Integrations"}
                      </h1>
                    )}
                    <p className={[embedded ? "" : "mt-0.5", "max-w-[520px] text-[14px] leading-6", mutedClass(isDark)].join(" ")}>
                      {isFrench ? "Connectez les outils que vous utilisez déjà pour créer et importer du contenu dans Stone." : "Connect the tools you already use to create and import content into Stone."}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    aria-live="polite"
                    className={[
                      "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium tabular-nums sm:inline-flex",
                      isDark
                        ? "border-white/[0.1] bg-white/[0.04] text-neutral-300"
                        : "border-black/[0.08] bg-white text-neutral-600 shadow-[0_1px_2px_rgba(15,23,42,0.05)]",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                        connectedCount > 0 ? "bg-emerald-500" : isDark ? "bg-neutral-600" : "bg-neutral-300",
                      ].join(" ")}
                      aria-hidden="true"
                    />
                    {isFrench ? `${connectedCount} sur ${INTEGRATIONS.length} connectées` : `${connectedCount} of ${INTEGRATIONS.length} connected`}
                  </span>
                  {!embedded && (
                    <button
                      type="button"
                      aria-label={saved ? (isFrench ? "Retirer des favoris" : "Remove from favorites") : (isFrench ? "Ajouter aux favoris" : "Add to favorites")}
                      aria-pressed={saved}
                      title={saved ? (isFrench ? "Retirer des favoris" : "Remove from favorites") : (isFrench ? "Ajouter aux favoris" : "Add to favorites")}
                      onClick={() => toggleFavorite(PAGE_ROUTE)}
                      className={[
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 motion-reduce:transition-none",
                        focusRingClass(isDark),
                        mutedClass(isDark),
                        isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.04]",
                      ].join(" ")}
                    >
                      <BookmarkIcon className="h-[18px] w-[18px]" filled={saved} />
                    </button>
                  )}
                </div>
              </header>

              <div
                style={{ "--i": 1 } as React.CSSProperties}
                className="integ-rise mt-6 flex min-w-0 flex-wrap items-center justify-between gap-3"
              >
                <div
                  role="group"
                  aria-label={isFrench ? "Filtrer les intégrations" : "Filter integrations"}
                  className={[
                    "flex max-w-full gap-1 overflow-x-auto rounded-xl border p-1 [scrollbar-width:none] max-sm:w-full [&::-webkit-scrollbar]:hidden",
                    isDark ? "border-white/[0.08] bg-white/[0.03]" : "border-black/[0.06] bg-[#f6f4f0]",
                  ].join(" ")}
                >
                  {filters.map((f) => {
                    const active = filter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFilter(f.id)}
                        className={[
                          "h-8 shrink-0 rounded-lg px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200 motion-reduce:transition-none",
                          focusRingClass(isDark),
                          active
                            ? isDark
                              ? "bg-white/[0.1] text-white"
                              : "bg-white text-neutral-900 shadow-[0_1px_3px_rgba(15,23,42,0.1)]"
                            : isDark
                              ? "text-neutral-400 hover:text-neutral-100"
                              : "text-neutral-500 hover:text-neutral-900",
                        ].join(" ")}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                <label
                  className={[
                    "group/search flex h-10 min-w-[200px] flex-1 items-center gap-2.5 rounded-xl border px-3 transition-[border-color,box-shadow,max-width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:ring-[3px] sm:max-w-[250px] sm:focus-within:max-w-[320px] motion-reduce:transition-none",
                    isDark
                      ? "border-white/[0.1] bg-white/[0.03] text-neutral-500 hover:border-white/[0.16] focus-within:border-white/[0.28] focus-within:bg-white/[0.05] focus-within:text-neutral-200 focus-within:ring-white/[0.08]"
                      : "border-black/[0.09] bg-white text-neutral-400 shadow-[0_1px_2px_rgba(15,23,42,0.05)] hover:border-black/[0.16] focus-within:border-black/[0.28] focus-within:text-neutral-700 focus-within:shadow-[0_4px_14px_-6px_rgba(15,23,42,0.18)] focus-within:ring-black/[0.05]",
                  ].join(" ")}
                >
                  <SearchIcon />
                  <input
                    ref={searchRef}
                    type="text"
                    inputMode="search"
                    autoComplete="off"
                    spellCheck={false}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        if (query) setQuery("");
                        else e.currentTarget.blur();
                      }
                    }}
                    placeholder={isFrench ? "Rechercher une intégration" : "Search integrations"}
                    aria-label={isFrench ? "Rechercher une intégration" : "Search integrations"}
                    className={[
                      "min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-neutral-400",
                      strongClass(isDark),
                    ].join(" ")}
                  />
                  {query ? (
                    <button
                      type="button"
                      aria-label={isFrench ? "Effacer la recherche" : "Clear search"}
                      onClick={() => {
                        setQuery("");
                        searchRef.current?.focus();
                      }}
                      className={[
                        "integ-fade flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-150",
                        isDark ? "bg-white/[0.12] text-neutral-300 hover:bg-white/[0.2]" : "bg-black/[0.08] text-neutral-600 hover:bg-black/[0.14]",
                      ].join(" ")}
                    >
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  ) : (
                    <kbd
                      aria-hidden="true"
                      className={[
                        "hidden h-5 min-w-5 items-center justify-center rounded-md border px-1.5 font-sans text-[11px] font-medium transition-opacity duration-200 group-focus-within/search:opacity-0 sm:flex",
                        isDark ? "border-white/[0.12] text-neutral-500" : "border-black/[0.1] text-neutral-400",
                      ].join(" ")}
                    >
                      /
                    </kbd>
                  )}
                </label>
              </div>

              {groups.length === 0 ? (
                <div
                  className={[
                    "integ-rise mt-8 rounded-2xl border border-dashed px-6 py-14 text-center",
                    isDark ? "border-white/[0.12]" : "border-black/[0.12]",
                  ].join(" ")}
                >
                  <p className={["text-[15px] font-medium", strongClass(isDark)].join(" ")}>
                    {q ? (isFrench ? `Aucune intégration ne correspond à « ${query.trim()} »` : `No integration matches “${query.trim()}”`) : (isFrench ? "Aucune application connectée pour le moment" : "No connected apps yet")}
                  </p>
                  <p className={["mt-1 text-[14px]", mutedClass(isDark)].join(" ")}>
                    {q ? (isFrench ? "Essayez un autre nom ou effacez le filtre." : "Try another name or clear the filter.") : (isFrench ? "Connectez une application depuis la liste pour la voir apparaître ici." : "Connect an app from the list and it will show up here.")}
                  </p>
                  <button
                    type="button"
                    onClick={() => { setQuery(""); setFilter("all"); }}
                    className={[outlineButtonClass(isDark), "mt-5"].join(" ")}
                  >
                    {isFrench ? "Afficher toutes les intégrations" : "Show all integrations"}
                  </button>
                </div>
              ) : (
                (() => {
                  let rowIndex = 0;
                  return groups.map((group) => (
                    <section key={group.label} className="mt-8" aria-label={group.label}>
                      <h2 className={["mb-3 flex items-center gap-2 text-[13px] font-medium", mutedClass(isDark)].join(" ")}>
                        {group.label}
                        <span
                          className={[
                            "rounded-md px-1.5 py-0.5 text-[11px] tabular-nums",
                            isDark ? "bg-white/[0.07] text-neutral-400" : "bg-black/[0.05] text-neutral-500",
                          ].join(" ")}
                        >
                          {group.items.length}
                        </span>
                      </h2>
                      <ul
                        className={[
                          "divide-y",
                          isDark ? "divide-white/[0.07]" : "divide-black/[0.06]",
                        ].join(" ")}
                      >
                        {group.items.map((item) => (
                          <IntegrationRow
                            key={item.title}
                            data={item}
                            isDark={isDark}
                            service={services[item.title]}
                            index={rowIndex++}
                            copied={copiedKey === item.title}
                            onCopy={() => handleCopyMcpUrl(item.title)}
                            lang={lang}
                          />
                        ))}
                      </ul>
                    </section>
                  ));
                })()
              )}
            </div>
          </div>
        </div>
      </div>

      {!embedded && (
        <>
          {/* BOTTOM BAR */}
          <BottomBar
            isDark={isDark}
            offsetLeft={sidebarOffset}
            onChange={handleBottomBarChange}
            onCreatePost={() => handleBottomBarChange("add")}
          />

          {/* NEW POST */}
          <NewPostModal
            isOpen={isNewPostOpen}
            onClose={() => setIsNewPostOpen(false)}
            isDark={isDark}
            onSubmit={handleCreatePost}
            onRequestOpen={() => setIsNewPostOpen(true)}
          />

          {/* HELP */}
          <HelpChatButton isDark={isDark} />
        </>
      )}
    </PageContainer>
  );
}