import { Fragment, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ComponentType, type CSSProperties } from "react";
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
function useHoverMotion<T extends HTMLElement>({ scale = 1.08, tilt = 6 } = {}) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return;

    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });

    const onEnter = () => {
      gsap.set(el, { zIndex: 20 });
      gsap.to(el, { scale, duration: 0.55, ease: "power3.out", overwrite: "auto" });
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
        duration: 0.8,
        ease: "elastic.out(1, 0.6)",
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
    const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: "auto" });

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
.product-wave-line{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.3s cubic-bezier(.22,1,.36,1)}
.product-feature:hover .product-wave-line{stroke-dashoffset:0}

.stone-btn::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.32) 50%,transparent 70%);transform:translateX(-130%)}
.stone-btn:hover::after{transform:translateX(130%);transition:transform .9s cubic-bezier(.22,1,.36,1)}

@keyframes stone-marquee{to{transform:translateX(-50%)}}
.stone-marquee-track{animation:stone-marquee 32s linear infinite}
.stone-marquee:hover .stone-marquee-track{animation-play-state:paused}

@keyframes stone-float{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(22px,-26px,0) scale(1.08)}}
.stone-float{animation:stone-float 11s ease-in-out infinite}
.stone-float-slow{animation:stone-float 16s ease-in-out infinite reverse}

@keyframes stone-ping{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(2.6);opacity:0}}
.stone-ping{animation:stone-ping 2.2s cubic-bezier(0,0,.2,1) infinite}

@keyframes stone-drift{0%,100%{transform:translateX(-3%) scale(1.15)}50%{transform:translateX(3%) scale(1.15) rotate(.6deg)}}
.stone-drift{animation:stone-drift 9s ease-in-out infinite}

.product-feature{transition:filter .6s ease}
.stone-backdrop{opacity:0;pointer-events:none;background:rgba(250,250,248,.28);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:opacity .6s ease}
@media (hover:hover){
  .hero-section:has(.product-feature:hover) .hero-backdrop{opacity:1}
  .product-features-grid:has(.product-feature:hover) .product-feature:not(:hover){filter:blur(3px) saturate(.85)}
  .ps-stage:has(.ps-problem:hover) .ps-backdrop{opacity:1}
  .ps-stage:has(.ps-problem:hover) :is(.ps-problem:not(:hover), .ps-solution){filter:blur(3px) saturate(.85)}
}
.ps-solution{transition:filter .6s ease}
.ps-problem{transition:filter .6s ease,background-color .5s,border-color .5s,box-shadow .5s}

@media (prefers-reduced-motion:reduce){
  .stone-drift{animation:none}
  .stone-marquee-track,.stone-float,.stone-float-slow,.stone-ping{animation:none}
  .product-wave-line{stroke-dashoffset:0;transition:none}
}
`;

/* -------------------------------------------------------------------------- */
/*  Hero                                                                      */
/* -------------------------------------------------------------------------- */

const WAVE_LINES = [
  { d: "M-30 138C76 46 158 38 234 95C314 155 359 204 449 143C535 85 585 44 672 8", stroke: "url(#stone-product-wave)", o: 1, w: 2.1 },
  { d: "M-30 151C75 59 159 50 235 108C315 168 360 217 450 156C535 98 585 57 672 21", stroke: "#78a99d", o: 0.78, w: 1.5 },
  { d: "M-30 164C75 72 160 63 236 121C316 181 361 230 451 169C536 111 586 70 672 34", stroke: "#8eb8aa", o: 0.72, w: 1.35 },
  { d: "M-30 177C76 85 161 76 237 134C317 194 362 243 452 182C537 124 587 83 672 47", stroke: "#9fc4b7", o: 0.68, w: 1.2 },
  { d: "M-30 190C76 98 162 89 238 147C318 207 363 256 453 195C538 137 588 96 672 60", stroke: "#b1cec2", o: 0.78, w: 1.1 },
  { d: "M-30 203C77 111 163 102 239 160C319 220 364 269 454 208C539 150 589 109 672 73", stroke: "#d4e5dc", o: 1, w: 1.2 },
  { d: "M-30 216C77 124 164 115 240 173C320 233 365 282 455 221C540 163 590 122 672 86", stroke: "#ffffff", o: 0.9, w: 1.15 },
  { d: "M-30 125C77 33 157 25 233 82C313 142 358 191 448 130C534 72 584 31 672 -5", stroke: "#6f9e91", o: 0.42, w: 1 },
  { d: "M-30 229C78 137 165 128 241 186C321 246 366 295 456 234C541 176 591 135 672 99", stroke: "#ffffff", o: 0.7, w: 1 },
];

function ProductWave() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(135deg,#edf5f2_0%,#dcebe6_48%,#f3f6f2_100%)]">
      <div aria-hidden className="stone-float absolute -left-8 top-4 h-32 w-32 rounded-full bg-[#a7c8bb]/40 blur-3xl" />
      <div aria-hidden className="stone-float-slow absolute -right-4 -top-8 h-36 w-36 rounded-full bg-white/80 blur-3xl" />
      <div className="stone-drift absolute inset-0">
      <svg viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="stone-product-wave" x1="70" y1="40" x2="540" y2="220" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f8fbf8" />
            <stop offset=".48" stopColor="#83b5a6" />
            <stop offset="1" stopColor="#315f58" />
          </linearGradient>
          <linearGradient id="stone-product-wave-fill" x1="150" y1="30" x2="440" y2="240" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" stopOpacity=".88" />
            <stop offset=".55" stopColor="#9cc9bb" stopOpacity=".5" />
            <stop offset="1" stopColor="#477d72" stopOpacity=".08" />
          </linearGradient>
        </defs>
        <path d="M-24 154C70 73 154 39 230 93C316 153 353 217 454 147C531 94 575 57 672 18V278H-24V154Z" fill="url(#stone-product-wave-fill)" />
        {WAVE_LINES.map((line, i) => (
          <path
            key={i}
            className="product-wave-line"
            pathLength="1"
            d={line.d}
            stroke={line.stroke}
            strokeOpacity={line.o}
            strokeWidth={line.w}
            style={{ transitionDelay: `${i * 70}ms` }}
          />
        ))}
      </svg>
      </div>
    </div>
  );
}

type FeatureCardProps = {
  index: number;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  points: string[];
};

/** Élément qui apparaît en fondu + flou + montée, décalé dans le temps au survol. */
const revealItem =
  "translate-y-3 opacity-0 transition-[opacity,transform] duration-700 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:[transition-delay:var(--d)]";

function FeatureCard({ index, icon: Icon, title, description, points }: FeatureCardProps) {
  const ref = useHoverMotion<HTMLElement>({ scale: 1.08, tilt: 7 });
  const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

  return (
    <article
      ref={ref}
      className="product-feature group relative flex min-h-[340px] flex-col overflow-hidden rounded-[16px] border border-[#eceee9] bg-white/95 shadow-[0_14px_38px_-34px_rgba(30,48,41,.3)] transition-[box-shadow,filter] duration-500 hover:shadow-[0_40px_80px_-30px_rgba(30,48,41,.5)] lg:min-h-[380px]"
    >
      {/* Spotlight qui suit la souris */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(280px circle at var(--mx,50%) var(--my,50%), rgba(131,181,166,.22), transparent 70%)" }}
      />

      {/* Image : révélée au survol, parallax inverse au mouvement de la souris */}
      <div className="absolute inset-x-0 top-0 h-[40%] scale-110 opacity-0 transition-[opacity,transform] duration-700 ease-out [mask-image:linear-gradient(to_bottom,#000_72%,transparent)] group-hover:scale-100 group-hover:opacity-100">
        <div
          className="h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: "translate3d(calc((var(--px,.5) - .5) * -26px), calc((var(--py,.5) - .5) * -18px), 0) scale(1.12)" }}
        >
          <ProductWave />
        </div>
      </div>

      {/* Contenu */}
      <div className="relative z-[2] flex flex-1 flex-col p-5">
        <span className="text-[43px] font-medium leading-none tracking-[-0.07em] text-[#e8ebe7] transition-[opacity,transform] duration-500 group-hover:-translate-y-2 group-hover:opacity-0">
          0{index + 1}.
        </span>

        <div className="mt-auto">
          <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34] transition-[transform,background-color,color] duration-500 group-hover:-rotate-[10deg] group-hover:bg-[#263b34] group-hover:text-white">
            <Icon className="h-[14px] w-[14px]" strokeWidth={1.7} />
          </span>
          <h2 className="max-w-[210px] text-[16px] font-medium leading-[1.12] tracking-[-0.035em] text-[#151816] transition-[font-size,max-width] duration-500 group-hover:max-w-[280px] group-hover:text-[21px]">
            {title}
          </h2>

          {/* Partie basse : se déplie, puis les éléments arrivent un par un */}
          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-out group-hover:grid-rows-[1fr]">
            <div className="min-h-0 overflow-hidden">
              <p className={`mt-3 max-w-[280px] text-[11px] leading-[1.6] text-[#7b827e] ${revealItem}`} style={delay(120)}>
                {description}
              </p>
              <span
                aria-hidden
                className="mt-4 block h-px w-full origin-left scale-x-0 bg-[#dfe6e1] transition-transform duration-700 ease-out group-hover:scale-x-100 group-hover:[transition-delay:260ms]"
              />
              <ul className="mt-3 flex flex-wrap gap-1.5 pb-0.5">
                {points.map((point, i) => (
                  <li
                    key={point}
                    className={`rounded-full border border-[#e3e9e5] bg-[#f4f7f5] px-2.5 py-1 text-[9.5px] font-medium text-[#41544c] ${revealItem}`}
                    style={delay(340 + i * 110)}
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    let cleanup = () => {};
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // Intro orchestrée
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(q(".hero-eyebrow"), { opacity: 0, x: -16, duration: 0.6 })
        .from(q(".hero-word"), { yPercent: 115, rotate: 4, filter: "blur(10px)", clearProps: "filter", transformOrigin: "0% 100%", duration: 1, stagger: 0.08 }, "-=0.3")
        .from(q(".hero-desc"), { opacity: 0, y: 16, duration: 0.7 }, "-=0.6")
        .from(q(".hero-cta"), { opacity: 0, y: 16, scale: 0.9, duration: 0.7 }, "-=0.5");

      // Cartes : reveal en cascade au scroll
      gsap.from(q(".product-feature"), {
        opacity: 0,
        y: 60,
        scale: 0.94,
        filter: "blur(14px)",
        clearProps: "filter",
        duration: 0.95,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".product-features-grid")[0], start: "top 90%", once: true },
      });

      // Parallax des blobs
      gsap.to(q(".hero-blob"), {
        yPercent: (i) => (i % 2 ? -40 : 35),
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });

      // Les cartes se penchent légèrement selon la vitesse du scroll
      const grid = q(".product-features-grid")[0];
      const skew = gsap.quickTo(grid, "skewY", { duration: 0.6, ease: "power3.out" });
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => skew(gsap.utils.clamp(-2.5, 2.5, self.getVelocity() / -400)),
      });
      const resetSkew = () => skew(0);
      ScrollTrigger.addEventListener("scrollEnd", resetSkew);
      cleanup = () => ScrollTrigger.removeEventListener("scrollEnd", resetSkew);

      // La grille glisse doucement pendant le scroll
      gsap.to(q(".hero-grid"), {
        backgroundPositionY: "140px",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);

    return () => {
      cleanup();
      ctx.revert();
    };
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

      {/* Flou de l'arrière-plan : au-dessus du texte et de la grille, sous les cartes */}
      <div aria-hidden className="stone-backdrop hero-backdrop absolute inset-0 z-[15]" />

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
            <p className="hero-desc max-w-[300px] text-[12px] leading-[1.7] text-[#68716d]">
              From the first idea to the final insight, Stone brings your channels, content and conversations into one clear workspace.
            </p>
            <div className="hero-cta mt-5">
              <PrimaryButton href="/signup">Explore Stone</PrimaryButton>
            </div>
          </div>
        </div>

        <div className="product-features-grid relative z-20 mt-12 grid items-stretch gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-[68px] lg:grid-cols-[.84fr_1.48fr_.84fr_.84fr]">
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
  const ref = useHoverMotion<HTMLElement>({ scale: 1.05, tilt: 4 });
  return (
    <article
      ref={ref}
      className={`ps-problem group relative z-10 max-w-[390px] rounded-[22px] border border-transparent p-5 hover:border-[#e8edf5] hover:bg-white hover:shadow-[0_28px_64px_-34px_rgba(30,48,41,.4)] ${className}`}
    >
      <span className="mb-3 inline-flex rounded-full border border-[#e8edf5] bg-[#f2f6fd] px-3 py-1 text-[9px] font-medium text-[#4c6789] transition-colors duration-500 group-hover:border-[#4d8fe9] group-hover:bg-[#4d8fe9] group-hover:text-white">
        Problem {n}
      </span>
      <h3 className="max-w-[310px] text-[19px] font-medium leading-[1.08] tracking-[-0.04em] text-[#171a18] sm:text-[22px]">{title}</h3>
      <p className="mt-2 max-w-[300px] text-[11px] leading-[1.6] text-[#727a75]">{text}</p>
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
        .from(q(".ps-problem"), { opacity: 0, x: -24, y: 12, filter: "blur(8px)", clearProps: "filter", duration: 0.65, stagger: 0.24, ease: "power3.out" }, "-=0.05")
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
          <p className="ps-description max-w-[300px] pb-1 text-[12px] leading-[1.7] text-[#737b76]">
            See what gets in the way of consistent publishing — and how one clear workspace brings your social workflow together.
          </p>
        </div>

        <div className="ps-stage relative mt-12 grid gap-9 lg:mt-14 lg:block lg:min-h-[620px]">
          <div aria-hidden className="stone-backdrop ps-backdrop absolute -inset-6 z-[5] rounded-[32px]" />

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
              <p className="text-[10px] font-medium text-[#294a78]">The Stone solution</p>
              <h3 className="mt-4 max-w-[330px] text-[25px] font-medium leading-[1.02] tracking-[-0.05em] text-[#14243d] sm:text-[30px]">
                One workspace for your entire social workflow
              </h3>
              <p className="mt-4 max-w-[320px] text-[11px] leading-[1.65] text-[#304562]">
                Keep ideas, tailor posts for each channel, schedule content, manage comments and track performance — from one organized space.
              </p>
              <MagneticLink
                href="/signup"
                className="stone-btn group relative mt-5 inline-flex w-fit items-center gap-1 overflow-hidden rounded-full bg-[#17243a] px-4 py-2 text-[10px] font-medium text-white"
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
