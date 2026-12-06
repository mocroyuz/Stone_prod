import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Language / i18n                                                     */
/* ------------------------------------------------------------------ */

type Lang = "fr" | "en";

const LANGUAGE_STORAGE_KEY = "stone:language";
const LANGUAGE_CHANGED_EVENT = "stone:language-changed";

function detectLanguage(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "fr" || stored === "en") return stored;
  } catch {
    /* stockage indisponible */
  }
  return "en";
}

function useLanguage(): Lang {
  const [lang, setLang] = useState<Lang>(() => detectLanguage());

  useEffect(() => {
    const refresh = () => setLang(detectLanguage());
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    window.addEventListener("hashchange", refresh);
    window.addEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("hashchange", refresh);
      window.removeEventListener(LANGUAGE_CHANGED_EVENT, refresh);
    };
  }, []);

  return lang;
}

const intlLocale = (lang: Lang) => (lang === "fr" ? "fr-FR" : "en-GB");

const WEEKDAYS: Record<Lang, string[]> = {
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  fr: ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"],
};

const COPY: Record<Lang, { prevMonth: string; nextMonth: string }> = {
  en: {
    prevMonth: "Previous month",
    nextMonth: "Next month",
  },
  fr: {
    prevMonth: "Mois précédent",
    nextMonth: "Mois suivant",
  },
};

/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date) {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function isAfterDay(a: Date, b: Date) {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

type GridDay = {
  date: Date;
  inMonth: boolean;
};

function buildMonthGrid(monthDate: Date): GridDay[] {
  const first = startOfMonth(monthDate);

  // Lundi = 0, Mardi = 1... Dimanche = 6
  const firstWeekday = (first.getDay() + 6) % 7;

  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - firstWeekday);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);

    return {
      date: d,
      inMonth: d.getMonth() === monthDate.getMonth(),
    };
  });
}

/* ------------------------------------------------------------------ */
/* CalendarPicker                                                      */
/* ------------------------------------------------------------------ */

export function CalendarPicker({
  value,
  onChange,
  isDark = false,
  onClose,
  /**
   * Bornes optionnelles de sélection.
   * `min` : première date sélectionnable (incluse).
   * `max` : dernière date sélectionnable (incluse).
   * Ex. Insights : `disablePast={false} max={aujourd'hui}` pour remonter
   * dans l'historique sans sélectionner le futur.
   */
  min,
  max,
  /** true (défaut) : désactive les dates avant aujourd'hui (comportement NewPostModal). */
  disablePast = true,
  variant = "default",
}: {
  value: Date;
  onChange: (date: Date) => void;
  isDark?: boolean;
  onClose?: () => void;
  min?: Date;
  max?: Date;
  disablePast?: boolean;
  /** Présentation étendue pour les vues calendrier occupant une modale. */
  variant?: "default" | "expanded";
}) {
  const lang = useLanguage();
  const c = COPY[lang];
  const weekdayLabels = WEEKDAYS[lang];
  const expanded = variant === "expanded";

  const [viewMonth, setViewMonth] = useState(() => startOfMonth(value));

  // Aujourd'hui
  const today = useMemo(() => startOfDay(new Date()), []);

  // Une date est désactivée si :
  //  - disablePast et avant aujourd'hui, ou
  //  - avant `min`, ou
  //  - après `max`.
  const isDisabled = (date: Date) =>
    (disablePast && isBeforeDay(date, today)) ||
    (min !== undefined && isBeforeDay(date, min)) ||
    (max !== undefined && isAfterDay(date, max));

  const weeks = useMemo(() => {
    const days = buildMonthGrid(viewMonth);
    const rows: GridDay[][] = [];

    for (let i = 0; i < days.length; i += 7) {
      rows.push(days.slice(i, i + 7));
    }

    return rows;
  }, [viewMonth]);

  const monthLabel = viewMonth.toLocaleDateString(intlLocale(lang), {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className={[
        expanded
          ? "flex h-full min-h-[380px] w-full flex-col rounded-[20px] border p-4 shadow-none"
          : "w-full rounded-[16px] border p-3 shadow-lg",
        isDark
          ? "border-white/10 bg-[#1c1c1e]"
          : "border-black/[0.06] bg-white",
      ].join(" ")}
    >
      {/* Header : mois + navigation */}
      <div className={["flex items-center justify-between px-1", expanded ? "mb-5" : "mb-2"].join(" ")}>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, -1))}
          aria-label={c.prevMonth}
          className={[
            "flex items-center justify-center rounded-full transition",
            expanded ? "h-9 w-9" : "h-7 w-7",
            isDark
              ? "text-neutral-400 hover:bg-white/10"
              : "text-neutral-500 hover:bg-black/5",
          ].join(" ")}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span
          className={[
            expanded ? "text-[15px] font-semibold capitalize" : "text-[13px] font-semibold capitalize",
            isDark ? "text-white" : "text-neutral-900",
          ].join(" ")}
        >
          {monthLabel}
        </span>

        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          aria-label={c.nextMonth}
          className={[
            "flex items-center justify-center rounded-full transition",
            expanded ? "h-9 w-9" : "h-7 w-7",
            isDark
              ? "text-neutral-400 hover:bg-white/10"
              : "text-neutral-500 hover:bg-black/5",
          ].join(" ")}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* En-tête des jours */}
      <div className={["grid grid-cols-7", expanded ? "mb-3" : "mb-1"].join(" ")}>
        {weekdayLabels.map((w) => (
          <div
            key={w}
            className={[
              expanded ? "py-2 text-center text-[12px] font-medium" : "py-1 text-center text-[11px] font-medium",
              isDark ? "text-neutral-500" : "text-neutral-500",
            ].join(" ")}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Grille des jours */}
      <div className={expanded ? "flex flex-1 flex-col justify-between gap-1.5" : "flex flex-col gap-0.5"}>
        {weeks.map((week, wi) => {
          const rowHasSelected = week.some((d) => isSameDay(d.date, value));

          return (
            <div
              key={wi}
              className={[
                "grid grid-cols-7",
                expanded ? "gap-1 rounded-[18px]" : "rounded-full",
                rowHasSelected
                  ? isDark
                    ? "bg-white/5"
                    : "bg-black/[0.025]"
                  : "",
              ].join(" ")}
            >
              {week.map(({ date }) => {
                const selected = isSameDay(date, value);
                const disabled = isDisabled(date);

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (disabled) return;

                      onChange(date);
                      onClose?.();
                    }}
                    className={[
                      "flex items-center justify-center justify-self-center rounded-full transition",
                      expanded
                        ? "aspect-square h-auto max-h-[48px] w-full max-w-[48px] text-[14px]"
                        : "h-8 w-8 text-[12.5px]",

                      /* Dates hors plage = GRIS */
                      disabled
                        ? isDark
                          ? "cursor-not-allowed text-neutral-600"
                          : "cursor-not-allowed text-neutral-300"

                        /* Dates sélectionnables */
                        : isDark
                          ? "text-neutral-200"
                          : "text-neutral-900",

                      /* Date sélectionnée */
                      selected && !disabled
                        ? isDark
                          ? "bg-white font-semibold text-neutral-900"
                          : "bg-neutral-900 font-semibold text-white"
                        : "",

                      /* Hover sur les dates sélectionnables */
                      !disabled
                        ? isDark
                          ? "hover:bg-white/10"
                          : "hover:bg-black/5"
                        : "",
                    ].join(" ")}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}