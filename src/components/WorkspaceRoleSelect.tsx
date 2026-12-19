import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import type { InviteRole } from "./InviteMembersModal";

type Lang = "fr" | "en";

type Props = {
  role: InviteRole;
  canAssignAdmin: boolean;
  isDark: boolean;
  lang: Lang;
  ariaLabel: string;
  disabled?: boolean;
  busy?: boolean;
  size?: "compact" | "regular";
  onChange: (role: InviteRole) => void | Promise<void>;
};

const ROLE_COPY: Record<InviteRole, Record<Lang, { title: string; description: string }>> = {
  Viewer: {
    fr: { title: "Lecteur", description: "Consulter et commenter" },
    en: { title: "Viewer", description: "View and comment" },
  },
  Editor: {
    fr: { title: "Éditeur", description: "Créer et modifier le contenu" },
    en: { title: "Editor", description: "Create and edit content" },
  },
  Admin: {
    fr: { title: "Admin", description: "Gérer les membres et les réglages" },
    en: { title: "Admin", description: "Manage members and settings" },
  },
};

export default function WorkspaceRoleSelect({
  role,
  canAssignAdmin,
  isDark,
  lang,
  ariaLabel,
  disabled = false,
  busy = false,
  size = "compact",
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const options: InviteRole[] = canAssignAdmin
    ? ["Viewer", "Editor", "Admin"]
    : ["Viewer", "Editor"];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (disabled || busy) setOpen(false);
  }, [disabled, busy]);

  // Render the menu in document.body so scrollable modal sections cannot clip it.
  useEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }

    const updatePosition = () => {
      const anchor = triggerRef.current?.getBoundingClientRect();
      if (!anchor) return;

      const width = Math.min(252, window.innerWidth - 24);
      const estimatedHeight = options.length === 3 ? 220 : 168;
      const gap = 8;
      const margin = 12;
      const roomBelow = window.innerHeight - anchor.bottom - margin;
      const roomAbove = anchor.top - margin;
      const placeAbove = roomBelow < estimatedHeight && roomAbove >= estimatedHeight;
      const rawTop = placeAbove
        ? anchor.top - estimatedHeight - gap
        : anchor.bottom + gap;
      const top = Math.max(
        margin,
        Math.min(rawTop, window.innerHeight - estimatedHeight - margin)
      );
      const left = Math.max(
        margin,
        Math.min(anchor.right - width, window.innerWidth - width - margin)
      );

      setMenuPosition({ top, left, width });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, options.length]);

  const selected = ROLE_COPY[role][lang];
  const controlSize = size === "regular" ? "h-10 min-w-[132px] px-3.5" : "h-9 min-w-[112px] px-3";
  const surface = isDark
    ? "border-white/[0.12] bg-[#202024] text-neutral-100 hover:border-white/[0.2] hover:bg-[#26262b]"
    : "border-black/[0.09] bg-white text-neutral-800 hover:border-black/[0.15] hover:bg-[#fafafa]";
  const menuSurface = isDark
    ? "border-white/[0.1] bg-[#1a1a1e] shadow-[0_16px_40px_rgba(0,0,0,0.42)]"
    : "border-black/[0.08] bg-white shadow-[0_16px_40px_rgba(15,23,42,0.14)]";

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${ariaLabel}: ${selected.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled || busy}
        onClick={() => setOpen((value) => !value)}
        className={[
          "inline-flex items-center justify-between gap-3 rounded-xl border text-left text-[12px] font-semibold outline-none",
          "transition-[background-color,border-color,box-shadow] duration-200 ease-out",
          "focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-55",
          controlSize,
          surface,
          isDark ? "focus-visible:ring-white/20" : "focus-visible:ring-black/10",
          open ? (isDark ? "border-white/[0.22] bg-[#28282d]" : "border-black/[0.18] bg-[#fafafa]") : "",
        ].join(" ")}
      >
        <span className="flex min-w-0 items-center gap-2">
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-400" />
          ) : (
            <span className={["h-1.5 w-1.5 shrink-0 rounded-full", isDark ? "bg-neutral-300" : "bg-neutral-500"].join(" ")} />
          )}
          <span className="truncate">{busy ? (lang === "fr" ? "Mise à jour…" : "Updating…") : selected.title}</span>
        </span>
        <ChevronDown className={["h-3.5 w-3.5 shrink-0 transition-transform duration-200", open ? "rotate-180" : "", isDark ? "text-neutral-400" : "text-neutral-500"].join(" ")} />
      </button>

      {open && !disabled && !busy && menuPosition && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={lang === "fr" ? "Choisir un rôle" : "Choose a role"}
            className={[`
              fixed z-[9999] max-h-[min(320px,calc(100dvh-24px))] overflow-y-auto
              origin-top-right rounded-2xl border p-1.5
            `, menuSurface].join(" ")}
            style={{
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
            }}
          >
            <p className={["px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.08em]", isDark ? "text-neutral-500" : "text-neutral-400"].join(" ")}>
              {lang === "fr" ? "Rôle du membre" : "Member role"}
            </p>
            {options.map((option) => {
              const item = ROLE_COPY[option][lang];
              const active = option === role;
              return (
                <button
                  key={option}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setOpen(false);
                    if (!active) void onChange(option);
                  }}
                  className={[
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150",
                    isDark
                      ? active ? "bg-white/[0.08] text-white" : "text-neutral-200 hover:bg-white/[0.06]"
                      : active ? "bg-black/[0.045] text-neutral-950" : "text-neutral-700 hover:bg-black/[0.035]",
                  ].join(" ")}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold">{item.title}</span>
                    <span className={["mt-0.5 block text-[10px] leading-4", isDark ? "text-neutral-500" : "text-neutral-500"].join(" ")}>
                      {item.description}
                    </span>
                  </span>
                  <span className={["grid h-5 w-5 shrink-0 place-items-center rounded-full border", active
                    ? isDark ? "border-white/30 bg-white/10 text-white" : "border-black/15 bg-black/[0.05] text-neutral-900"
                    : isDark ? "border-white/10 text-transparent" : "border-black/[0.09] text-transparent"].join(" ")}>
                    {active && <Check className="h-3 w-3" strokeWidth={2.2} />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
