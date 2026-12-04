import { Fragment, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlignLeft, ArrowUpRight, CalendarDays, CircleDot, Clock, FileText, MessageCircle } from "lucide-react";
import { CHANNELS, type ChannelKey } from "../data/channelConfig";
import { Nav } from "./Landing";

const INK = "#111111";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canHover() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;
}

function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

/** Hover = scale + léger tilt 3D qui suit la souris. */
function useHoverMotion<T extends HTMLElement>({ scale = 1.02, tilt = 2.5 } = {}) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return;

    gsap.set(el, { transformPerspective: 1200 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.3, ease: "power2.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.3, ease: "power2.out" });

    const onEnter = () => {
      gsap.set(el, { zIndex: 20 });
      gsap.to(el, { scale, duration: 0.22, ease: "power2.out", overwrite: "auto" });
    };
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * tilt);
      rx(-(py - 0.5) * tilt);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      el.style.setProperty("--px", String(px));
      el.style.setProperty("--py", String(py));
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      el.style.setProperty("--px", "0.5");
      el.style.setProperty("--py", "0.5");
      gsap.to(el, {
        scale: 1,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(el, { zIndex: 0 });
        },
      });
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [scale, tilt]);

  return ref;
}

/** Découpe un texte en mots masqués (reveal par le bas). */
function Words({ text, wordClass }: { text: string; wordClass: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
            <span className={`${wordClass} inline-block will-change-transform`}>{word}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/** Lien magnétique : suit légèrement le curseur, revient en élastique. */
function MagneticLink({ strength = 0.3, children, ...props }: ComponentPropsWithoutRef<"a"> & { strength?: number }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return;

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      gsap.to(el, { x, y, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    };
    const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)", overwrite: "auto" });

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);

  return (
    <a ref={ref} {...props}>
      {children}
    </a>
  );
}

function PrimaryButton({ href, children }: { href: string; children: string }) {
  return (
    <MagneticLink
      href={href}
      className="stone-btn group relative inline-flex h-10 items-center gap-1.5 overflow-hidden rounded-full px-7 text-[12.5px] font-semibold text-white"
      style={{ background: INK }}
    >
      <span className="relative z-10">{children}</span>
      <ArrowUpRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
    </MagneticLink>
  );
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const STYLES = `
.stone-btn::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.32) 50%,transparent 70%);transform:translateX(-130%)}
.stone-btn:hover::after{transform:translateX(130%);transition:transform .9s cubic-bezier(.22,1,.36,1)}

@keyframes stone-marquee{to{transform:translateX(-50%)}}
.stone-marquee-track{animation:stone-marquee 32s linear infinite}
.stone-marquee:hover .stone-marquee-track{animation-play-state:paused}

@keyframes stone-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(22px,-26px,0)}}
.stone-float{animation:stone-float 11s ease-in-out infinite;will-change:transform}
.stone-float-slow{animation:stone-float 16s ease-in-out infinite reverse;will-change:transform}

@keyframes stone-ping{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(2.6);opacity:0}}
.stone-ping{animation:stone-ping 2.2s cubic-bezier(0,0,.2,1) infinite}

@media (hover:hover){
  .ps-stage:has(.ps-problem:hover) :is(.ps-problem:not(:hover), .ps-solution){opacity:.6}
}
.ps-solution{transition:opacity .25s ease}
.ps-problem{transition:opacity .25s ease,background-color .25s,border-color .25s,box-shadow .25s}

@media (prefers-reduced-motion:reduce){
  .stone-marquee-track,.stone-float,.stone-float-slow,.stone-ping{animation:none}
}
`;

/* -------------------------------------------------------------------------- */
/*  Mocks d'interface                                                         */
/* -------------------------------------------------------------------------- */

const STEP_CARD_BG = "linear-gradient(180deg, #cfe8f5 0%, #e2f1f9 40%, #f7fbfd 64%, #ffffff 86%)";
const MOCK_SHADOW = "0 1px 2px rgba(16,40,56,.05), 0 10px 26px -14px rgba(16,40,56,.22)";

function Glyph({ k }: { k: ChannelKey }) {
  const channel = CHANNELS.find((c) => c.key === k);
  if (!channel) return null;
  const Icon = channel.icon;
  return <Icon mono="black" className="h-3.5 w-3.5 shrink-0" />;
}

function MockCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[14px] bg-white p-4 ${className}`} style={{ boxShadow: MOCK_SHADOW }}>
      {children}
    </div>
  );
}

function MockRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 py-1.5 text-[11px]">
      <span className="flex w-[72px] shrink-0 items-center gap-1.5 text-[#8a918d]">
        {icon}
        {label}
      </span>
      <span className="font-medium text-[#171a18]">{children}</span>
    </div>
  );
}

function ChannelsMock() {
  const rows: { k: ChannelKey; name: string; tint: string }[] = [
    { k: "instagram", name: "Instagram", tint: "#fdeef1" },
    { k: "tiktok", name: "TikTok", tint: "#e8f6f2" },
  ];
  return (
    <MockCard>
      <p className="text-[14px] font-semibold tracking-[-0.02em] text-[#171a18]">2 of 3 channels</p>
      <div className="mt-2.5 h-[5px] overflow-hidden rounded-full bg-[#eef0f2]">
        <div className="h-full w-2/3 rounded-full bg-[#3f86bd]" />
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-[#8a918d]">
        <span>Free plan</span>
        <span>1 slot left</span>
      </div>
      <div className="mt-3 space-y-3 border-t border-[#eef0f2] pt-3">
        {rows.map((r) => (
          <div key={r.k} className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full" style={{ background: r.tint }}>
              <Glyph k={r.k} />
            </span>
            <span>
              <span className="block text-[10px] text-[#8a918d]">{r.name}</span>
              <span className="block text-[11.5px] font-medium text-[#171a18]">Connected</span>
            </span>
          </div>
        ))}
      </div>
    </MockCard>
  );
}

function PostMock() {
  return (
    <MockCard>
      <p className="flex items-center gap-1.5 text-[10px] text-[#5f6864]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f0a43a]" />
        Post
      </p>
      <p className="mt-1.5 text-[14px] font-semibold tracking-[-0.02em] text-[#171a18]">Spring launch post</p>
      <div className="mt-3 flex gap-4 border-b border-[#eef0f2] text-[10.5px]">
        <span className="-mb-px flex items-center gap-1 border-b border-[#171a18] pb-2 font-medium text-[#171a18]">
          <FileText className="h-3 w-3" strokeWidth={1.8} /> Details
        </span>
        <span className="flex items-center gap-1 pb-2 text-[#8a918d]">
          <MessageCircle className="h-3 w-3" strokeWidth={1.8} /> Comments
        </span>
      </div>
      <div className="mt-1.5">
        <MockRow icon={<CircleDot className="h-3 w-3" strokeWidth={1.8} />} label="Status">
          <span className="rounded-[5px] bg-[#e3f5ea] px-1.5 py-0.5 text-[10px] font-medium text-[#2f8a4e]">Scheduled</span>
        </MockRow>
        <MockRow icon={<CalendarDays className="h-3 w-3" strokeWidth={1.8} />} label="Date">
          Thu 11 Dec, 18:30
        </MockRow>
        <MockRow icon={<AlignLeft className="h-3 w-3" strokeWidth={1.8} />} label="Caption">
          <span className="block h-1.5 w-24 rounded-full bg-[#eceeed]" />
        </MockRow>
      </div>
    </MockCard>
  );
}

function ReportCard() {
  return (
    <MockCard className="py-3">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-semibold text-[#171a18]">Weekly report</p>
        <span className="rounded-[5px] bg-[#fdeaea] px-1.5 py-0.5 text-[9.5px] font-medium text-[#d64545]">Top post</span>
      </div>
      <div className="mt-1.5">
        <MockRow icon={<CalendarDays className="h-3 w-3" strokeWidth={1.8} />} label="Dates">
          Mon 1 Dec <span className="mx-1 text-[#8a918d]">→</span> Sun 7 Dec
        </MockRow>
        <MockRow icon={<Clock className="h-3 w-3" strokeWidth={1.8} />} label="Reach">
          12.4k
        </MockRow>
      </div>
      <div className="mt-1.5 space-y-1.5">
        <span className="block h-1.5 rounded-full bg-[#eceeed]" />
        <span className="block h-1.5 w-3/4 rounded-full bg-[#eceeed]" />
      </div>
    </MockCard>
  );
}

function InsightsMock() {
  return (
    <div className="space-y-2.5">
      <ReportCard />
      <ReportCard />
    </div>
  );
}

function CommentMock() {
  return (
    <MockCard>
      <p className="flex items-center gap-1.5 text-[10px] text-[#5f6864]">
        <MessageCircle className="h-3 w-3" strokeWidth={1.8} /> New comment
      </p>
      <p className="mt-1.5 text-[13px] font-semibold tracking-[-0.02em] text-[#171a18]">“Love this launch!”</p>
      <div className="mt-2.5 space-y-1.5">
        <span className="block h-1.5 rounded-full bg-[#eceeed]" />
        <span className="block h-1.5 w-2/3 rounded-full bg-[#eceeed]" />
      </div>
      <div className="mt-3 flex items-center gap-2 text-[10.5px] text-[#8a918d]">
        <span className="rounded-[5px] bg-[#e8f1fb] px-1.5 py-0.5 font-medium text-[#3f86bd]">Reply</span>
        <span>2 min ago</span>
      </div>
    </MockCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  Démo scroll : texte fixe + cadre fixe + interface qui monte               */
/* -------------------------------------------------------------------------- */

const DEMO_FRAME_BG = "linear-gradient(155deg, #3f86bd 0%, #7fb8e0 52%, #cfe8f5 100%)";

const DEMO_ITEMS: ReactNode[] = [
  <ChannelsMock key="channels" />,
  <PostMock key="post" />,
  <ReportCard key="report-1" />,
  <CommentMock key="comment" />,
  <InsightsMock key="insights" />,
];

function ScrollDemo() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const track = trackRef.current;
    if (!section || !frame || !track || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".demo-item", track);

      let frameH = 0;
      let startY = 0;
      let endY = 0;
      let tops: number[] = [];
      let heights: number[] = [];

      const measure = () => {
        frameH = frame.clientHeight;
        startY = frameH * 0.78; // le premier élément pointe déjà par le bas
        endY = Math.min(0, frameH - track.scrollHeight); // le dernier se pose en bas du cadre
        tops = items.map((el) => el.offsetTop);
        heights = items.map((el) => el.offsetHeight);
      };

      const render = (p: number) => {
        const move = clamp(p / 0.92); // les 8 % finaux = pause avant la section suivante
        const y = startY + (endY - startY) * move;
        gsap.set(track, { y });

        items.forEach((el, i) => {
          // t = 0 : l'élément est sous le cadre, t = 1 : il est entièrement entré
          const t = clamp((frameH - (y + tops[i])) / (heights[i] * 0.85));
          const e = 1 - Math.pow(1 - t, 3);
          gsap.set(el, { opacity: e, scale: 0.94 + 0.06 * e });
        });
      };

      measure();
      render(0);

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom", // la section haute défile pendant que le bloc sticky reste collé
        scrub: 0.5,
        invalidateOnRefresh: true,
        onRefresh: () => {
          measure();
          render(0);
        },
        onUpdate: (self) => render(self.progress),
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className={`relative bg-white ${reduced ? "" : "h-[420vh]"}`}>
      <div
        className={`${reduced ? "" : "sticky top-0 h-screen"} mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-8 px-5 pb-8 pt-24 sm:px-7 md:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] md:gap-14`}
      >
        {/* 1. Texte fixe à gauche */}
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#68716d]">Workspace</p>
          <h2 className="mt-4 max-w-[420px] text-[clamp(30px,4vw,48px)] font-medium leading-[1.02] tracking-[-0.055em] text-[#171a18]">
            Everything you publish, in one place.
          </h2>
          <p className="mt-4 max-w-[340px] text-[14px] leading-[1.65] text-[#5f6864]">
            Connect your channels, plan each post and read the results — without ever leaving the workspace.
          </p>
        </div>

        {/* 2. Grand cadre coloré immobile à droite */}
        <div
          ref={frameRef}
          className={`relative h-[46vh] w-full overflow-hidden rounded-[28px] md:h-[72vh] ${reduced ? "overflow-y-auto" : ""}`}
          style={{ background: DEMO_FRAME_BG }}
        >
          {/* 3 & 4. Les éléments d'interface montent et arrivent par le bas */}
          <div
            ref={trackRef}
            className="absolute inset-x-0 top-0 mx-auto flex w-full max-w-[380px] flex-col gap-4 px-5 py-6 will-change-transform"
          >
            {DEMO_ITEMS.map((item, i) => (
              <div key={i} className="demo-item will-change-transform">
                {item}
              </div>
            ))}
          </div>

          {/* Léger fondu en haut du cadre quand les éléments sortent */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#3f86bd]/40 to-transparent"
          />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Étapes                                                                    */
/* -------------------------------------------------------------------------- */

const STEPS = [
  { title: "Connect channels", text: "Link Instagram, TikTok and your other accounts in a few clicks.", mock: <ChannelsMock /> },
  { title: "Plan your posts", text: "Write each post, tailor it per channel and pick when it goes live.", mock: <PostMock /> },
  { title: "See insights", text: "Find out which posts, formats and times bring the most reach.", mock: <InsightsMock /> },
];

function StepCard({ n, title, text, mock }: { n: number; title: string; text: string; mock: ReactNode }) {
  return (
    <article className="step-card relative flex flex-col overflow-hidden rounded-[26px]" style={{ background: STEP_CARD_BG }}>
      <div className="relative h-[236px] px-5 pt-5">
        <div
          aria-hidden
          className="h-[188px] overflow-hidden"
          style={{
            maskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
          }}
        >
          {mock}
        </div>
        <span className="absolute bottom-4 left-1/2 inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-white text-[14px] font-medium text-[#171a18] shadow-[0_1px_3px_rgba(16,40,56,.1)]">
          {n}
        </span>
      </div>
      <div className="mx-4 border-t border-dashed border-[#cbdfea]" />
      <div className="px-6 pb-9 pt-7 text-center">
        <h3 className="font-display text-[22px] font-normal leading-tight tracking-[-0.03em] text-[#171a18]">{title}</h3>
        <p className="mx-auto mt-2.5 max-w-[240px] text-[13px] leading-[1.6] text-[#5f6864]">{text}</p>
      </div>
    </article>
  );
}

function Steps() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ scrollTrigger: { trigger: root, start: "top 75%", once: true }, defaults: { ease: "power3.out" } })
        .from(q(".steps-head > *"), { opacity: 0, y: 16, duration: 0.6, stagger: 0.08 })
        .from(q(".step-card"), { opacity: 0, y: 28, duration: 0.65, stagger: 0.1, clearProps: "opacity,transform" }, "-=0.35");
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="px-5 pb-24 pt-8 sm:px-7 sm:pb-28 sm:pt-12">
      <div className="mx-auto w-full max-w-[960px]">
        <div className="steps-head text-center">
          <h2 className="font-display text-[clamp(32px,4.2vw,46px)] font-normal leading-[1.06] tracking-[-0.045em] text-[#171a18]">
            Get started in minutes
          </h2>
          <p className="mx-auto mt-4 max-w-[310px] text-[14px] leading-[1.6] text-[#5f6864]">
            Connect your accounts, plan your first post and follow the results from one workspace.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-[380px] gap-5 md:max-w-none md:grid-cols-3">
          {STEPS.map((step, i) => (
            <StepCard key={step.title} n={i + 1} {...step} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero                                                                      */
/* -------------------------------------------------------------------------- */

function Hero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(q(".hero-eyebrow"), { opacity: 0, x: -16, duration: 0.6 })
        .from(q(".hero-word"), { yPercent: 115, rotate: 4, filter: "blur(10px)", clearProps: "filter", transformOrigin: "0% 100%", duration: 1, stagger: 0.08 }, "-=0.3")
        .from(q(".hero-desc"), { opacity: 0, y: 16, duration: 0.7 }, "-=0.6")
        .from(q(".hero-cta"), { opacity: 0, y: 16, scale: 0.9, duration: 0.7 }, "-=0.5");

      gsap.to(q(".hero-blob"), {
        yPercent: (i) => (i % 2 ? -40 : 35),
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="hero-section relative isolate overflow-hidden bg-white pb-16 pt-[112px] sm:pb-24 sm:pt-[142px]">
      <div
        aria-hidden
        className="hero-grid pointer-events-none absolute inset-0 opacity-[0.34]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(63,134,189,.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(63,134,189,.08) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          maskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
        }}
      />

      <div aria-hidden className="hero-blob pointer-events-none absolute -left-24 top-24 -z-10">
        <div className="stone-float h-[320px] w-[320px] rounded-full bg-[#bfe0f3]/70 blur-3xl" />
      </div>
      <div aria-hidden className="hero-blob pointer-events-none absolute -right-20 top-10 -z-10">
        <div className="stone-float-slow h-[360px] w-[360px] rounded-full bg-[#d3eaf7]/80 blur-3xl" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-white/0 to-white" />

      <div className="relative mx-auto w-full max-w-[1200px] px-5 sm:px-7">
        <div className="grid gap-7 md:grid-cols-[minmax(0,1.35fr)_minmax(230px,.65fr)] md:items-end md:gap-12">
          <div>
            <div className="hero-eyebrow flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.19em] text-[#68716d]">
              <img src="/images/icon.png" alt="" className="h-[17px] w-[17px] object-contain" />
              <span>Stone</span>
              <span className="text-[#b8c0bb]">/</span>
              <span>Product</span>
            </div>
            <h1 className="mt-5 max-w-[760px] text-[clamp(42px,6.1vw,76px)] font-medium leading-[.99] tracking-[-0.065em] text-[#171a18]">
              <Words text="We’ve orchestrated" wordClass="hero-word" />
              <span className="block text-[#3f86bd]">
                <Words text="your social workflow." wordClass="hero-word" />
              </span>
            </h1>
          </div>
          <div className="md:pb-1">
            <p className="hero-desc max-w-[340px] text-[14px] leading-[1.65] text-[#5f6864]">
              From the first idea to the final insight, Stone brings your channels, content and conversations into one clear workspace.
            </p>
            <div className="hero-cta mt-5">
              <PrimaryButton href="/signup">Explore Stone</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Marquee                                                                   */
/* -------------------------------------------------------------------------- */

const MARQUEE_ITEMS = ["Ideas", "Planning", "Publishing", "Conversations", "Insights", "Collaboration", "Analytics"];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div
      aria-hidden
      className="stone-marquee relative overflow-hidden border-y border-[#e9ebe6] bg-white/60 py-5 [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]"
    >
      <div className="stone-marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {items.map((item, i) => (
              <li key={`${item}-${i}`} className="flex items-center text-[22px] font-medium tracking-[-0.04em] text-[#9aa19d] transition-colors duration-300 hover:text-[#171a18] sm:text-[28px]">
                <span className="px-6 sm:px-9">{item}</span>
                <span className="text-[14px] text-[#83b5a6]">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Problem / Solution                                                        */
/* -------------------------------------------------------------------------- */

function ProblemCard({ n, title, text, className }: { n: string; title: string; text: string; className: string }) {
  const ref = useHoverMotion<HTMLElement>({ scale: 1.015, tilt: 2 });
  return (
    <article
      ref={ref}
      className={`ps-problem group relative z-10 min-h-[200px] w-full max-w-[400px] rounded-[22px] border border-transparent p-5 hover:border-[#e8edf5] hover:bg-white hover:shadow-[0_24px_56px_-34px_rgba(30,48,41,.4)] ${className}`}
    >
      <span className="mb-3 inline-flex rounded-full border border-[#e8edf5] bg-[#f2f6fd] px-3 py-1 text-[10.5px] font-medium text-[#4c6789] transition-colors duration-200 group-hover:border-[#4d8fe9] group-hover:bg-[#4d8fe9] group-hover:text-white">
        Problem {n}
      </span>
      <h3 className="max-w-[320px] text-[19px] font-medium leading-[1.08] tracking-[-0.04em] text-[#171a18] sm:text-[22px]">{title}</h3>
      <p className="mt-2.5 max-w-[330px] text-[13px] leading-[1.6] text-[#6b736f]">{text}</p>
    </article>
  );
}

function ProblemSolution() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 68%", once: true },
        onComplete: () => {
          gsap.to(q(".ps-orb"), { x: 10, y: -14, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
          gsap.to(q(".ps-dot"), { scale: 1.7, transformOrigin: "50% 50%", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.3 });
        },
      });

      timeline
        .from(q(".ps-kicker"), { opacity: 0, y: 12, scale: 0.9, duration: 0.45, ease: "power2.out" })
        .from(q(".ps-heading"), { opacity: 0, y: 26, duration: 0.7, ease: "power3.out" }, "-=0.12")
        .from(q(".ps-description"), { opacity: 0, y: 16, duration: 0.55, ease: "power2.out" }, "-=0.3")
        .from(q(".ps-problem"), { opacity: 0, x: -24, y: 12, clearProps: "opacity", duration: 0.55, stagger: 0.16, ease: "power3.out" }, "-=0.05")
        .from(q(".ps-path"), { strokeDashoffset: 1, duration: 1.05, stagger: 0.12, ease: "power2.out" }, "-=0.45")
        .from(q(".ps-dot"), { opacity: 0, scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.16, ease: "back.out(2.5)" }, "-=0.8")
        .from(q(".ps-orb"), { opacity: 0, scale: 0.84, transformOrigin: "50% 50%", duration: 1, ease: "power3.out" }, "-=0.55")
        .from(q(".ps-solution-copy > *"), { opacity: 0, x: 20, filter: "blur(10px)", clearProps: "filter", duration: 0.55, stagger: 0.12, ease: "power3.out" }, "-=0.45");

      gsap.fromTo(
        q(".ps-word"),
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.2,
          scrollTrigger: { trigger: q(".ps-heading")[0], start: "top 85%", end: "top 40%", scrub: true },
        },
      );

      gsap.to(q(".ps-solution"), {
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-[#fafaf8] px-5 pb-24 pt-16 sm:px-7 sm:pb-32 sm:pt-24">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="ps-kicker flex items-center justify-center gap-3 text-[10px] font-medium text-[#646c68]">
          <span className="relative flex h-[5px] w-[5px]">
            <span className="stone-ping absolute inline-flex h-full w-full rounded-full bg-[#56877c]" />
            <span className="relative inline-flex h-[5px] w-[5px] rounded-full bg-[#1f2925]" />
          </span>
          <span className="rounded-full border border-[#e7e9e5] bg-white/80 px-3.5 py-1.5 shadow-[0_2px_8px_rgba(20,35,29,.035)]">Problem &amp; Solution</span>
          <span className="relative flex h-[5px] w-[5px]">
            <span className="stone-ping absolute inline-flex h-full w-full rounded-full bg-[#56877c]" />
            <span className="relative inline-flex h-[5px] w-[5px] rounded-full bg-[#1f2925]" />
          </span>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(210px,.7fr)] md:items-end md:gap-12">
          <h2 className="ps-heading max-w-[730px] text-[clamp(38px,5.5vw,68px)] font-normal leading-[1.02] tracking-[-0.065em] text-[#9a9d9a]">
            <Words text="Turning social chaos" wordClass="ps-word" />
            <span className="block font-medium text-[#171a18]">
              <Words text="into clear direction." wordClass="ps-word" />
            </span>
          </h2>
          <p className="ps-description max-w-[340px] pb-1 text-[14px] leading-[1.65] text-[#646c68]">
            See what gets in the way of consistent publishing — and how one clear workspace brings your social workflow together.
          </p>
        </div>

        <div className="ps-stage relative mt-12 grid gap-9 lg:mt-14 lg:block lg:min-h-[620px]">
          <svg aria-hidden="true" viewBox="0 0 1000 620" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block" fill="none">
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".78" strokeWidth="1.5" strokeDasharray="1" d="M 620 70 C 430 70 385 185 385 310 C 385 435 430 550 620 550" />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 92 H 620" />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 310 H 620" />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 528 H 620" />
            <circle className="ps-dot" cx="620" cy="92" r="4.3" fill="#4d8fe9" />
            <circle className="ps-dot" cx="620" cy="310" r="4.3" fill="#4d8fe9" />
            <circle className="ps-dot" cx="620" cy="528" r="4.3" fill="#4d8fe9" />
          </svg>

          <ProblemCard
            n="01"
            title="Ideas scattered across tools"
            text="Notes, drafts and media live in different places, making it harder to keep a clear and consistent content plan."
            className="lg:absolute lg:-left-5 lg:top-[1%] lg:w-[31%]"
          />
          <ProblemCard
            n="02"
            title="Publishing takes too much time"
            text="Switching between channels and rebuilding each post slows your team down and makes consistency difficult."
            className="lg:absolute lg:-left-5 lg:top-[36%] lg:w-[31%]"
          />
          <ProblemCard
            n="03"
            title="Performance without a clear picture"
            text="Results are spread across platforms, making it harder to spot patterns and decide what to improve next."
            className="lg:absolute lg:-left-5 lg:top-[71%] lg:w-[31%]"
          />

          <div className="ps-solution relative z-10 mt-2 min-h-[330px] overflow-hidden rounded-[26px] border border-[#e6edf9]/70 bg-[#eaf2ff]/65 px-7 py-9 sm:px-10 lg:absolute lg:left-[47%] lg:top-[7%] lg:mt-0 lg:h-[520px] lg:w-[51%] lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <div className="ps-orb pointer-events-none absolute inset-0 rounded-[26px] bg-[radial-gradient(ellipse_at_48%_50%,rgba(119,168,242,.85)_0%,rgba(155,190,249,.68)_42%,rgba(198,218,250,.34)_66%,rgba(250,250,248,0)_100%)] lg:inset-0 lg:rounded-full lg:bg-[radial-gradient(ellipse_at_47%_50%,rgba(117,166,240,.92)_0%,rgba(151,187,248,.72)_45%,rgba(195,216,250,.32)_69%,rgba(250,250,248,0)_100%)]" />
            <div className="ps-solution-copy relative z-10 flex min-h-[250px] max-w-[360px] flex-col justify-center lg:absolute lg:left-[45%] lg:top-[19%] lg:min-h-0 lg:w-[48%]">
              <p className="text-[11.5px] font-medium text-[#294a78]">The Stone solution</p>
              <h3 className="mt-4 max-w-[330px] text-[25px] font-medium leading-[1.02] tracking-[-0.05em] text-[#14243d] sm:text-[30px]">
                One workspace for your entire social workflow
              </h3>
              <p className="mt-4 max-w-[330px] text-[13px] leading-[1.6] text-[#304562]">
                Keep ideas, tailor posts for each channel, schedule content, manage comments and track performance — from one organized space.
              </p>
              <MagneticLink
                href="/signup"
                className="stone-btn group relative mt-5 inline-flex w-fit items-center gap-1 overflow-hidden rounded-full bg-[#17243a] px-5 py-2.5 text-[12px] font-medium text-white"
              >
                <span className="relative z-10">Bring it together</span>
                <ArrowUpRight className="relative z-10 h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
              </MagneticLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!bar.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(bar.current, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });
    });
    return () => ctx.revert();
  }, []);

  return <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[100] h-[2px] origin-left scale-x-0 bg-[#3f86bd]" />;
}

export default function Product() {
  return (
    <>
      <style>{STYLES}</style>
      <ScrollProgress />
      <Nav />
      <main className="min-h-screen bg-white font-display text-[#111]">
        <Hero />
        <ScrollDemo />
        <Steps />
        <Marquee />
        <ProblemSolution />
      </main>
    </>
  );
}
