import type { CSSProperties, ReactNode } from "react";
import { Check, Image as ImageIcon, MessageCircle, StickyNote } from "lucide-react";
import { CHANNELS, PLAN, type ChannelKey } from "../data/channelConfig";
import { Footer, Nav } from "./Landing";

/* -------------------------------------------------------------------------- */
/*  Tokens                                                                    */
/* -------------------------------------------------------------------------- */

const PAPER = "#f5f5f2";
const INK = "#141615";
const MUTED = "#6a706c";
const LINE = "#e3e5e0";
const SOFT = "#f3f3f0";
const SIGNAL = "#2f6b5a";

const PANEL_SHADOW = "0 1px 2px rgba(20,22,21,.04), 0 28px 64px -40px rgba(20,22,21,.32)";
const TILE_SHADOW = "0 1px 2px rgba(20,22,21,.06), 0 6px 14px -10px rgba(20,22,21,.18)";

/** Une seule séquence orchestrée : l'arrivée du hero, puis les barres du dernier écran. */
const STYLES = `
@keyframes pr-rise{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:none}}
@keyframes pr-bar{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.pr-rise{animation:pr-rise .7s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--d,0ms)}
.pr-bar{transform-origin:bottom;animation:pr-bar .55s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(1050ms + var(--i,0) * 45ms)}
@media (prefers-reduced-motion:reduce){.pr-rise,.pr-bar{animation:none}}
`;

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const CONTAINER = "mx-auto w-full max-w-[1040px] px-5 sm:px-6";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#141615]";

const isLive = (subtitle: string) => !/bientôt|coming soon/i.test(subtitle);

/** Les icônes de marque se dimensionnent par className (la prop size n'est pas lue partout). */
function Glyph({ k, className = "h-3.5 w-3.5" }: { k: ChannelKey; className?: string }) {
  const channel = CHANNELS.find((c) => c.key === k);
  if (!channel) return null;
  const Icon = channel.icon;
  return <Icon mono="black" className={`shrink-0 ${className}`} />;
}

/* -------------------------------------------------------------------------- */
/*  Hero : un post suivi de l'idée aux résultats                              */
/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="pt-[128px] sm:pt-[152px]">
      <div className={CONTAINER}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end lg:gap-14">
          <h1
            className="pr-rise font-display max-w-[760px] text-[clamp(40px,6.4vw,76px)] font-semibold leading-[0.98] tracking-[-0.055em]"
            style={{ color: INK }}
          >
            Every post, from first note to final numbers.
          </h1>
          <div className="pr-rise" style={delay(120)}>
            <p className="max-w-[36ch] text-[15px] leading-[1.6]" style={{ color: MUTED }}>
              Stone keeps your ideas, channel versions, schedule, comments and results in one workspace, so a post never gets rebuilt across five tabs.
            </p>
            <div className="mt-6 flex items-center gap-6">
              <a
                href="/signup"
                className={`inline-flex h-11 items-center rounded-full px-6 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2b2f2d] ${FOCUS}`}
                style={{ background: INK }}
              >
                Get started
              </a>
              <a
                href="/pricing"
                className={`rounded text-[13.5px] font-semibold underline decoration-[#c9ccc7] decoration-1 underline-offset-[5px] transition-colors hover:decoration-[#141615] ${FOCUS}`}
                style={{ color: INK }}
              >
                See pricing
              </a>
            </div>
          </div>
        </div>

        <PostJourney />
      </div>
    </section>
  );
}

function MockFrame({ children, note }: { children: ReactNode; note: ReactNode }) {
  return (
    <div className="rounded-[14px] border p-2.5" style={{ background: SOFT, borderColor: LINE }}>
      {children}
      <p className="mt-2.5 flex items-center gap-1.5 px-0.5 text-[11.5px]" style={{ color: MUTED }}>
        {note}
      </p>
    </div>
  );
}

function Tile({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[10px] bg-white p-3 ${className}`} style={{ boxShadow: TILE_SHADOW }}>
      {children}
    </div>
  );
}

function IdeaMock() {
  const glazes = [
    { name: "Celadon", tone: "#c4d2c6" },
    { name: "Iron", tone: "#b49e86" },
    { name: "Chalk", tone: "#ebe6dc" },
  ];
  return (
    <MockFrame
      note={
        <>
          <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> 3 references attached
        </>
      }
    >
      <Tile>
        <p className="text-[12.5px] font-medium leading-[1.45]" style={{ color: INK }}>
          Film the kiln opening, then cut to the three new glazes on the shelf.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {glazes.map((g) => (
            <div key={g.name}>
              <div className="aspect-square rounded-[6px] border border-black/[0.04]" style={{ background: g.tone }} />
              <p className="mt-1 text-[10px]" style={{ color: MUTED }}>
                {g.name}
              </p>
            </div>
          ))}
        </div>
      </Tile>
    </MockFrame>
  );
}

function DraftMock() {
  const tabs: ChannelKey[] = ["instagram", "tiktok", "threads"];
  const caption = "Three new glazes, straight out of the kiln. Which one goes on your table first?";
  return (
    <MockFrame note={<>Instagram version, {caption.length} / 2,200 characters</>}>
      <div className="mb-2 flex gap-1">
        {tabs.map((k, i) => (
          <span
            key={k}
            className={`inline-flex h-7 w-8 items-center justify-center rounded-[8px] ${i === 0 ? "bg-white" : "opacity-45"}`}
            style={i === 0 ? { boxShadow: TILE_SHADOW } : undefined}
          >
            <Glyph k={k} />
          </span>
        ))}
      </div>
      <Tile>
        <p className="text-[12.5px] leading-[1.5]" style={{ color: INK }}>
          {caption}
        </p>
        <div className="mt-3 flex gap-1.5">
          <span className="h-5 w-5 rounded-[5px]" style={{ background: "#c4d2c6" }} />
          <span className="h-5 w-5 rounded-[5px]" style={{ background: "#b49e86" }} />
          <span className="h-5 w-5 rounded-[5px] border border-black/[0.05]" style={{ background: "#ebe6dc" }} />
        </div>
      </Tile>
    </MockFrame>
  );
}

function ScheduleMock() {
  const days = [
    { d: "Mon", posts: 1 },
    { d: "Tue", posts: 2 },
    { d: "Wed", posts: 0 },
    { d: "Thu", posts: 1, ours: true },
    { d: "Fri", posts: 1 },
  ];
  return (
    <MockFrame note={<>Thursday 18:30 on Instagram, TikTok and Threads</>}>
      <div className="grid grid-cols-5 gap-1.5">
        {days.map(({ d, posts, ours }) => (
          <div key={d}>
            <p className="pb-1.5 text-center text-[10.5px] font-medium" style={{ color: ours ? INK : MUTED }}>
              {d}
            </p>
            <div
              className="flex h-[96px] flex-col gap-1 rounded-[8px] bg-white p-1"
              style={{ boxShadow: ours ? TILE_SHADOW : `inset 0 0 0 1px ${LINE}` }}
            >
              {Array.from({ length: posts }).map((_, i) => (
                <span key={i} className="h-3 rounded-[4px]" style={{ background: "#e4e5e1" }} />
              ))}
              {ours && <span className="mt-auto h-7 rounded-[6px]" style={{ background: INK }} />}
            </div>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

function ResultsMock() {
  const bars = [34, 58, 100, 76, 52, 40, 31];
  return (
    <MockFrame
      note={
        <>
          <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.8} /> 14 new comments in the inbox
        </>
      }
    >
      <Tile>
        <p className="text-[10.5px]" style={{ color: MUTED }}>
          Reach after 7 days
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <p className="font-display text-[24px] font-semibold leading-none tracking-[-0.04em] tabular-nums" style={{ color: INK }}>
            12.4k
          </p>
          <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums" style={{ color: SIGNAL }}>
            +38% saves
          </span>
        </div>
        <div className="mt-3 flex h-[46px] items-end gap-1" aria-hidden>
          {bars.map((h, i) => (
            <span
              key={i}
              className="pr-bar flex-1 rounded-[3px]"
              style={{ height: `${h}%`, background: i === 2 ? INK : "#dcdeda", "--i": i } as CSSProperties}
            />
          ))}
        </div>
      </Tile>
    </MockFrame>
  );
}

const STEPS = [
  { name: "Capture", text: "Notes, references and rough drafts stay next to the idea they belong to.", mock: <IdeaMock /> },
  { name: "Adapt", text: "Write the post once, then tailor each version for its channel.", mock: <DraftMock /> },
  { name: "Schedule", text: "Pick a slot for every channel and see the whole week at a glance.", mock: <ScheduleMock /> },
  { name: "Learn", text: "Follow how it performs and answer comments from one inbox.", mock: <ResultsMock /> },
];

function PostJourney() {
  return (
    <figure
      className="pr-rise mt-12 overflow-hidden rounded-[28px] border bg-white sm:mt-16"
      style={{ ...delay(260), borderColor: LINE, boxShadow: PANEL_SHADOW }}
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 sm:px-6" style={{ borderColor: LINE }}>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px]" style={{ background: SOFT, color: INK }}>
            <StickyNote className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-[14px] font-semibold leading-tight" style={{ color: INK }}>
              Spring glaze drop
            </p>
            <p className="text-[12px]" style={{ color: MUTED }}>
              One post for a ceramics studio, followed through Stone
            </p>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium"
          style={{ color: SIGNAL, borderColor: "#d5e2dc", background: "#f1f6f3" }}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> Scheduled on 3 channels
        </span>
      </figcaption>

      <ol className="grid md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li
            key={step.name}
            className="flex flex-col gap-4 border-t p-5 first:border-t-0 sm:p-6 md:[&:nth-child(2)]:border-t-0 md:[&:nth-child(odd)]:border-r lg:border-t-0 lg:border-r lg:last:border-r-0"
            style={{ borderColor: LINE }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums"
                style={{ borderColor: LINE, color: INK }}
              >
                {i + 1}
              </span>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em]" style={{ color: INK }}>
                {step.name}
              </h2>
            </div>
            <p className="text-[13px] leading-[1.55] lg:min-h-[60px]" style={{ color: MUTED }}>
              {step.text}
            </p>
            <div className="mt-auto">{step.mock}</div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ce que Stone remplace                                                     */
/* -------------------------------------------------------------------------- */

const REPLACES = [
  { before: "Ideas spread across a notes app, screenshots and DMs.", after: "One idea board, with references kept on the draft." },
  { before: "The same post rewritten by hand for each network.", after: "One editor with a version for every channel." },
  { before: "Comments answered inside each app, one at a time.", after: "A single inbox for comments across channels." },
  { before: "Results checked in a different dashboard per network.", after: "Reach, engagement and top posts side by side." },
];

function Replaces() {
  return (
    <section className="py-24 sm:py-32">
      <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14`}>
        <div className="lg:sticky lg:top-[120px] lg:self-start">
          <h2 className="font-display text-[clamp(30px,3.6vw,42px)] font-semibold leading-[1.04] tracking-[-0.045em]" style={{ color: INK }}>
            What it replaces
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-[1.6]" style={{ color: MUTED }}>
            Most social work runs on a notes app, a spreadsheet, each network’s own tools and a folder of screenshots. Stone puts that in one place.
          </p>
        </div>

        <div className="overflow-hidden rounded-[22px] border bg-white" style={{ borderColor: LINE, boxShadow: PANEL_SHADOW }}>
          <div className="hidden grid-cols-2 gap-8 border-b px-6 py-3 text-[12px] font-medium sm:grid" style={{ borderColor: LINE, background: SOFT, color: MUTED }}>
            <span>Before</span>
            <span>With Stone</span>
          </div>
          <ul>
            {REPLACES.map((row) => (
              <li key={row.after} className="grid gap-2 border-t px-6 py-5 first:border-t-0 sm:grid-cols-2 sm:gap-8 sm:py-6" style={{ borderColor: LINE }}>
                <p className="text-[14.5px] leading-[1.55]" style={{ color: MUTED }}>
                  <span className="sr-only">Before: </span>
                  {row.before}
                </p>
                <p className="flex gap-2.5 text-[14.5px] font-medium leading-[1.55]" style={{ color: INK }}>
                  <Check className="mt-[3px] h-4 w-4 shrink-0" strokeWidth={2.2} style={{ color: SIGNAL }} aria-hidden />
                  <span>
                    <span className="sr-only">With Stone: </span>
                    {row.after}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Réseaux                                                                   */
/* -------------------------------------------------------------------------- */

function Channels() {
  const live = CHANNELS.filter((c) => isLive(c.subtitle));
  const soon = CHANNELS.filter((c) => !isLive(c.subtitle));

  return (
    <section className="border-t" style={{ borderColor: LINE }}>
      <div className={`${CONTAINER} py-20 sm:py-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 className="font-display text-[clamp(30px,3.6vw,42px)] font-semibold leading-[1.04] tracking-[-0.045em]" style={{ color: INK }}>
            Works with {live.length} networks today
          </h2>
          <p className="max-w-[38ch] text-[15px] leading-[1.6]" style={{ color: MUTED }}>
            Connect the accounts you already run and manage them side by side.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {live.map(({ key, name, icon: Icon }) => (
            <li key={key} className="flex flex-col gap-6 rounded-[16px] border bg-white p-4" style={{ borderColor: LINE, boxShadow: TILE_SHADOW }}>
              <Icon mono="black" className="h-[22px] w-[22px] shrink-0" />
              <span className="text-[13.5px] font-semibold" style={{ color: INK }}>
                {name}
              </span>
            </li>
          ))}
        </ul>

        {soon.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px]" style={{ color: MUTED }}>
            <span className="font-medium" style={{ color: INK }}>
              Coming soon
            </span>
            {soon.map(({ key, name, icon: Icon }) => (
              <span key={key} className="inline-flex items-center gap-2 opacity-80">
                <Icon mono="black" className="h-3.5 w-3.5 shrink-0 opacity-60" />
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Appel à l'action                                                          */
/* -------------------------------------------------------------------------- */

function Closing() {
  return (
    <section>
      <div className={CONTAINER}>
        <div
          className="grid gap-8 rounded-[28px] px-6 py-12 sm:px-12 sm:py-14 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
          style={{ background: INK, boxShadow: "0 30px 70px -40px rgba(20,22,21,.65)" }}
        >
          <div>
            <h2 className="font-display max-w-[18ch] text-[clamp(30px,4.2vw,50px)] font-semibold leading-[1.02] tracking-[-0.05em] text-white">
              Start with the post you’re planning this week.
            </h2>
            <p className="mt-4 text-[15px] text-white/65">
              The {PLAN.name} plan includes {PLAN.maxChannels} channels.
            </p>
          </div>
          <a
            href="/signup"
            className="inline-flex h-11 w-fit items-center rounded-full bg-white px-6 text-[13.5px] font-semibold transition-colors hover:bg-[#e9eae6] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white"
            style={{ color: INK }}
          >
            Get started
          </a>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Product() {
  return (
    <>
      <style>{STYLES}</style>
      <Nav />
      <main className="min-h-screen font-sans" style={{ background: PAPER, color: INK }}>
        <Hero />
        <Replaces />
        <Channels />
        <Closing />
        <Footer />
      </main>
    </>
  );
}
