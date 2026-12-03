import { useState, type CSSProperties } from "react";
import { Bookmark, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Globe, Plus, SlidersHorizontal, Sparkles, Tag } from "lucide-react";
import { CHANNELS } from "../../data/channelConfig";

/* ============================================================
   Calendrier de publication (aperçu de la landing)
   - Desktop : vue semaine avec repère « aujourd'hui », ligne de l'heure
     actuelle et un créneau conseillé en pointillés.
   - Mobile : vue agenda, un jour à la fois, sélectionnable.
   Les cartes apparaissent en cascade quand le bloc parent (data-reveal)
   entre à l'écran : voir .cal-event dans index.css.
============================================================ */

type Status = "published" | "scheduled" | "draft";

type Post = {
  day: number; // 0 = dimanche
  time: number; // heure décimale, ex. 10.5 = 10:30
  channel: string; // nom tel que dans CHANNELS
  title: string;
  img: string;
  status: Status;
};

const DAYS = [
  { short: "Sun", long: "Sunday", date: 29 },
  { short: "Mon", long: "Monday", date: 30 },
  { short: "Tue", long: "Tuesday", date: 1 },
  { short: "Wed", long: "Wednesday", date: 2 },
  { short: "Thu", long: "Thursday", date: 3 },
  { short: "Fri", long: "Friday", date: 4 },
  { short: "Sat", long: "Saturday", date: 5 },
];
const TODAY = 4;
const NOW = 12.35; // ~12:20
const SUGGESTED = { day: TODAY, time: 17 };

const START_HOUR = 8;
const END_HOUR = 19;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const ROW = 60; // px par heure
const CARD_H = 100;

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=160&q=70`;

const POSTS: Post[] = [
  { day: 0, time: 10.5, channel: "Instagram", title: "A little inspiration for today", img: img("photo-1672588337271-045fc4e52413"), status: "published" },
  { day: 1, time: 9, channel: "TikTok", title: "Behind the scenes of our studio", img: img("photo-1766782620499-22d8b10c4fa0"), status: "published" },
  { day: 1, time: 14, channel: "YouTube Shorts", title: "The creative process explained", img: img("photo-1671181437875-648a9c876fc9"), status: "published" },
  { day: 2, time: 11, channel: "LinkedIn", title: "Product highlights and details", img: img("photo-1780407553141-7728f433a531"), status: "published" },
  { day: 2, time: 16.5, channel: "Pinterest", title: "Ideas worth saving", img: img("photo-1765912854000-991719d02780"), status: "published" },
  { day: 3, time: 9.5, channel: "Threads", title: "What are you working on?", img: img("photo-1741265517446-595d3d8442d6"), status: "published" },
  { day: 3, time: 13, channel: "Facebook", title: "A quick tip for creators", img: img("photo-1672841828271-54340a6fbcd3"), status: "published" },
  { day: 4, time: 10, channel: "TikTok", title: "Short-form video inspiration", img: img("photo-1672841828459-bc913fdcd995"), status: "published" },
  { day: 4, time: 14.5, channel: "YouTube Shorts", title: "Weekly recap and highlights", img: img("photo-1769175052948-368c307bb573"), status: "scheduled" },
  { day: 5, time: 9, channel: "Pinterest", title: "Moodboard for the next launch", img: img("photo-1708853162956-6610d9785508"), status: "scheduled" },
  { day: 5, time: 14.5, channel: "X", title: "Sunday reset and planning", img: img("photo-1663722091740-7a11919afc3a"), status: "draft" },
  { day: 6, time: 11.5, channel: "Bluesky", title: "A thought to share today", img: img("photo-1672588337271-045fc4e52413"), status: "scheduled" },
];

/** Couleur d'accent par réseau : la carte reste identifiable même si l'icône tarde. */
const ACCENT: Record<string, string> = {
  Instagram: "#E1306C",
  TikTok: "#111111",
  "YouTube Shorts": "#FF0033",
  LinkedIn: "#0A66C2",
  Pinterest: "#E60023",
  Threads: "#111111",
  Facebook: "#1877F2",
  X: "#111111",
  Bluesky: "#1185FE",
};

const STATUS: Record<Status, { label: string; dot: string; text: string }> = {
  published: { label: "Published", dot: "#16a34a", text: "#3f6b4e" },
  scheduled: { label: "Scheduled", dot: "#6366f1", text: "#4b4f8a" },
  draft: { label: "Draft", dot: "#f59e0b", text: "#8a6418" },
};

function formatTime(t: number) {
  const h = Math.floor(t);
  const m = Math.round((t - h) * 60);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function hourLabel(h: number) {
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${h >= 12 ? "PM" : "AM"}`;
}

function ChannelGlyph({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = CHANNELS.find((c) => c.name === name)?.icon;
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      {Icon ? <Icon size={size} className="h-full w-full" /> : <span className="h-2 w-2 rounded-full" style={{ background: ACCENT[name] ?? "#999" }} />}
    </span>
  );
}

function StatusPill({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium" style={{ color: s.text }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

function EventCard({ post, index, style, className = "" }: { post: Post; index: number; style?: CSSProperties; className?: string }) {
  const draft = post.status === "draft";
  return (
    <article
      className={`cal-event group/event flex gap-2 overflow-hidden rounded-[12px] border bg-white py-2 pl-3 pr-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(0,0,0,0.25)] ${
        draft ? "border-dashed border-[#e7c98a]" : "border-[#ebe8e3]"
      } ${className}`}
      style={{ ...style, "--i": index } as CSSProperties}
    >
      <span aria-hidden className="-my-2 -ml-3 mr-0.5 w-[3px] shrink-0" style={{ background: ACCENT[post.channel] ?? "#999" }} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <ChannelGlyph name={post.channel} size={16} />
          <span className="truncate text-[11px] font-semibold tabular-nums text-[#333]">{formatTime(post.time)}</span>
        </div>
        <p className="mt-1 line-clamp-2 shrink-0 text-[12px] font-medium leading-[1.25] text-[#222]">{post.title}</p>
        <div className="mt-auto pt-1">
          <StatusPill status={post.status} />
        </div>
      </div>
      <img src={post.img} alt="" loading="lazy" className="h-10 w-10 shrink-0 self-start rounded-[8px] bg-[#f1f0ee] object-cover" />
    </article>
  );
}

function SuggestedSlot({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`cal-event flex flex-col justify-center gap-1 rounded-[12px] border border-dashed border-[#c9c4f0] bg-[#f6f5ff] px-3 py-2 text-[#4b4f8a] ${className}`}
      style={{ ...style, "--i": POSTS.length } as CSSProperties}
    >
      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.06em]">
        <Sparkles className="h-3 w-3" /> Best time
      </span>
      <span className="inline-flex items-center gap-1 text-[12px] font-medium">
        <Plus className="h-3.5 w-3.5" /> {formatTime(SUGGESTED.time)} · Add a post
      </span>
    </div>
  );
}

function Toolbar() {
  const chip = "inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-[#fafafa] px-4 py-3.5 sm:px-6">
      <div className="flex items-center gap-1.5">
        <span className="rounded-lg p-1.5 text-neutral-500"><ChevronLeft className="h-4 w-4" /></span>
        <span className="rounded-xl bg-white px-3.5 py-2 text-[13px] font-semibold text-neutral-800 shadow-sm ring-1 ring-black/[0.04] sm:text-sm">
          Nov 29 – Dec 5, 2026
        </span>
        <span className="rounded-lg p-1.5 text-neutral-500"><ChevronRight className="h-4 w-4" /></span>
        <span className="ml-1 hidden rounded-lg border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 sm:inline-flex">Today</span>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
        <div className="inline-flex rounded-lg bg-black/[0.05] p-0.5 font-medium">
          {["Day", "Week", "Month"].map((v) => (
            <span key={v} className={`rounded-md px-2.5 py-1 ${v === "Week" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"}`}>{v}</span>
          ))}
        </div>
        <span className={`${chip} hidden lg:inline-flex`}><Globe className="h-3.5 w-3.5 text-neutral-500" />Paris<ChevronDown className="h-3 w-3 text-neutral-400" /></span>
        <span className={`${chip} hidden lg:inline-flex`}><SlidersHorizontal className="h-3.5 w-3.5" />Filters</span>
        <span className={`${chip} hidden lg:inline-flex`}><Tag className="h-3.5 w-3.5" />Tags</span>
      </div>
    </div>
  );
}

function WeekGrid() {
  const top = (t: number) => (t - START_HOUR) * ROW;
  return (
    <div className="hidden md:block">
      <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))]">
        {/* En-têtes de jours */}
        <div />
        {DAYS.map((d, i) => (
          <div key={d.short} className={`border-l border-[#f1f0ee] py-3 text-center ${i === TODAY ? "bg-[#fafaf8]" : ""}`}>
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">{d.short}</div>
            <div
              className={`mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums ${
                i === TODAY ? "bg-[#111] text-white" : "text-neutral-800"
              }`}
            >
              {d.date}
            </div>
          </div>
        ))}

        {/* Colonne des heures */}
        <div className="relative" style={{ height: HOURS.length * ROW }}>
          {HOURS.map((h) => (
            <div key={h} className={`absolute right-2 text-[10px] tabular-nums text-neutral-400 ${h === START_HOUR ? "translate-y-0.5" : "-translate-y-1/2"}`} style={{ top: top(h) }}>
              {hourLabel(h)}
            </div>
          ))}
        </div>

        {/* Colonnes des jours */}
        {DAYS.map((d, di) => (
          <div key={d.short} className={`relative border-l border-[#f1f0ee] ${di === TODAY ? "bg-[#fafaf8]" : ""}`} style={{ height: HOURS.length * ROW }}>
            {HOURS.map((h) => (
              <div key={h} className="absolute inset-x-0 border-t border-[#f4f3f1]" style={{ top: top(h) }} />
            ))}

            {POSTS.map((p, pi) =>
              p.day === di ? (
                <EventCard key={pi} post={p} index={pi} className="absolute inset-x-1.5" style={{ top: top(p.time) + 2, height: CARD_H }} />
              ) : null,
            )}

            {di === SUGGESTED.day && (
              <SuggestedSlot className="absolute inset-x-1.5" style={{ top: top(SUGGESTED.time) + 2, height: 64 }} />
            )}

            {di === TODAY && (
              <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: top(NOW) }}>
                <span className="cal-now-dot -ml-[5px] h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
                <span className="h-[2px] flex-1 bg-[#ef4444]" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AgendaView() {
  const [day, setDay] = useState(TODAY);
  const posts = POSTS.map((p, i) => ({ p, i })).filter(({ p }) => p.day === day);
  return (
    <div className="md:hidden">
      <div className="grid grid-cols-7 gap-1 px-3 py-3" role="tablist" aria-label="Day">
        {DAYS.map((d, i) => {
          const active = i === day;
          const count = POSTS.filter((p) => p.day === i).length;
          return (
            <button
              key={d.short}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDay(i)}
              className={`flex flex-col items-center rounded-xl py-2 transition-colors ${active ? "bg-[#111] text-white" : "text-neutral-700 hover:bg-black/[0.04]"}`}
            >
              <span className={`text-[10px] font-medium uppercase ${active ? "text-white/70" : "text-neutral-500"}`}>{d.short}</span>
              <span className="mt-0.5 text-[14px] font-semibold tabular-nums">{d.date}</span>
              <span className="mt-1 flex h-1 gap-0.5">
                {Array.from({ length: count }, (_, k) => (
                  <i key={k} className={`h-1 w-1 rounded-full ${active ? "bg-white/80" : i === TODAY ? "bg-[#ef4444]" : "bg-neutral-300"}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div key={day} className="space-y-2.5 border-t border-neutral-100 px-4 py-4">
        <p className="text-[12px] font-semibold text-neutral-800">
          {DAYS[day].long} {DAYS[day].date}
          {day === TODAY && <span className="ml-2 rounded-full bg-[#fee2e2] px-2 py-0.5 text-[10px] font-medium text-[#b91c1c]">Today</span>}
        </p>
        {posts.map(({ p, i }, k) => (
          <EventCard key={i} post={p} index={k} className="cal-agenda min-h-[76px]" />
        ))}
        {day === SUGGESTED.day && <SuggestedSlot className="cal-agenda min-h-[60px]" />}
      </div>
    </div>
  );
}

export default function PublishingCalendar() {
  const scheduled = POSTS.filter((p) => p.status !== "published").length;
  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_28px_80px_-42px_rgba(0,0,0,0.28)]">
      <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-7 sm:py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f3f2]">
            <CalendarDays className="h-5 w-5 text-neutral-700" />
          </span>
          <div>
            <h3 className="text-[16px] font-semibold text-[#171717]">Publishing calendar</h3>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              {POSTS.length} posts this week · {scheduled} coming up
            </p>
          </div>
        </div>
        <Bookmark className="h-4 w-4 text-neutral-500" />
      </div>
      <Toolbar />
      <WeekGrid />
      <AgendaView />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-neutral-100 bg-[#fafafa] px-5 py-3 sm:px-7">
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <StatusPill key={s} status={s} />
        ))}
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#4b4f8a]">
          <span className="h-1.5 w-1.5 rounded-full border border-dashed border-[#6366f1]" /> Suggested slot
        </span>
      </div>
    </div>
  );
}
