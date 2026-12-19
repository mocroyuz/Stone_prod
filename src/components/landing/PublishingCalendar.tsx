import type { CSSProperties, ReactNode } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import {
  Bookmark,
  CalendarDays,
  CalendarOff,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  MoreHorizontal,
  MoreVertical,
  Plus,
  Tag as TagIcon,
} from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
  ThreadsIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
  BlueskyIcon,
  MastodonIcon,
  isFullBleedIcon,
} from "../IntegrationIcons";

/* ============================================================
   Aperçu landing du calendrier « Publish » (/schedule).
   Reprend à l'identique le thème clair de la vue semaine de l'app :
   en-tête, barre d'outils, chips de posts (pastille réseau, heure, titre,
   miniature ; grisées une fois publiées), événements tagués, ligne de
   l'heure actuelle et bouton « + » au survol des créneaux libres.
   Source de vérité visuelle : src/pages/schedule.tsx (PostChip,
   NetworkBadge, EventCard, ToolbarButton). Statique, sans données.
   Desktop : semaine complète. Mobile : 3 jours autour d'aujourd'hui,
   comme la vue « 3 Days » de l'app.
============================================================ */

type Network =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "pinterest"
  | "threads"
  | "facebook"
  | "x"
  | "bluesky"
  | "mastodon";
type NetIcon = (props: { className?: string }) => ReactNode;

const NETWORK_ICONS: Record<Network, NetIcon> = {
  x: XIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  tiktok: TikTokIcon,
  youtube: YouTubeIcon,
  pinterest: PinterestIcon,
  threads: ThreadsIcon as unknown as NetIcon,
  bluesky: BlueskyIcon,
  mastodon: MastodonIcon,
};

type Post = { day: number; time: number; network: Network; title: string; img?: string };
type Event = { day: number; start: number; end: number; title: string; tag: { label: string; hex: string } };

const DAYS = [
  { label: "Sun", n: 29 },
  { label: "Mon", n: 30 },
  { label: "Tue", n: 1 },
  { label: "Wed", n: 2 },
  { label: "Thu", n: 3 },
  { label: "Fri", n: 4 },
  { label: "Sat", n: 5 },
];
const TODAY = 4;
const NOW = 12 + 20 / 60;

const START_HOUR = 9;
const END_HOUR = 18;
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
const HOUR_HEIGHT = 50;
const TIME_COL = 48;
const CHIP_H = 30;
const THUMB = 22;
const SLOT_PAD = 3;
const SLOT_GAP = 2;

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=80&q=70`;

const POSTS: Post[] = [
  { day: 0, time: 10.5, network: "instagram", title: "A little inspiration for today", img: img("photo-1672588337271-045fc4e52413") },
  { day: 1, time: 9, network: "tiktok", title: "Behind the scenes of our studio", img: img("photo-1766782620499-22d8b10c4fa0") },
  { day: 1, time: 17, network: "youtube", title: "The creative process explained", img: img("photo-1671181437875-648a9c876fc9") },
  { day: 2, time: 11, network: "linkedin", title: "Product highlights and details" },
  { day: 2, time: 12.5, network: "facebook", title: "Product highlights and details", img: img("photo-1780407553141-7728f433a531") },
  { day: 2, time: 16.5, network: "pinterest", title: "Ideas worth saving", img: img("photo-1765912854000-991719d02780") },
  { day: 3, time: 9.5, network: "threads", title: "What are you working on?" },
  { day: 3, time: 17, network: "instagram", title: "A quick tip for creators", img: img("photo-1672841828271-54340a6fbcd3") },
  { day: 4, time: 9, network: "tiktok", title: "Short-form video inspiration", img: img("photo-1672841828459-bc913fdcd995") },
  { day: 4, time: 15, network: "youtube", title: "Weekly recap and highlights", img: img("photo-1769175052948-368c307bb573") },
  { day: 4, time: 16.5, network: "instagram", title: "Weekly recap — carousel", img: img("photo-1769175052948-368c307bb573") },
  { day: 5, time: 10, network: "pinterest", title: "Moodboard for the next launch", img: img("photo-1708853162956-6610d9785508") },
  { day: 5, time: 13.5, network: "bluesky", title: "A note for our community" },
  { day: 5, time: 17.5, network: "x", title: "Launch countdown thread" },
  { day: 6, time: 11.5, network: "threads", title: "A thought to share today" },
  { day: 6, time: 15.5, network: "mastodon", title: "A thought from the team" },
];

const EVENTS: Event[] = [
  { day: 1, start: 13, end: 14.5, title: "Spring campaign shoot", tag: { label: "Production", hex: "#8b5cf6" } },
  { day: 3, start: 14, end: 15.5, title: "Content review", tag: { label: "Team", hex: "#10b981" } },
  { day: 5, start: 13, end: 14.5, title: "Launch prep", tag: { label: "Launch", hex: "#f59e0b" } },
];

const POSTS_FR: Post[] = POSTS.map((post, index) => ({
  ...post,
  title: [
    "Une inspiration pour aujourd’hui",
    "Les coulisses de notre studio",
    "Le processus créatif expliqué",
    "Les points forts du produit",
    "Les points forts du produit",
    "Des idées à enregistrer",
    "Sur quoi travaillez-vous ?",
    "Un conseil rapide pour les créateurs",
    "Inspiration vidéo courte",
    "Le récapitulatif de la semaine",
    "Récapitulatif de la semaine — carrousel",
    "Tableau d’inspiration pour le lancement",
    "Un mot pour notre communauté",
    "Compte à rebours du lancement",
    "Une idée à partager aujourd’hui",
    "Une réflexion de l’équipe",
  ][index] ?? post.title,
}));
const EVENTS_FR: Event[] = [
  { day: 1, start: 13, end: 14.5, title: "Séance photo de campagne", tag: { label: "Production", hex: "#8b5cf6" } },
  { day: 3, start: 14, end: 15.5, title: "Revue du contenu", tag: { label: "Équipe", hex: "#10b981" } },
  { day: 5, start: 13, end: 14.5, title: "Préparation du lancement", tag: { label: "Lancement", hex: "#f59e0b" } },
];
const DAYS_FR = [
  { label: "Dim", n: 29 },
  { label: "Lun", n: 30 },
  { label: "Mar", n: 1 },
  { label: "Mer", n: 2 },
  { label: "Jeu", n: 3 },
  { label: "Ven", n: 4 },
  { label: "Sam", n: 5 },
];

const isPosted = (p: Post) => p.day < TODAY || (p.day === TODAY && p.time < NOW);

const hhmm = (h: number) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

const postTime = (h: number, isFrench = false) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  if (isFrench) return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  return `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
};

/* ---------- primitives (copiées de schedule.tsx, thème clair) ---------- */

function NetworkBadge({ network, size = 22 }: { network: Network; size?: number }) {
  const Icon = NETWORK_ICONS[network];
  if (isFullBleedIcon(Icon)) {
    return (
      <span className="flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
        <Icon className="h-full w-full" />
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center justify-center rounded-md bg-neutral-900 text-white" style={{ width: size, height: size }}>
      <Icon className="h-3 w-3" />
    </span>
  );
}

function PostChip({ post, index, isFrench }: { post: Post; index: number; isFrench: boolean }) {
  const posted = isPosted(post);
  return (
    <div
      title={`${postTime(post.time, isFrench)} · ${post.title}`}
      className={[
        "cal-event flex shrink-0 items-center gap-1.5 rounded-lg bg-neutral-100 px-1.5 transition-colors hover:bg-neutral-200/70 md:gap-2 md:px-2",
        posted ? "opacity-60 grayscale" : "cursor-grab",
      ].join(" ")}
      style={{ height: CHIP_H, "--i": index } as CSSProperties}
    >
      <NetworkBadge network={post.network} />
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 leading-none">
        <span className="truncate text-[11.5px] font-semibold tabular-nums text-neutral-700">
          {isFrench ? postTime(post.time, true) : postTime(post.time).slice(0, -3)}
          {!isFrench && <span className="max-md:hidden">{postTime(post.time).slice(-3)}</span>}
        </span>
        <span className="truncate text-[10.5px] font-medium text-neutral-500">{post.title}</span>
      </span>
      {post.img && (
        <span className="relative shrink-0 overflow-hidden rounded-md bg-neutral-300 max-md:hidden" style={{ width: THUMB, height: THUMB }}>
          <img src={post.img} alt="" loading="lazy" className="h-full w-full object-cover" />
        </span>
      )}
    </div>
  );
}

function EventCard({ event, index }: { event: Event; index: number }) {
  const { hex, label } = event.tag;
  return (
    <div
      className="cal-event absolute inset-x-1 flex flex-col gap-1 rounded-lg border px-2 py-1.5 transition-[box-shadow] hover:shadow-lg"
      style={
        {
          top: (event.start - START_HOUR) * HOUR_HEIGHT,
          height: Math.max(34, (event.end - event.start) * HOUR_HEIGHT - 4),
          backgroundColor: `${hex}26`,
          borderColor: `${hex}66`,
          zIndex: 1,
          "--i": index,
        } as CSSProperties
      }
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-neutral-800">{event.title}</p>
          <p className="mt-0.5 truncate text-[10px] text-neutral-500">
            {hhmm(event.start)} - {hhmm(event.end)}
          </p>
        </div>
        <span className="shrink-0 rounded-full p-0.5 text-neutral-500">
          <MoreHorizontal className="h-[13px] w-[13px]" />
        </span>
      </div>
      <span
        className="inline-flex w-fit max-w-full items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium text-neutral-700"
        style={{ backgroundColor: `${hex}26` }}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: hex }} />
        <span className="truncate">{label}</span>
      </span>
    </div>
  );
}

function ToolbarButton({ icon, chevron = true, children }: { icon?: ReactNode; chevron?: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-neutral-700 transition hover:bg-black/[0.04]">
      {icon}
      {children}
      {chevron && <ChevronDown className="h-[13px] w-[13px]" />}
    </span>
  );
}

function IconButton({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-black/[0.04] hover:text-neutral-900">
      {children}
    </span>
  );
}

/* ---------- grille ---------- */

function DayColumn({ dayIndex, className = "", isFrench }: { dayIndex: number; className?: string; isFrench: boolean }) {
  const postsSource = isFrench ? POSTS_FR : POSTS;
  const eventsSource = isFrench ? EVENTS_FR : EVENTS;
  const isToday = dayIndex === TODAY;
  const posts = postsSource.map((p, i) => ({ p, i })).filter(({ p }) => p.day === dayIndex);
  const slots = new Map<number, { p: Post; i: number }[]>();
  for (const item of posts) {
    const h = Math.floor(item.p.time);
    slots.set(h, [...(slots.get(h) ?? []), item]);
  }
  const events = eventsSource.map((e, i) => ({ e, i })).filter(({ e }) => e.day === dayIndex);
  const busyHours = new Set([...slots.keys(), ...events.flatMap(({ e }) => Array.from({ length: Math.ceil(e.end - e.start) }, (_, k) => Math.floor(e.start) + k))]);

  return (
    <div className={`relative border-l border-black/[0.06] ${isToday ? "bg-black/[0.015]" : ""} ${className}`}>
      {HOURS.slice(0, -1).map((h, i) => (
        <div key={h} className="pointer-events-none absolute inset-x-0 border-b border-black/[0.04]" style={{ top: (i + 1) * HOUR_HEIGHT }} />
      ))}

      {/* Bouton « + » au survol des créneaux libres à venir, comme dans l'app */}
      {dayIndex >= TODAY &&
        HOURS.slice(0, -1).map((h) =>
          (dayIndex > TODAY || h + 1 > NOW) && !busyHours.has(h) ? (
            <div key={`add-${h}`} className="group absolute inset-x-0 max-md:hidden" style={{ top: (h - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}>
              <span className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border border-black/[0.06] bg-white text-neutral-500 opacity-0 shadow-sm transition group-hover:opacity-100">
                <Plus className="h-[13px] w-[13px]" strokeWidth={2.2} />
                <span className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1 text-[12px] font-medium text-white shadow-lg group-hover:block">
                  {isFrench ? "Ajouter une publication" : "Add a post"}
                </span>
              </span>
            </div>
          ) : null,
        )}

      {events.map(({ e, i }) => (
        <EventCard key={i} event={e} index={i} />
      ))}

      {[...slots.entries()].map(([h, items]) => (
        <div
          key={h}
          className="pointer-events-none absolute inset-x-0 flex flex-col overflow-hidden"
          style={{ top: (h - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT, padding: SLOT_PAD, gap: SLOT_GAP, zIndex: 2 }}
        >
          {items.map(({ p, i }) => (
            <div key={i} className="pointer-events-auto flex flex-col">
              <PostChip post={p} index={i} isFrench={isFrench} />
            </div>
          ))}
        </div>
      ))}

      {isToday && (
        <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: (NOW - START_HOUR) * HOUR_HEIGHT }}>
          <span className="-ml-[44px] rounded-full bg-neutral-900 px-2 py-1 text-[10px] font-semibold text-white">{hhmm(NOW).replace(/^0/, "")}</span>
          <span className="h-px flex-1 bg-neutral-900/70" />
        </div>
      )}
    </div>
  );
}

/** Colonnes visibles : semaine entière sur desktop, 3 jours autour d'aujourd'hui sur mobile. */
const mobileVisible = (i: number) => Math.abs(i - TODAY) <= 1;

export default function PublishingCalendar() {
  const isFrench = useLanguage() === "fr";
  const days = isFrench ? DAYS_FR : DAYS;
  return (
    <div className="rounded-[30px] bg-[#f5f3ef] p-1.5 shadow-[0_28px_80px_-42px_rgba(0,0,0,0.28)] sm:p-2">
      <div className="flex flex-col overflow-hidden rounded-[24px] border border-black/[0.06] bg-white px-[clamp(12px,3vw,40px)] pb-3 pt-[clamp(14px,2vw,22px)]">
        {/* HEADER */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/[0.06] bg-white text-neutral-500">
              <CalendarDays className="h-[17px] w-[17px]" strokeWidth={1.8} />
            </span>
            <h3 className="truncate text-[20px] font-semibold tracking-[-0.03em] text-neutral-900">{isFrench ? "Calendrier" : "Publish"}</h3>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-900">
              <Bookmark className="h-5 w-5" strokeWidth={1.8} />
            </span>
          </div>
          <span className="flex h-9 items-center gap-1.5 rounded-xl border border-black/[0.06] bg-white pl-1 pr-2.5 text-[13px] font-medium text-neutral-700">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#f3d9c6] to-[#c9b8e8] text-[11px] font-semibold text-neutral-800">S</span>
            <span className="max-sm:hidden">Stone Studio</span>
            <ChevronDown className="h-4 w-4 opacity-70" />
          </span>
        </div>

        {/* TOOLBAR */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            <IconButton><ChevronLeft className="h-4 w-4" /></IconButton>
            <span className="flex min-w-0 items-center gap-1.5 rounded-xl bg-black/[0.04] px-3 py-1.5 text-[15px] font-semibold tracking-[-0.02em] text-neutral-900 md:text-[17px]">
              <span className="truncate">{isFrench ? "Décembre 2026" : "December 2026"}</span>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
            </span>
            <IconButton><ChevronRight className="h-4 w-4" /></IconButton>
            <span className="ml-1 rounded-lg border border-black/[0.06] bg-white px-4 py-1.5 text-[13px] font-medium text-neutral-900 max-md:hidden">{isFrench ? "Aujourd’hui" : "Today"}</span>
            <span className="ml-2 max-md:hidden"><ToolbarButton>{isFrench ? "Semaine" : "Week"}</ToolbarButton></span>
          </div>
          <div className="flex items-center gap-1 max-lg:hidden">
            <ToolbarButton icon={<FileText className="h-[15px] w-[15px]" strokeWidth={1.8} />}>{isFrench ? "Toutes les publications" : "All Posts"}</ToolbarButton>
            <ToolbarButton icon={<TagIcon className="h-[15px] w-[15px]" strokeWidth={1.8} />}>{isFrench ? "Étiquettes" : "Tags"}</ToolbarButton>
            <ToolbarButton chevron={false} icon={<CalendarOff className="h-[15px] w-[15px]" strokeWidth={1.8} />}>{isFrench ? "Sans date" : "No Date"}</ToolbarButton>
            <span className="mx-1 h-5 w-px bg-black/[0.08]" />
            <ToolbarButton icon={<Globe className="h-[15px] w-[15px]" strokeWidth={1.8} />}>Paris</ToolbarButton>
            <IconButton><MoreVertical className="h-[15px] w-[15px]" /></IconButton>
          </div>
        </div>

        {/* CALENDRIER */}
        <div className="mt-3 overflow-hidden rounded-2xl border border-black/[0.06] bg-white md:mt-4">
          <div className="cal-grid grid" style={{ "--time-col": `${TIME_COL}px` } as CSSProperties}>
            {/* En-têtes des jours */}
            <div className="border-b border-black/[0.06]" />
            {days.map((day, i) => (
              <div
                key={day.label}
                className={[
                  "flex flex-col items-center justify-center gap-0.5 border-b border-l border-black/[0.06] py-2 text-[12px] md:flex-row md:gap-2",
                  i === TODAY ? "font-semibold text-neutral-900" : "font-medium text-neutral-500",
                  mobileVisible(i) ? "" : "max-md:hidden",
                ].join(" ")}
              >
                <span>{day.label}</span>
                <span
                  className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[12.5px] md:h-5 md:min-w-5 md:text-[11.5px] ${
                    i === TODAY ? "bg-neutral-900 text-white" : ""
                  }`}
                >
                  {day.n}
                </span>
              </div>
            ))}

            {/* Heures */}
            <div className="relative" style={{ height: (HOURS.length - 1) * HOUR_HEIGHT }}>
              {HOURS.slice(0, -1).map((h, i) => (
                <div
                  key={h}
                  className="absolute inset-x-0 px-1.5 text-right text-[10.5px] leading-none text-neutral-500 md:px-2"
                  style={{ top: i * HOUR_HEIGHT, transform: i === 0 ? "translateY(6px)" : "translateY(-50%)" }}
                >
                  {hhmm(h)}
                </div>
              ))}
            </div>

            {DAYS.map((day, i) => (
              <DayColumn key={day.label} dayIndex={i} className={mobileVisible(i) ? "" : "max-md:hidden"} isFrench={isFrench} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
