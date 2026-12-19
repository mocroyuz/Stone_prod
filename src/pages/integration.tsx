import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { useDialog } from "../hooks/useDialog";
import { createPortal } from "react-dom";
import { useTheme } from "../hooks/useTheme";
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

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "h-[15px] w-[15px]"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >      <path d="M12 5v14M5 12h14" />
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

const INTEGRATIONS: IntegrationCardData[] = [
  { title: "ChatGPT", category: "IA & assistants", kind: "mcp", body: "Accédez à vos workspaces Stone depuis un assistant compatible MCP." },
  { title: "Claude", category: "IA & assistants", kind: "mcp", body: "Analysez vos contenus et pilotez Stone depuis Claude via MCP." },
  { title: "Gemini", category: "IA & assistants", kind: "mcp", body: "Connectez votre environnement Stone à votre assistant IA compatible." },
  { title: "Perplexity", category: "IA & assistants", kind: "mcp", body: "Reliez la recherche et les workflows de contenu à Stone." },
  { title: "Grok", category: "IA & assistants", kind: "mcp", body: "Utilisez un assistant compatible pour consulter et organiser Stone." },
  { title: "Canva", category: "Création & médias", kind: "native", body: "Importez vos designs Canva directement dans vos publications." },
  { title: "Google Drive", category: "Création & médias", kind: "native", body: "Retrouvez vos fichiers et médias Drive dans votre bibliothèque." },
  { title: "Google Photos", category: "Création & médias", kind: "native", body: "Importez vos photos et vidéos depuis votre photothèque Google." },
  { title: "Dropbox", category: "Création & médias", kind: "native", body: "Accédez à vos médias Dropbox sans quitter Stone." },
];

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
   HALO AU SURVOL — suit le curseur sans re-render
============================================================ */

function trackPointer(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

/* ============================================================
   CARD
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

function IntegrationCard({
  data,
  isDark,
  service,
  onAction,
  variant = "catalog",
  index = 0,
}: {
  data: IntegrationCardData;
  isDark: boolean;
  service?: ServiceConnection;
  /** Retourne true quand l'action (copie MCP) a réussi. */
  onAction?: () => boolean | void | Promise<boolean | void>;
  /** "connected" : ligne d'une app connectée ; "catalog" : ligne du catalogue. */
  variant?: "catalog" | "connected";
  /** Position dans la grille, pour l'entrée en cascade. */
  index?: number;
}) {
  const Icon = ICONS[data.title];
  const cardAction = service?.onConnect ?? onAction;
  const isConnectedRow = variant === "connected";
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const handlePlusClick = async () => {
    if (!cardAction) return;
    const result: unknown = await cardAction();
    if (service || result !== true) return;
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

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

  return (
    <article
      onPointerMove={isConnectedRow ? undefined : trackPointer}
      style={{ "--i": index + 2 } as React.CSSProperties}
      className={[
        "integ-rise group relative flex min-w-0 transition-[transform,box-shadow,border-color,background-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        isConnectedRow
          ? [
              "items-center gap-3 border-b px-0 py-3 sm:gap-4 sm:py-3.5",
              isDark ? "border-white/[0.07]" : "border-black/[0.07]",
            ].join(" ")
          : [
              "min-h-[150px] flex-col items-start gap-4 rounded-2xl border p-4 sm:min-h-[158px] sm:p-[18px]",
              "shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:-translate-y-[3px] hover:shadow-[0_16px_36px_-8px_rgba(15,23,42,0.14)] active:translate-y-0 active:duration-150 motion-reduce:hover:translate-y-0",
              isDark
                ? "border-white/[0.09] bg-[#141416] shadow-none hover:border-white/[0.16] hover:bg-[#19191c] hover:shadow-[0_14px_32px_rgba(0,0,0,0.22)]"
                : "border-[#e8e8e8] bg-white hover:border-[#d8d8d8]",
              "focus-within:border-black/[0.18]",
            ].join(" "),
      ].join(" ")}
    >
      {!isConnectedRow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:hidden"
          style={{
            background: isDark
              ? "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.06), transparent 70%)"
              : "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(15,23,42,0.045), transparent 70%)",
          }}
        />
      )}
      <div
        className={[
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border",
          isConnectedRow ? "h-12 w-12 sm:h-[52px] sm:w-[52px]" : "h-10 w-10 rounded-[11px] shadow-[0_1px_3px_rgba(15,23,42,0.08)]",
          isDark
            ? "border-white/[0.12] bg-[#202024] text-neutral-100"
            : "border-black/[0.07] bg-white text-neutral-800",
          !isConnectedRow ? "transition-[transform,box-shadow] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.06] group-hover:shadow-[0_6px_14px_rgba(15,23,42,0.12)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100" : "",
        ].join(" ")}
      >
        {Icon ? (
          <Icon className={isConnectedRow ? "h-6 w-6 sm:h-7 sm:w-7" : "h-6 w-6"} />
        ) : (
          <PlugIcon />
        )}
      </div>

      <div className={isConnectedRow ? "min-w-0 flex-1" : "relative w-full min-w-0"}>
        <h3
          className={[
            "truncate text-[14px] font-medium leading-[1.3] tracking-[-0.01em] sm:text-[15px]",
            strongClass(isDark),
          ].join(" ")}
        >
          {data.title}
        </h3>
        <p
          className={[
            "mt-1 line-clamp-2 text-[13px] leading-[1.45] sm:text-[14px]",
            isDark ? "text-neutral-400" : "text-neutral-500",
          ].join(" ")}
        >
          {data.body}
        </p>
        {service?.connected && (
          <span
            className={[
              "integ-rise mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium",
              isDark
                ? "border-white/[0.1] bg-white/[0.04] text-neutral-300"
                : "border-black/[0.07] bg-[#f6f4f0] text-neutral-600",
            ].join(" ")}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Connecté
          </span>
        )}
        {service?.error && (
          <p role="alert" className="mt-1.5 text-[12px] leading-relaxed text-red-400">
            {service.error}
          </p>
        )}
      </div>

      {service?.connected ? (
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            aria-label={`Options pour ${data.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen || sheetOpen}
            onClick={() => (isMobile ? setSheetOpen(true) : setMenuOpen((v) => !v))}
            className={[
              "flex h-9 items-center justify-center transition-[background-color,color,opacity] duration-200 motion-reduce:transition-none",
              isConnectedRow
                ? "gap-1.5 rounded-lg px-2 text-[13px] sm:px-2.5"
                : "absolute right-3 top-3 z-10 w-9 rounded-lg opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
              focusRingClass(isDark),
              isDark
                ? "text-neutral-400 hover:bg-white/[0.08] hover:text-white"
                : "text-neutral-500 hover:bg-black/[0.055] hover:text-neutral-900",
            ].join(" ")}
          >
            {isConnectedRow ? (
              <>
                <span className="hidden sm:inline">Gérer la connexion</span>
                <ChevronRightIcon className="h-[18px] w-[18px]" />
              </>
            ) : (
              <MoreIcon />
            )}
          </button>

          {menuOpen && !isMobile && (
            <div
              role="menu"
              className={[
                "integ-pop absolute right-0 top-12 z-50 w-48 rounded-xl border p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.14)]",
                isDark ? "border-white/[0.1] bg-[#1b1b1f] shadow-[0_12px_32px_rgba(0,0,0,0.45)]" : "border-black/[0.08] bg-white",
              ].join(" ")}
            >
              <button
                type="button"
                role="menuitem"
                disabled={service.busy}
                onClick={() => { setMenuOpen(false); service.onReconnect(); }}
                className={[
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors duration-150 disabled:opacity-40",
                  isDark ? "text-neutral-200 hover:bg-white/[0.06]" : "text-neutral-700 hover:bg-black/[0.04]",
                ].join(" ")}
              >
                <RefreshIcon />
                Reconnecter
              </button>
              <div className={["my-1 h-px", isDark ? "bg-white/[0.07]" : "bg-black/[0.06]"].join(" ")} />
              <button
                type="button"
                role="menuitem"                disabled={service.busy}
                onClick={() => { setMenuOpen(false); service.onDisconnect(); }}
                className={[
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors duration-150 disabled:opacity-40",
                  isDark ? "text-rose-400 hover:bg-rose-500/[0.08]" : "text-rose-600 hover:bg-rose-500/[0.07]",
                ].join(" ")}
              >
                <DisconnectIcon />
                Déconnecter
              </button>
            </div>
          )}

          {sheetOpen && isMobile && (
            <BottomSheet
              isDark={isDark}
              title={data.title}
              onClose={() => setSheetOpen(false)}
            >
              {(close) => (
                <div role="menu" className="flex flex-col gap-1 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    disabled={service.busy}
                    onClick={() => { close(); service.onReconnect(); }}
                    className={[
                      "flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-semibold disabled:opacity-40",
                      focusRingClass(isDark),
                      isDark ? "text-neutral-200 active:bg-white/[0.06]" : "text-neutral-700 active:bg-black/[0.04]",
                    ].join(" ")}
                  >
                    <RefreshIcon />
                    Reconnecter
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={service.busy}
                    onClick={() => { close(); service.onDisconnect(); }}
                    className={[
                      "flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-semibold disabled:opacity-40",
                      focusRingClass(isDark),
                      isDark ? "text-rose-400 active:bg-rose-500/[0.07]" : "text-rose-600 active:bg-rose-500/[0.07]",
                    ].join(" ")}
                  >
                    <DisconnectIcon />
                    Déconnecter
                  </button>
                </div>
              )}
            </BottomSheet>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handlePlusClick}
          disabled={service?.busy || (service ? !service.ready : false) || !cardAction}
          aria-busy={service?.busy || (service ? !service.ready : false)}
          aria-label={
            copied
              ? "Adresse MCP copiée"
              : service?.onConnect
                ? `Connecter ${data.title}`
                : data.kind === "mcp"
                  ? "Copier l'adresse MCP de Stone"
                  : `Connecter ${data.title}`
          }
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-[background-color,color,opacity,transform] duration-200 disabled:cursor-default active:scale-90 motion-reduce:transition-none motion-reduce:active:scale-100",
            isConnectedRow
              ? ""
              : [
                  "absolute right-3 top-3 z-10 opacity-100",
                  service?.busy || copied
                    ? ""
                    : "md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 md:disabled:opacity-0",
                ].join(" "),
            service?.busy || (service && !service.ready) ? "animate-pulse" : "",
            copied ? (isDark ? "text-emerald-400" : "text-emerald-600") : "",
            focusRingClass(isDark),
            isDark
              ? "text-neutral-300 hover:bg-white/[0.12] hover:text-white"
              : "text-neutral-700 hover:bg-black/[0.09] hover:text-neutral-950",
          ].join(" ")}
        >
          {copied ? (
            <span key="check" className="integ-icon-swap flex">
              <CheckIcon />
            </span>
          ) : (
            <span key="plus" className="integ-icon-swap flex">
              <PlusIcon />
            </span>
          )}
        </button>
      )}
    </article>
  );
}

/* ============================================================
   PAGE
============================================================ */

type IntegrationsProps = { embedded?: boolean };

export default function Integrations({ embedded = false }: IntegrationsProps) {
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
    () => new URLSearchParams(window.location.search).get("gdrive_error")
  );

  const [gphotosConnected, setGphotosConnected] = useState(false);
  const [gphotosBusy, setGphotosBusy] = useState(false);
  const [gphotosError, setGphotosError] = useState<string | null>(
    () => new URLSearchParams(window.location.search).get("gphotos_error")
  );

  useEffect(() => {
    let active = true;

    getCanvaStatus()
      .then((status) => {
        if (!active) return;
        setCanvaConnected(status.connected);
      })
      .catch((error: unknown) => {
        if (active) {
          setCanvaError(
            error instanceof Error
              ? error.message
              : "Impossible de vérifier la connexion Canva."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("canva");
      });

    return () => {
      active = false;
    };
  }, [markChecked]);

  useEffect(() => {
    let active = true;

    getDropboxStatus()
      .then((status) => {
        if (!active) return;
        setDropboxConnected(status.connected);
      })
      .catch((error: unknown) => {
        if (active) {
          setDropboxError(
            error instanceof Error
              ? error.message
              : "Impossible de vérifier la connexion Dropbox."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("dropbox");
      });

    return () => {
      active = false;
    };
  }, [markChecked]);

  useEffect(() => {
    let active = true;

    getGoogleDriveStatus()
      .then((status) => {
        if (active) setGdriveConnected(status.connected);
      })
      .catch((error: unknown) => {
        if (active) {
          setGdriveError(
            error instanceof Error
              ? error.message
              : "Impossible de vérifier la connexion Google Drive."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("gdrive");
      });

    return () => {
      active = false;
    };
  }, [markChecked]);

  useEffect(() => {
    let active = true;

    getGooglePhotosStatus()
      .then((status) => {
        if (active) setGphotosConnected(status.connected);
      })
      .catch((error: unknown) => {
        if (active) {
          setGphotosError(
            error instanceof Error
              ? error.message
              : "Impossible de vérifier la connexion Google Photos."
          );
        }
      })
      .finally(() => {
        if (active) markChecked("gphotos");
      });

    return () => {
      active = false;
    };
  }, [markChecked]);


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
        "Autorisez les fenêtres pop-up pour ce site, puis réessayez."
      );
      return;
    }

    setCanvaError(null);
    setCanvaBusy(true);

    try {
      popup.document.body.innerText = "Opening Canva…";
      popup.location.href = await getCanvaAuthUrl();

      const connected = await waitForCanvaConnection(popup);
      if (!connected) {
        throw new Error("La connexion Canva n’a pas été terminée.");
      }

      setCanvaConnected(true);
      popup.close();
    } catch (error) {
      popup.close();
      setCanvaError(
        error instanceof Error
          ? error.message
          : "Impossible de connecter Canva. Réessayez."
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
    } catch (error) {      setCanvaError(
        error instanceof Error
          ? error.message
          : "Impossible de reconnecter Canva. Réessayez."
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
      setCanvaError(
        error instanceof Error
          ? error.message
          : "Impossible de déconnecter Canva. Réessayez."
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
      setDropboxError(
        error instanceof Error
          ? error.message
          : "Impossible de déconnecter Dropbox. Réessayez."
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
        throw new Error("Le backend a renvoyé une URL Dropbox invalide.");
      }

      if (reconnect) {
        authUrl.searchParams.set("force_reapprove", "true");
        authUrl.searchParams.set("force_reauthentication", "false");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      setDropboxError(
        error instanceof Error
          ? error.message
          : "Impossible de démarrer la connexion Dropbox. Réessayez."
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
      setGdriveError(
        error instanceof Error
          ? error.message
          : "Impossible de déconnecter Google Drive. Réessayez."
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
        throw new Error("Le backend a renvoyé une URL Google invalide.");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      setGdriveError(
        error instanceof Error
          ? error.message
          : "Impossible de démarrer la connexion Google Drive. Réessayez."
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
      setGphotosError(
        error instanceof Error
          ? error.message
          : "Impossible de déconnecter Google Photos. Réessayez."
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
        throw new Error("Le backend a renvoyé une URL Google invalide.");
      }

      window.location.assign(authUrl.toString());
    } catch (error) {
      setGphotosError(
        error instanceof Error
          ? error.message
          : "Impossible de démarrer la connexion Google Photos. Réessayez."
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

  const handleCopyMcpUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(MCP_ENDPOINT);
      return true;
    } catch (error) {
      console.error("Unable to copy the Stone MCP URL:", error);
      return false;
    }
  }, []);
  const getCatalogAction = (item: IntegrationCardData) =>
    item.kind === "mcp" ? handleCopyMcpUrl : undefined;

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
            <section
              aria-hidden="true"
              style={{ "--i": 0 } as React.CSSProperties}
              onPointerMove={trackPointer}
              className={[
                "integ-rise integ-banner group/banner relative mb-7 h-[132px] overflow-hidden rounded-2xl border sm:mb-8 sm:h-[156px]",
                isDark
                  ? "border-white/[0.08] bg-gradient-to-b from-[#2a3f66] to-[#1c2b46] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  : "border-[#c9d8f3] bg-gradient-to-b from-[#a9c0f3] to-[#dbe8fb] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_1px_2px_rgba(15,23,42,0.05)]",
              ].join(" ")}
            >
              <div
                className={[
                  "pointer-events-none absolute inset-0 bg-[size:28px_28px]",
                  isDark
                    ? "bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)]"
                    : "bg-[linear-gradient(rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.35)_1px,transparent_1px)]",
                ].join(" ")}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-out group-hover/banner:opacity-100 motion-reduce:hidden"
                style={{
                  background: isDark
                    ? "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.12), transparent 70%)"
                    : "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.6), transparent 70%)",
                }}
              />
              <div className="relative flex h-full flex-col justify-center gap-3 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]">
                {[
                  ["Canva", "Dropbox", "Google Drive", "Gemini", "Claude", "Perplexity", "Grok", "ChatGPT", "Google Photos"],
                  ["ChatGPT", "Claude", "Canva", "Google Photos", "Dropbox", "Gemini", "Google Drive", "Grok", "Perplexity"],
                ].map((row, rowIndex) => (
                  <div
                    key={rowIndex}
                    data-reverse={rowIndex === 1}
                    className="integ-marquee flex w-max items-center"
                    style={{ animationDelay: rowIndex === 1 ? "-18s" : "0s" }}
                  >
                    {[0, 1].map((copy) => (
                      <div
                        key={copy}
                        className="flex shrink-0 items-center gap-3 pr-3 sm:gap-[18px] sm:pr-[18px]"
                      >
                        {row.map((name) => {
                          const Icon = ICONS[name];
                          return (
                            <div
                              key={`${name}-${rowIndex}-${copy}`}
                              className={[
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-[0_2px_6px_rgba(15,23,42,0.1)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-110 hover:shadow-[0_10px_20px_rgba(15,23,42,0.18)] motion-reduce:transition-none sm:h-[46px] sm:w-[46px]",
                                isDark ? "border-white/20 bg-white/[0.92]" : "border-white/90 bg-white/95",
                              ].join(" ")}
                            >
                              {Icon && <Icon className="h-6 w-6 sm:h-7 sm:w-7" />}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            <header
              style={{ "--i": 1 } as React.CSSProperties}
              className="integ-rise flex min-w-0 items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <h1 className={["text-[16px] font-medium tracking-[-0.01em]", strongClass(isDark)].join(" ")}>
                  Browse integrations
                </h1>
                <p className={["mt-1.5 max-w-[640px] text-[14px] leading-[1.55]", mutedClass(isDark)].join(" ")}>
                  Connect the tools you use to create and import content into Stone.
                  <br className="hidden sm:block" /> Your connected apps will appear here.
                </p>
              </div>
              {!embedded && (
                <button
                  type="button"
                  aria-label={saved ? "Remove from favorites" : "Add to favorites"}
                  aria-pressed={saved}
                  title={saved ? "Remove from favorites" : "Add to favorites"}
                  onClick={() => toggleFavorite(PAGE_ROUTE)}
                  className={[
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 motion-reduce:transition-none",
                    focusRingClass(isDark),
                    mutedClass(isDark),
                    isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.04]",
                  ].join(" ")}
                >
                  <BookmarkIcon className="h-[18px] w-[18px]" filled={saved} />
                </button>
              )}
            </header>

            <section className="mt-5 sm:mt-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {INTEGRATIONS.map((card, index) => (
                  <IntegrationCard
                    key={card.title}
                    index={index}
                    data={card}
                    isDark={isDark}
                    service={services[card.title]}
                    onAction={getCatalogAction(card)}
                  />
                ))}
              </div>
            </section>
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