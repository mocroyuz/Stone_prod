import { ArrowDown, ArrowUp } from "lucide-react";

/**
 * Dans l'en-tête d'un jour : combien de publications de ce jour sont plus haut
 * ou plus bas que la partie visible. Rien n'est posé sur le calendrier.
 */
export default function DayOverflow({
  direction,
  count,
  hasNew,
  label,
  isDark,
  onClick,
}: {
  direction: "up" | "down";
  count: number;
  hasNew: boolean;
  label: string;
  isDark: boolean;
  onClick: () => void;
}) {
  if (count === 0) return null;
  const Arrow = direction === "up" ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={[
        "absolute top-1/2 flex h-[18px] -translate-y-1/2 items-center gap-0.5 rounded-full pl-1 pr-1.5 text-[10px] font-semibold tabular-nums transition active:scale-95",
        "before:absolute before:-inset-2 before:content-['']",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
        direction === "up" ? "left-1" : "right-1",
        hasNew
          ? "bg-rose-500 text-white hover:bg-rose-600"
          : isDark
            ? "bg-white/[0.08] text-neutral-300 hover:bg-white/[0.14]"
            : "bg-black/[0.05] text-neutral-600 hover:bg-black/[0.09]",
      ].join(" ")}
    >
      <Arrow className="h-2.5 w-2.5" strokeWidth={2.8} aria-hidden="true" />
      {count}
    </button>
  );
}
