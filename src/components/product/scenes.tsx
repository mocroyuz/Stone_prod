import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MousePointer2 } from "lucide-react";
import { CHANNELS, type ChannelKey } from "../../data/channelConfig";

gsap.registerPlugin(ScrollTrigger);

const INK = "#111111";
const GREEN = "#2f8f4e";
const BLUE = "#2563eb";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Selector = ReturnType<typeof gsap.utils.selector>;

/** Builds a paused timeline for a scene and plays it once when the scene scrolls into view. */
function useScene(build: (q: Selector, tl: gsap.core.Timeline, root: HTMLElement) => void | (() => void)) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      const cleanup = build(gsap.utils.selector(root), tl, root);
      ScrollTrigger.create({ trigger: root, start: "top 72%", once: true, onEnter: () => tl.play() });
      return cleanup;
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

function typeInto(tl: gsap.core.Timeline, el: HTMLElement, text: string, duration: number, at: gsap.Position) {
  const state = { n: 0 };
  el.textContent = "";
  tl.to(
    state,
    {
      n: text.length,
      duration,
      ease: "none",
      onUpdate: () => {
        el.textContent = text.slice(0, Math.round(state.n));
      },
    },
    at,
  );
  return () => {
    el.textContent = text;
  };
}

export function Glyph({ name, size = 18 }: { name: ChannelKey; size?: number }) {
  const channel = CHANNELS.find((c) => c.key === name);
  if (!channel) return null;
  const Icon = channel.icon;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center [&>*]:h-full [&>*]:w-full"
      style={{ width: size, height: size }}
    >
      <Icon size={size} mono="black" />
    </span>
  );
}

function Stage({ stageRef, children }: { stageRef: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <div
      ref={stageRef}
      className="relative h-[390px] w-full overflow-hidden rounded-[16px] border border-[#e4e7e1] bg-white p-4 shadow-[0_18px_48px_-36px_rgba(22,34,25,.28)] sm:h-[420px] sm:rounded-[18px] sm:p-5"
    >
      {children}
    </div>
  );
}

const pill = "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium leading-4";

/* ───────────────────────── Hero hub ───────────────────────── */

const HUB: ChannelKey[] = ["instagram", "tiktok", "youtube", "pinterest", "threads", "facebook"];

export function HeroHub() {
  const nodes = HUB.map((key, i) => {
    const angle = ((-90 + i * 60) * Math.PI) / 180;
    return { key, x: 200 + 150 * Math.cos(angle), y: 200 + 150 * Math.sin(angle) };
  });

  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".hub-line"), { strokeDashoffset: 1, duration: 1.1, ease: "power2.out", stagger: 0.1, delay: 0.4 });
      gsap.from(q(".hub-node"), { scale: 0, duration: 0.6, ease: "back.out(2)", stagger: 0.1, delay: 0.7, transformOrigin: "50% 50%" });
      gsap.from(q(".hub-core"), { scale: 0.6, opacity: 0, duration: 0.7, ease: "back.out(2)", delay: 0.2 });
      gsap.to(q(".hub-node"), { y: -5, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.35, from: "random" }, delay: 1.6 });
      q(".hub-dot").forEach((dot, i) => {
        const n = nodes[i];
        gsap
          .timeline({ repeat: -1, repeatDelay: 1.2, delay: 1.6 + i * 0.45 })
          .set(dot, { attr: { cx: 200, cy: 200 }, opacity: 1 })
          .to(dot, { attr: { cx: n.x, cy: n.y }, duration: 1.8, ease: "power1.inOut" })
          .to(dot, { opacity: 0, duration: 0.2 });
      });
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[440px]" aria-hidden>
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" fill="none" stroke={INK} strokeWidth="1.5">
        {nodes.map((n) => (
          <line key={n.key} className="hub-line" x1="200" y1="200" x2={n.x} y2={n.y} pathLength={1} strokeDasharray="1" strokeDashoffset="0" strokeLinecap="round" />
        ))}
        {nodes.map((n) => (
          <circle key={n.key} className="hub-dot" r="3.5" cx="200" cy="200" fill={BLUE} stroke="none" opacity="0" />
        ))}
      </svg>
      <span className="hub-core absolute left-1/2 top-1/2 flex h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[22px] border-[1.5px] border-[#111] bg-white shadow-[0_12px_24px_-12px_rgba(17,17,17,0.35)]">
        <img src="/images/icon.png" alt="" className="h-9 w-9 object-contain" />
      </span>
      {nodes.map((n) => (
        <span
          key={n.key}
          className="hub-node absolute flex h-[52px] w-[52px] items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white"
          style={{ left: `${(n.x / 400) * 100}%`, top: `${(n.y / 400) * 100}%`, margin: "-26px 0 0 -26px" }}
        >
          <Glyph name={n.key} size={22} />
        </span>
      ))}
    </div>
  );
}

/* ───────────────────────── Ideas ───────────────────────── */

export function IdeasScene() {
  const ref = useScene((q, tl, root) => {
    const cards = q(".idea");
    const tags = q(".idea-tag");
    const mover = root.querySelector<HTMLElement>(".idea-move");
    const target = root.querySelector<HTMLElement>(".col-ready");
    tl.from(q(".col"), { opacity: 0, y: 16, duration: 0.5, stagger: 0.1, ease: "power2.out" });
    tl.from(cards, { y: -36, opacity: 0, duration: 0.55, stagger: 0.14, ease: "back.out(1.6)" }, "-=0.1");
    tl.from(tags, { scale: 0, duration: 0.35, stagger: 0.07, ease: "back.out(3)" }, "-=0.2");
    if (mover && target) {
      const lastReady = () => target.querySelector<HTMLElement>(".idea:last-of-type") ?? target;
      tl.set(mover.closest(".col"), { zIndex: 5 }, "+=0.5");
      tl.to(mover, {
        x: () => lastReady().getBoundingClientRect().left - mover.getBoundingClientRect().left,
        y: () => lastReady().getBoundingClientRect().bottom + 8 - mover.getBoundingClientRect().top,
        rotate: 2,
        duration: 1,
        ease: "power2.inOut",
        boxShadow: "0 14px 24px -10px rgba(17,17,17,0.35)",
      });
      tl.to(mover, { rotate: 0, boxShadow: "0 0 0 rgba(0,0,0,0)", duration: 0.3 });
      tl.from(q(".ready-badge"), { scale: 0, duration: 0.4, ease: "back.out(3)" });
    }
  });

  const card = (text: string, tag: string, extra = "") => (
    <div className={`idea rounded-lg border border-[#e0e0dd] bg-white p-2 ${extra}`}>
      <p className="text-[11px] font-medium leading-[14px]">{text}</p>
      <span className={`idea-tag mt-2 whitespace-nowrap ${pill} border-[#d6d6d3] text-[#6b6f7b]`}>{tag}</span>
    </div>
  );

  return (
    <Stage stageRef={ref}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Ideas</p>
        <div className="flex gap-1.5">
          <span className={`${pill} border-[#111]`}>Board</span>
          <span className={`${pill} border-[#d6d6d3] text-[#6b6f7b]`}>Gallery</span>
        </div>
      </div>
      <div className="mt-4 grid h-[calc(100%-44px)] grid-cols-3 gap-2.5">
        <div className="col flex flex-col gap-2 rounded-xl bg-[#f5f4f1] p-2">
          <p className="px-1 text-[11px] font-semibold">To Do</p>
          {card("Studio tour, one continuous take", "Video")}
          {card("Answer: how do I move a post?", "Tips")}
        </div>
        <div className="col flex flex-col gap-2 rounded-xl bg-[#f5f4f1] p-2">
          <p className="px-1 text-[11px] font-semibold">In Progress</p>
          {card("Packaging, before and after", "Launch", "idea-move relative z-10")}
        </div>
        <div className="col col-ready flex flex-col gap-2 rounded-xl bg-[#f5f4f1] p-2">
          <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold">
            Ready
            <span className="ready-badge flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111] px-1 text-[9px] text-white">
              2
            </span>
          </p>
          {card("Weekly recap carousel", "Inspiration")}
        </div>
      </div>
    </Stage>
  );
}

/* ───────────────────────── Compose ───────────────────────── */

const POST_TEXT = "Three things we changed in the studio this month, and the one we would undo.";

export function ComposeScene() {
  const ref = useScene((q, tl, root) => {
    const typed = root.querySelector<HTMLElement>(".typed");
    let restore: (() => void) | undefined;
    tl.from(q(".c-row"), { opacity: 0, y: 14, duration: 0.45, stagger: 0.08, ease: "power2.out" });
    q(".chan").forEach((chip, i) => {
      tl.to(chip, { backgroundColor: INK, color: "#ffffff", borderColor: INK, duration: 0.25 }, `+=${i === 0 ? 0.1 : 0.18}`);
      tl.fromTo(chip, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, "<");
    });
    if (typed) restore = typeInto(tl, typed, POST_TEXT, 2.2, "+=0.2");
    tl.from(q(".thumb"), { scale: 0.6, opacity: 0, duration: 0.45, ease: "back.out(2)" }, "-=0.6");
    tl.from(q(".follow"), { x: -24, opacity: 0, duration: 0.45, stagger: 0.12, ease: "power2.out" });
    tl.to(q(".custom"), { backgroundColor: "#f5f4f1", duration: 0.3 });
    tl.to(q(".btn"), { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1 }, "+=0.5");
    tl.to(q(".btn-a"), { opacity: 0, y: -8, duration: 0.2 }, "<0.1");
    tl.fromTo(q(".btn-b"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 }, "<");
    return () => restore?.();
  });

  return (
    <Stage stageRef={ref}>
      <div className="c-row flex items-center gap-2">
        {(
          [
            ["instagram", "Instagram"],
            ["tiktok", "TikTok"],
            ["youtube", "YouTube Shorts"],
          ] as [ChannelKey, string][]
        ).map(([key, label]) => (
          <span
            key={key}
            className="chan inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#d6d6d3] px-2.5 py-1 text-[11px] font-medium text-[#6b6f7b]"
          >
            <Glyph name={key} size={13} />
            {label}
          </span>
        ))}
      </div>
      <div className="c-row mt-4 rounded-xl border border-[#d6d6d3] p-3">
        <p className="min-h-[54px] text-[12.5px] leading-[1.5]">
          <span className="typed">{POST_TEXT}</span>
        </p>
        <div className="mt-2 flex gap-2">
          <img src="/images/case-1.jpg" alt="" className="thumb h-14 w-14 rounded-md object-cover" />
          <span className="flex h-14 w-14 items-center justify-center rounded-md border border-dashed border-[#c9c9c5] text-[18px] text-[#9a9ea9]">
            +
          </span>
        </div>
      </div>
      <p className="c-row mt-4 text-[11px] font-semibold">Customize per channel</p>
      <div className="mt-2 flex flex-col gap-1.5 text-[11px]">
        <div className="follow flex items-center justify-between rounded-lg border border-[#e0e0dd] px-3 py-2">
          <span className="flex items-center gap-2">
            <Glyph name="instagram" size={14} /> Follows your text
          </span>
        </div>
        <div className="follow flex items-center justify-between rounded-lg border border-[#e0e0dd] px-3 py-2">
          <span className="flex items-center gap-2">
            <Glyph name="tiktok" size={14} /> Follows your text
          </span>
        </div>
        <div className="follow custom flex items-center justify-between rounded-lg border border-[#111] px-3 py-2">
          <span className="flex items-center gap-2">
            <Glyph name="youtube" size={14} /> Own title
          </span>
          <span className={`${pill} border-[#111]`}>Customized</span>
        </div>
      </div>
      <div className="c-row absolute bottom-4 left-4 right-4 flex items-center justify-between sm:bottom-5 sm:left-5 sm:right-5">
        <p className="text-[11px] text-[#6b6f7b]">Tue, 6:30 pm &middot; Europe/Paris</p>
        <span className="btn relative inline-flex h-9 min-w-[118px] items-center justify-center rounded-full bg-[#111] px-4 text-[11px] font-semibold text-white">
          <span className="btn-a">Schedule</span>
          <span className="btn-b absolute inset-0 flex items-center justify-center opacity-0">Scheduled &#10003;</span>
        </span>
      </div>
    </Stage>
  );
}

/* ───────────────────────── Calendar ───────────────────────── */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const SLOTS = ["9:00", "12:00", "15:00", "18:00"];
const CAL_POSTS: { col: number; row: number; ch: ChannelKey; title: string; move?: boolean }[] = [
  { col: 1, row: 1, ch: "instagram", title: "Studio tour" },
  { col: 2, row: 3, ch: "tiktok", title: "Packaging", move: true },
  { col: 3, row: 2, ch: "youtube", title: "Process" },
  { col: 4, row: 1, ch: "pinterest", title: "Moodboard" },
  { col: 5, row: 4, ch: "threads", title: "Recap" },
  { col: 2, row: 4, ch: "instagram", title: "Q&A" },
];

export function CalendarScene() {
  const ref = useScene((q, tl, root) => {
    const grid = root.querySelector<HTMLElement>(".cal-grid");
    const mover = root.querySelector<HTMLElement>(".cal-move");
    const drop = root.querySelector<HTMLElement>(".cal-drop");
    const cursor = root.querySelector<HTMLElement>(".cal-cursor");
    tl.from(q(".cal-day"), { opacity: 0, y: -10, duration: 0.35, stagger: 0.06 });
    tl.from(q(".cal-chip"), { opacity: 0, scale: 0.7, y: -18, duration: 0.45, stagger: 0.16, ease: "back.out(2)" }, "-=0.1");
    if (grid && mover && drop && cursor) {
      const rel = (el: HTMLElement) => {
        const g = grid.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height };
      };
      tl.set(cursor, { opacity: 1 }, "+=0.5");
      tl.fromTo(
        cursor,
        { x: () => rel(mover).x + rel(mover).w + 60, y: () => rel(mover).y + rel(mover).h + 50 },
        { x: () => rel(mover).x + rel(mover).w * 0.6, y: () => rel(mover).y + rel(mover).h * 0.5, duration: 0.7, ease: "power2.out" },
      );
      tl.to(mover, { scale: 1.06, boxShadow: "0 14px 24px -10px rgba(17,17,17,0.4)", duration: 0.2 });
      tl.to(drop, { opacity: 1, duration: 0.25 }, "<");
      tl.to(
        [mover, cursor],
        {
          x: (_i, t) => {
            const d = rel(drop);
            const m = rel(mover);
            return t === mover ? d.x - (m.x - (gsap.getProperty(mover, "x") as number)) : d.x + d.w * 0.6;
          },
          y: (_i, t) => {
            const d = rel(drop);
            const m = rel(mover);
            return t === mover ? d.y - (m.y - (gsap.getProperty(mover, "y") as number)) : d.y + d.h * 0.5;
          },
          duration: 1,
          ease: "power2.inOut",
        },
        "+=0.15",
      );
      tl.to(mover, { scale: 1, boxShadow: "0 0 0 rgba(0,0,0,0)", duration: 0.25 });
      tl.to(drop, { opacity: 0, duration: 0.2 }, "<");
      tl.to(cursor, { opacity: 0, duration: 0.3 }, "+=0.2");
    }
  });

  const cell = (col: number, row: number) => ({ gridColumn: col, gridRow: row });

  return (
    <Stage stageRef={ref}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">This week</p>
        <div className="flex gap-1.5">
          <span className={`${pill} border-[#d6d6d3] text-[#6b6f7b]`}>3 days</span>
          <span className={`${pill} border-[#111]`}>Week</span>
          <span className={`${pill} border-[#d6d6d3] text-[#6b6f7b]`}>Month</span>
        </div>
      </div>
      <div className="cal-grid relative mt-4 grid h-[calc(100%-44px)] grid-cols-[34px_repeat(5,1fr)] grid-rows-[22px_repeat(4,1fr)] gap-x-1.5 gap-y-1.5">
        <span style={{ gridColumn: 1, gridRow: 1 }} />
        {DAYS.map((d, i) => (
          <span key={d} className="cal-day text-center text-[10px] font-medium text-[#6b6f7b]" style={{ gridColumn: i + 2, gridRow: 1 }}>
            {d}
          </span>
        ))}
        {SLOTS.map((s, i) => (
          <span key={s} className="text-[9px] text-[#9a9ea9]" style={{ gridColumn: 1, gridRow: i + 2 }}>
            {s}
          </span>
        ))}
        {DAYS.flatMap((d, c) =>
          SLOTS.map((s, r) => (
            <span key={d + s} className="rounded-md border border-[#eeeeeb]" style={cell(c + 2, r + 2)} />
          )),
        )}
        <span className="cal-drop rounded-md border-[1.5px] border-dashed border-[#111] opacity-0" style={cell(5, 3)} />
        {CAL_POSTS.map((p) => (
          <div
            key={p.title}
            className={`cal-chip ${p.move ? "cal-move relative z-10" : ""} flex min-w-0 flex-col justify-center gap-0.5 rounded-md border border-[#d6d6d3] bg-[#fafaf9] px-1.5`}
            style={cell(p.col + 1, p.row + 1)}
          >
            <Glyph name={p.ch} size={12} />
            <span className="truncate text-[9.5px] leading-3">{p.title}</span>
          </div>
        ))}
        <MousePointer2 className="cal-cursor pointer-events-none absolute left-0 top-0 z-20 h-5 w-5 fill-[#111] text-white opacity-0" />
      </div>
    </Stage>
  );
}

/* ───────────────────────── Inbox ───────────────────────── */

const COMMENTS = [
  { name: "Maya R.", text: "Which camera did you use for the overhead shots?", first: true },
  { name: "Julien B.", text: "Saved this for our own launch, thank you." },
  { name: "Sana K.", text: "Is the second take the one you end up keeping?" },
  { name: "Inès M.", text: "Love the before and after framing." },
];
const REPLY = "A Sony ZV-E10, 24mm. The overhead rig is a cheap boom arm.";

export function InboxScene() {
  const ref = useScene((q, tl, root) => {
    const reply = root.querySelector<HTMLElement>(".reply-text");
    let restore: (() => void) | undefined;
    tl.from(q(".cm"), { x: 48, opacity: 0, duration: 0.55, stagger: 0.18, ease: "power3.out" });
    tl.from(q(".unread"), { scale: 0, duration: 0.3, stagger: 0.1, ease: "back.out(3)" }, "-=0.2");
    tl.from(q(".reply"), { height: 0, opacity: 0, duration: 0.4, ease: "power2.out" }, "+=0.5");
    if (reply) restore = typeInto(tl, reply, REPLY, 1.7, "+=0.1");
    tl.to(q(".first .unread"), { scale: 0, duration: 0.25 }, "+=0.3");
    tl.from(q(".answered"), { opacity: 0, x: -8, duration: 0.3 }, "<");
    return () => restore?.();
  });

  return (
    <Stage stageRef={ref}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Comments</p>
        <span className={`${pill} border-[#d6d6d3] text-[#6b6f7b]`}>Mark all as read</span>
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        {COMMENTS.map((c) => (
          <li key={c.name} className={`cm ${c.first ? "first" : ""} rounded-xl border border-[#e0e0dd] p-3`}>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ecece8] text-[10px] font-semibold">
                {c.name[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[11px] font-semibold">
                  {c.name}
                  <span className="unread h-1.5 w-1.5 rounded-full" style={{ background: BLUE }} />
                  {c.first && <span className="answered text-[10px] font-normal text-[#6b6f7b]">Answered</span>}
                </p>
                <p className="mt-0.5 text-[12px] leading-[1.4] text-[#3d4150]">{c.text}</p>
                {c.first && (
                  <div className="reply mt-2.5 overflow-hidden rounded-lg border border-[#111] px-2.5 py-2">
                    <p className="min-h-[34px] text-[11.5px] leading-[1.4]">
                      <span className="reply-text">{REPLY}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Stage>
  );
}

/* ───────────────────────── Insights ───────────────────────── */

const LINE = "M0 140 C40 132 62 92 100 102 S160 150 200 112 S262 42 300 58 S362 92 400 72";

export function InsightsScene() {
  const ref = useScene((q, tl, root) => {
    const path = root.querySelector<SVGPathElement>(".chart-line");
    const len = path?.getTotalLength() ?? 600;
    const counters = q(".count") as HTMLElement[];
    const originals = counters.map((el) => el.textContent ?? "");
    tl.from(q(".stat"), { opacity: 0, y: 14, duration: 0.45, stagger: 0.1, ease: "power2.out" });
    counters.forEach((el, i) => {
      const target = Number(el.dataset.value);
      const state = { v: 0 };
      el.textContent = "0";
      tl.to(
        state,
        {
          v: target,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = Math.round(state.v).toLocaleString("en-US");
          },
        },
        i === 0 ? "<0.1" : "<",
      );
    });
    tl.from(q(".delta"), { opacity: 0, y: 6, duration: 0.4, stagger: 0.08 }, "-=0.5");
    tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, "-=1");
    tl.from(q(".chart-area"), { opacity: 0, duration: 0.8 }, "-=0.6");
    tl.from(q(".marker"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.4 }, "-=0.2");
    tl.from(q(".dot"), { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)" }, "<0.1");
    tl.from(q(".best"), { opacity: 0, y: 10, scale: 0.9, duration: 0.45, ease: "back.out(2)" });
    tl.from(q(".sched"), { opacity: 0, y: 12, duration: 0.4 }, "-=0.1");
    return () => {
      counters.forEach((el, i) => {
        el.textContent = originals[i];
      });
    };
  });

  const stat = (label: string, value: number, delta: string) => (
    <div className="stat rounded-xl border border-[#e0e0dd] p-3">
      <p className="text-[10px] text-[#6b6f7b]">{label}</p>
      <p className="count mt-1 text-[20px] font-medium leading-none tracking-[-0.02em]" data-value={value}>
        {value.toLocaleString("en-US")}
      </p>
      <p className="delta mt-1.5 text-[10px] font-medium" style={{ color: GREEN }}>
        {delta} vs last period
      </p>
    </div>
  );

  return (
    <Stage stageRef={ref}>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12px] font-semibold">Performance overview</p>
        <span className="rounded-full bg-[#f4f5f2] px-2.5 py-1 text-[9px] font-medium text-[#788078]">Sample data</span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {stat("Followers", 12840, "+11%")}
        {stat("Reactions", 1594, "+72%")}
        {stat("Comments", 199, "+47%")}
      </div>
      <div className="relative mt-4 rounded-xl border border-[#e0e0dd] px-3 pb-2 pt-3">
        <div className="flex items-start justify-between">
          <p className="text-[11px] font-semibold">Best time to post</p>
          <span className="best rounded-lg border-[1.5px] border-[#111] bg-white px-2 py-1 text-[11px] font-semibold">
            Tuesday &middot; 6:30 pm
          </span>
        </div>
        <svg viewBox="0 0 400 170" className="mt-1 h-[150px] w-full" fill="none" preserveAspectRatio="none">
          <path className="chart-area" d={`${LINE} L400 170 L0 170 Z`} fill="#111" fillOpacity="0.05" />
          <line className="marker" x1="300" y1="58" x2="300" y2="170" stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
          <path className="chart-line" d={LINE} stroke={INK} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle className="dot" cx="300" cy="58" r="5" fill="#fff" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <span className="sched mt-3 inline-flex h-9 items-center rounded-full bg-[#111] px-4 text-[11px] font-semibold text-white">
        Schedule for Tue 6:30 pm
      </span>
    </Stage>
  );
}
