import { Fragment, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ComponentType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, BarChart3, Layers3, Lightbulb, Send } from "lucide-react";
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

/**
 * Hover = scale (+ léger tilt 3D qui suit la souris + spotlight via --mx / --my).
 * Tout passe par GSAP pour ne pas entrer en conflit avec les animations de reveal.
 */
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
/*  Styles (keyframes + états CSS)                                            */
/* -------------------------------------------------------------------------- */

const STYLES = `
.stone-btn::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.32) 50%,transparent 70%);transform:translateX(-130%)}
.stone-btn:hover::after{transform:translateX(130%);transition:transform .9s cubic-bezier(.22,1,.36,1)}

@keyframes stone-marquee{to{transform:translateX(-50%)}}
.stone-marquee-track{animation:stone-marquee 32s linear infinite}
.stone-marquee:hover .stone-marquee-track{animation-play-state:paused}

/* Blobs flous : translation seule (pas de scale) pour que le flou ne soit calculé qu'une fois. */
@keyframes stone-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(22px,-26px,0)}}
.stone-float{animation:stone-float 11s ease-in-out infinite;will-change:transform}
.stone-float-slow{animation:stone-float 16s ease-in-out infinite reverse;will-change:transform}

@keyframes stone-ping{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(2.6);opacity:0}}
.stone-ping{animation:stone-ping 2.2s cubic-bezier(0,0,.2,1) infinite}

/* Cartes produit : fond encre qui monte + textes qui passent en clair. */
.pf-ink{transform:translate3d(0,101%,0);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.product-feature :is(.pf-num,.pf-title,.pf-desc,.pf-chip,.pf-icon,.pf-arrow){transition:color .2s ease,background-color .2s ease,border-color .2s ease,transform .25s ease}
@media (hover:hover){
  .product-feature:hover .pf-ink{transform:translate3d(0,0,0)}
  .product-feature:hover .pf-num{color:rgba(255,255,255,.14)}
  .product-feature:hover .pf-title{color:#fff}
  .product-feature:hover .pf-desc{color:rgba(255,255,255,.7)}
  .product-feature:hover .pf-icon{background:rgba(255,255,255,.1);color:#cfe3da}
  .product-feature:hover .pf-chip{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.16);color:#dde8e3}
  .product-feature:hover .pf-arrow{background:#cfe3da;border-color:#cfe3da;color:#1d2b26;transform:rotate(45deg)}
  .ps-stage:has(.ps-problem:hover) :is(.ps-problem:not(:hover), .ps-solution){opacity:.6}
}
.ps-solution{transition:opacity .25s ease}
.ps-problem{transition:opacity .25s ease,background-color .25s,border-color .25s,box-shadow .25s}

@media (prefers-reduced-motion:reduce){
  .stone-marquee-track,.stone-float,.stone-float-slow,.stone-ping{animation:none}
  .pf-ink,.product-feature *{transition:none}
}
`;

/* -------------------------------------------------------------------------- */
/*  Hero                                                                      */
/* -------------------------------------------------------------------------- */

type FeatureCardProps = {
  index: number;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  points: string[];
};

/**
 * Carte produit — hover 100 % CSS : un fond encre monte depuis le bas (transform seul)
 * et les textes passent en clair. Aucun JS, aucune 3D, aucun recalcul de mise en page.
 */
function FeatureCard({ index, icon: Icon, title, description, points }: FeatureCardProps) {
  return (
    <article className="product-feature group relative isolate flex min-h-[280px] w-full flex-col overflow-hidden rounded-[18px] border border-[#eceee9] bg-white p-6 shadow-[0_14px_38px_-34px_rgba(30,48,41,.3)] sm:p-7 lg:h-[320px]">
      <span aria-hidden className="pf-ink absolute inset-0 -z-10 bg-[#1d2b26]" />

      <div className="flex items-start justify-between">
        <span className="pf-num text-[46px] font-medium leading-none tracking-[-0.07em] text-[#e8ebe7]">0{index + 1}.</span>
        <span aria-hidden className="pf-arrow inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3e9e5] text-[#263b34]">
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
        </span>
      </div>

      <div className="mt-auto">
        <span className="pf-icon mb-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34]">
          <Icon className="h-[15px] w-[15px]" strokeWidth={1.7} />
        </span>
        <h2 className="pf-title max-w-[380px] text-[20px] font-medium leading-[1.12] tracking-[-0.035em] text-[#151816] sm:text-[23px]">{title}</h2>
        <p className="pf-desc mt-2.5 max-w-[440px] text-[13.5px] leading-[1.6] text-[#6b736f]">{description}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {points.map((point) => (
            <li key={point} className="pf-chip rounded-full border border-[#e3e9e5] bg-[#f4f7f5] px-3 py-1 text-[11.5px] font-medium text-[#41544c]">
              {point}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // Intro orchestrée
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(q(".hero-eyebrow"), { opacity: 0, x: -16, duration: 0.6 })
        .from(q(".hero-word"), { yPercent: 115, rotate: 4, filter: "blur(10px)", clearProps: "filter", transformOrigin: "0% 100%", duration: 1, stagger: 0.08 }, "-=0.3")
        .from(q(".hero-desc"), { opacity: 0, y: 16, duration: 0.7 }, "-=0.6")
        .from(q(".hero-cta"), { opacity: 0, y: 16, scale: 0.9, duration: 0.7 }, "-=0.5");

      // Cartes : reveal en cascade au scroll (sans flou, trop coûteux à animer)
      gsap.from(q(".product-feature"), {
        opacity: 0,
        y: 32,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "opacity",
        scrollTrigger: { trigger: q(".product-features-grid")[0], start: "top 90%", once: true },
      });

      // Parallax des blobs
      gsap.to(q(".hero-blob"), {
        yPercent: (i) => (i % 2 ? -40 : 35),
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="hero-section relative isolate overflow-hidden bg-[#fafaf8] pb-16 pt-[112px] sm:pb-24 sm:pt-[142px]">
      <div
        aria-hidden
        className="hero-grid pointer-events-none absolute inset-0 opacity-[0.34]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(28,45,39,.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,45,39,.055) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          maskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
        }}
      />

      <div aria-hidden className="hero-blob pointer-events-none absolute -left-24 top-24 -z-10">
        <div className="stone-float h-[320px] w-[320px] rounded-full bg-[#a7c8bb]/30 blur-3xl" />
      </div>
      <div aria-hidden className="hero-blob pointer-events-none absolute -right-20 top-10 -z-10">
        <div className="stone-float-slow h-[360px] w-[360px] rounded-full bg-[#cfe3da]/50 blur-3xl" />
      </div>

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
              <span className="block text-[#56877c]">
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

        <div className="product-features-grid relative z-20 mt-12 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-5 lg:mt-[68px]">
          <FeatureCard
            index={0}
            icon={Lightbulb}
            title="Keep every idea moving"
            description="Collect notes, references and drafts before they become posts."
            points={["Notes", "References", "Drafts"]}
          />
          <FeatureCard
            index={1}
            icon={Layers3}
            title="One command center for every channel"
            description="Plan, publish, follow conversations and understand performance without jumping between tools."
            points={["Calendar", "Inbox", "Insights"]}
          />
          <FeatureCard
            index={2}
            icon={Send}
            title="Publish with precision"
            description="Shape each post for its channel and choose when it goes live."
            points={["Per channel", "Scheduling"]}
          />
          <FeatureCard
            index={3}
            icon={BarChart3}
            title="See what works"
            description="Turn clear performance data into your next smart move."
            points={["Trends", "Top posts"]}
          />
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
          // Vie continue une fois la scène en place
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

      // Titre : les mots s'allument au fil du scroll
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

      // Parallax de la solution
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

  return <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[100] h-[2px] origin-left scale-x-0 bg-[#56877c]" />;
}

export default function Product() {
  return (
    <>
      <style>{STYLES}</style>
      <ScrollProgress />
      <Nav />
      <main className="min-h-screen bg-[#fafaf8] font-display text-[#111]">
        <Hero />
        <Marquee />
        <ProblemSolution />
      </main>
    </>
  );
}
