import { Fragment, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import WarpGrid, { type WarpItem } from "../components/product/WarpGrid";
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

@keyframes stone-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(22px,-26px,0)}}
.stone-float{animation:stone-float 11s ease-in-out infinite;will-change:transform}
.stone-float-slow{animation:stone-float 16s ease-in-out infinite reverse;will-change:transform}

@media (prefers-reduced-motion:reduce){
  .stone-float,.stone-float-slow{animation:none}
}
`;

/* -------------------------------------------------------------------------- */
/*  Product feature grid — WarpGrid                                           */
/* -------------------------------------------------------------------------- */

const FEATURE_ITEMS: WarpItem[] = [
  {
    src: "/images/product/tags.svg",
    alt: "Stone tags workspace showing a shared colour-coded library of ideas and posts",
    title: "Tags",
    meta: "Organise ideas, drafts and campaigns with your own shared labels.",
  },
  {
    src: "/images/product/two-factor.svg",
    alt: "Stone security settings showing two-factor authentication methods",
    title: "Two-factor authentication",
    meta: "Protect sign-ins with an authenticator app or an email verification code.",
  },
  {
    src: "/images/product/community.svg",
    alt: "Stone Community inbox showing YouTube comments and reply actions",
    title: "Community",
    meta: "Keep up with YouTube comments, mark them as read and reply from Stone.",
  },
];

function FeatureGridSection() {
  return (
    <section className="bg-white px-5 pb-24 pt-16 sm:px-7 sm:pb-32 sm:pt-24">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(240px,.8fr)] md:items-end md:gap-12">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#68716d]">
              Product / Features
            </p>
            <h2 className="mt-5 max-w-[700px] text-[clamp(36px,5vw,62px)] font-medium leading-[1.02] tracking-[-0.06em] text-[#171a18]">
              Every detail has its place.
            </h2>
          </div>
          <p className="max-w-[360px] pb-1 text-[14px] leading-[1.65] text-[#5f6864]">
            Organise your content, protect your account and stay close to the conversations around your work.
          </p>
        </div>

        <WarpGrid
          items={FEATURE_ITEMS}
          warp={1}
          aspect={3 / 2}
          className="mt-12 sm:mt-16"
        />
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
        <FeatureGridSection />
      </main>
    </>
  );
}
