import type { ReactNode } from "react";
import { Users } from "lucide-react";

export type TeamNewsItem = {
  id: string;
  title: string;
  actorName: string;
  actorAvatar: string | null;
  action: "post_created" | "post_rescheduled";
  network: string;
  /** Date prévue, déjà mise en forme dans le fuseau affiché. */
  day: string;
  time: string;
  unseen: boolean;
};

type Lang = "fr" | "en";

const COPY = {
  fr: {
    heading: "Nouveautés de l'équipe",
    open: "Voir les nouveautés de l'équipe",
    count: (n: number) => `${n} nouveauté${n > 1 ? "s" : ""}`,
    markAll: "Tout marquer comme vu",
    fresh: "Nouveau",
    older: "Déjà vu",
    empty: "Les publications que votre équipe ajoute ou déplace apparaissent ici.",
    created: "a planifié",
    moved: "a déplacé",
  },
  en: {
    heading: "Team updates",
    open: "See team updates",
    count: (n: number) => `${n} new`,
    markAll: "Mark all as seen",
    fresh: "New",
    older: "Seen",
    empty: "Posts your team adds or moves show up here.",
    created: "scheduled",
    moved: "moved",
  },
};

function Avatar({ name, url, isDark, size }: { name: string; url: string | null; isDark: boolean; size: number }) {
  return (
    <span
      className={[
        "grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold",
        isDark ? "bg-neutral-700 text-neutral-100" : "bg-neutral-200 text-neutral-700",
      ].join(" ")}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Une seule entrée, à côté du titre : qui a du nouveau et combien. */
export function TeamNewsButton({
  items,
  open,
  isDark,
  lang,
  compact = false,
  onClick,
}: {
  items: TeamNewsItem[];
  compact?: boolean;
  open: boolean;
  isDark: boolean;
  lang: Lang;
  onClick: () => void;
}) {
  const t = COPY[lang];
  const fresh = items.filter((item) => item.unseen);
  const actors = [...new Map(fresh.map((item) => [item.actorName, item])).values()].slice(0, 3);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={fresh.length ? `${t.open} : ${t.count(fresh.length)}` : t.open}
      title={t.heading}
      className={[
        "relative flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border transition active:scale-95 md:h-9",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        compact ? "w-10" : fresh.length ? "pl-1.5 pr-3" : "w-10 md:w-9",
        isDark
          ? "border-white/[0.08] bg-white/[0.03] text-neutral-200 hover:bg-white/[0.08]"
          : "border-black/[0.07] bg-white text-neutral-800 hover:bg-neutral-50",
        open ? (isDark ? "!bg-white/[0.10]" : "!bg-black/[0.05]") : "",
      ].join(" ")}
    >
      {compact || fresh.length === 0 ? (
        <>
          <Users className="h-4 w-4" strokeWidth={1.8} />
          {fresh.length > 0 && (
            <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-blue-500 px-1 text-[9px] font-bold text-white">
              {fresh.length > 9 ? "9+" : fresh.length}
            </span>
          )}
        </>
      ) : (
        <>
          <span className="flex -space-x-1.5">
            {actors.map((item) => (
              <span key={item.actorName} className={`rounded-full ring-2 ${isDark ? "ring-[#141416]" : "ring-white"}`}>
                <Avatar name={item.actorName} url={item.actorAvatar} isDark={isDark} size={22} />
              </span>
            ))}
          </span>
          <span className="text-[12.5px] font-semibold tabular-nums">{t.count(fresh.length)}</span>
        </>
      )}
    </button>
  );
}

export function TeamNewsList({
  items,
  isDark,
  lang,
  renderNetwork,
  onSelect,
  onMarkAll,
}: {
  items: TeamNewsItem[];
  isDark: boolean;
  lang: Lang;
  renderNetwork: (network: string) => ReactNode;
  onSelect: (id: string) => void;
  onMarkAll: () => void;
}) {
  const t = COPY[lang];
  const muted = isDark ? "text-neutral-400" : "text-neutral-500";
  const groups = [
    { key: "fresh", label: t.fresh, items: items.filter((item) => item.unseen) },
    { key: "older", label: t.older, items: items.filter((item) => !item.unseen) },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex min-h-0 flex-col">
      <header className="flex shrink-0 items-center justify-between gap-3 px-2.5 pb-1 pt-2">
        <h2 className="text-[13px] font-semibold">{t.heading}</h2>
        {items.some((item) => item.unseen) && (
          <button
            type="button"
            onClick={onMarkAll}
            className="rounded-md px-1 text-[11.5px] font-medium text-blue-500 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {t.markAll}
          </button>
        )}
      </header>

      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {groups.length === 0 && <p className={`px-3 py-6 text-center text-[12px] ${muted}`}>{t.empty}</p>}
        {groups.map((group) => (
          <section key={group.key}>
            <h3 className={`px-2.5 pb-1 pt-2 text-[11px] font-medium ${muted}`}>{group.label}</h3>
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={[
                  "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.035]",
                ].join(" ")}
              >
                <span className="relative shrink-0">
                  <Avatar name={item.actorName} url={item.actorAvatar} isDark={isDark} size={30} />
                  <span className="absolute -bottom-1 -right-1">{renderNetwork(item.network)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[12.5px] leading-snug ${item.unseen ? "font-semibold" : "font-medium"}`}>
                    {item.title}
                  </span>
                  <span className={`block truncate text-[11px] leading-snug ${muted}`}>
                    {item.actorName} {item.action === "post_created" ? t.created : t.moved}
                  </span>
                </span>
                <span className="shrink-0 text-right text-[11px] leading-snug tabular-nums">
                  <span className="block font-medium">{item.day}</span>
                  <span className={`block ${muted}`}>{item.time}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${item.unseen ? "bg-blue-500" : ""}`}
                />
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
