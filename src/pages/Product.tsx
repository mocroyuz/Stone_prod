import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BarChart3, Layers3, Lightbulb, Send } from "lucide-react";
import { Nav } from "./Landing";

const INK = "#111111";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function PrimaryButton({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="inline-flex h-10 items-center rounded-full px-7 text-[12.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
      style={{ background: INK }}
    >
      {children}
    </a>
  );
}

function ProductWave() {
  return (
    <div className="relative h-[190px] overflow-hidden rounded-t-[15px] bg-[linear-gradient(135deg,#edf5f2_0%,#dcebe6_48%,#f3f6f2_100%)]">
      <div aria-hidden className="absolute -left-8 top-8 h-40 w-40 rounded-full bg-[#a7c8bb]/35 blur-3xl" />
      <div aria-hidden className="absolute -right-4 -top-8 h-44 w-44 rounded-full bg-white/80 blur-3xl" />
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
        <path className="product-wave-line" pathLength="1" stroke="url(#stone-product-wave)" strokeWidth="2.1" d="M-30 138C76 46 158 38 234 95C314 155 359 204 449 143C535 85 585 44 672 8" />
        <path className="product-wave-line" pathLength="1" stroke="#78a99d" strokeOpacity=".78" strokeWidth="1.5" d="M-30 151C75 59 159 50 235 108C315 168 360 217 450 156C535 98 585 57 672 21" />
        <path className="product-wave-line" pathLength="1" stroke="#8eb8aa" strokeOpacity=".72" strokeWidth="1.35" d="M-30 164C75 72 160 63 236 121C316 181 361 230 451 169C536 111 586 70 672 34" />
        <path className="product-wave-line" pathLength="1" stroke="#9fc4b7" strokeOpacity=".68" strokeWidth="1.2" d="M-30 177C76 85 161 76 237 134C317 194 362 243 452 182C537 124 587 83 672 47" />
        <path className="product-wave-line" pathLength="1" stroke="#b1cec2" strokeOpacity=".78" strokeWidth="1.1" d="M-30 190C76 98 162 89 238 147C318 207 363 256 453 195C538 137 588 96 672 60" />
        <path className="product-wave-line" pathLength="1" stroke="#d4e5dc" strokeWidth="1.2" d="M-30 203C77 111 163 102 239 160C319 220 364 269 454 208C539 150 589 109 672 73" />
        <path className="product-wave-line" pathLength="1" stroke="#ffffff" strokeOpacity=".9" strokeWidth="1.15" d="M-30 216C77 124 164 115 240 173C320 233 365 282 455 221C540 163 590 122 672 86" />
        <path className="product-wave-line" pathLength="1" stroke="#6f9e91" strokeOpacity=".42" strokeWidth="1" d="M-30 125C77 33 157 25 233 82C313 142 358 191 448 130C534 72 584 31 672 -5" />
        <path className="product-wave-line" pathLength="1" stroke="#ffffff" strokeOpacity=".7" strokeWidth="1" d="M-30 229C78 137 165 128 241 186C321 246 366 295 456 234C541 176 591 135 672 99" />
      </svg>
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".product-hero-copy > *"), {
        opacity: 0,
        y: 18,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
      });
      gsap.from(q(".product-feature"), {
        opacity: 0,
        y: 28,
        duration: 0.85,
        stagger: 0.1,
        delay: 0.25,
        ease: "power3.out",
      });
      gsap.from(q(".product-wave-line"), {
        strokeDashoffset: 1,
        duration: 1.15,
        stagger: 0.045,
        delay: 0.55,
        ease: "power2.out",
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden bg-[#fafaf8] pb-16 pt-[112px] sm:pb-24 sm:pt-[142px]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.34]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(28,45,39,.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,45,39,.055) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          maskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 48%, transparent 100%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1200px] px-5 sm:px-7">
        <div className="product-hero-copy grid gap-7 md:grid-cols-[minmax(0,1.35fr)_minmax(230px,.65fr)] md:items-end md:gap-12">
          <div>
            <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.19em] text-[#68716d]">
              <img src="/images/icon.png" alt="" className="h-[17px] w-[17px] object-contain" />
              <span>Stone</span>
              <span className="text-[#b8c0bb]">/</span>
              <span>Product</span>
            </div>
            <h1 className="mt-5 max-w-[760px] text-[clamp(42px,6.1vw,76px)] font-medium leading-[.99] tracking-[-0.065em] text-[#171a18]">
              We’ve orchestrated
              <span className="block text-[#56877c]">your social workflow.</span>
            </h1>
          </div>
          <div className="md:pb-1">
            <p className="max-w-[300px] text-[12px] leading-[1.7] text-[#68716d]">
              From the first idea to the final insight, Stone brings your channels, content and conversations into one clear workspace.
            </p>
            <div className="mt-5">
              <PrimaryButton href="/signup">Explore Stone</PrimaryButton>
            </div>
          </div>
        </div>

        <div className="mt-12 grid items-stretch gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-[68px] lg:grid-cols-[.84fr_1.48fr_.84fr_.84fr] lg:items-end">
          <article className="product-feature group flex min-h-[238px] flex-col rounded-[15px] border border-[#eceee9] bg-white/90 p-5 shadow-[0_14px_38px_-34px_rgba(30,48,41,.3)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_44px_-30px_rgba(30,48,41,.22)] lg:mb-10 lg:min-h-[258px]">
            <span className="text-[43px] font-medium leading-none tracking-[-0.07em] text-[#e8ebe7]">01.</span>
            <div className="mt-auto">
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34]">
                <Lightbulb className="h-[14px] w-[14px]" strokeWidth={1.7} />
              </span>
              <h2 className="max-w-[150px] text-[15px] font-medium leading-[1.15] tracking-[-0.035em] text-[#151816]">Keep every idea moving</h2>
              <p className="mt-2 text-[10px] leading-[1.55] text-[#8a918c]">Collect notes, references and drafts before they become posts.</p>
            </div>
          </article>

          <article className="product-feature flex min-h-[350px] flex-col overflow-hidden rounded-[16px] border border-[#e9ede8] bg-white shadow-[0_18px_48px_-34px_rgba(30,48,41,.28)] sm:col-span-2 lg:col-span-1 lg:min-h-[382px]">
            <ProductWave />
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34]">
                <Layers3 className="h-[14px] w-[14px]" strokeWidth={1.7} />
              </span>
              <h2 className="max-w-[280px] text-[21px] font-medium leading-[1.08] tracking-[-0.045em] text-[#151816] sm:text-[23px]">One command center for every channel</h2>
              <p className="mt-2 max-w-[330px] text-[11px] leading-[1.6] text-[#858d87]">
                Plan, publish, follow conversations and understand performance without jumping between tools.
              </p>
            </div>
          </article>

          <article className="product-feature group flex min-h-[238px] flex-col rounded-[15px] border border-[#eceee9] bg-white/90 p-5 shadow-[0_14px_38px_-34px_rgba(30,48,41,.3)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_44px_-30px_rgba(30,48,41,.22)] lg:mb-10 lg:min-h-[258px]">
            <span className="text-[43px] font-medium leading-none tracking-[-0.07em] text-[#e8ebe7]">03.</span>
            <div className="mt-auto">
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34]">
                <Send className="h-[14px] w-[14px]" strokeWidth={1.7} />
              </span>
              <h2 className="max-w-[150px] text-[15px] font-medium leading-[1.15] tracking-[-0.035em] text-[#151816]">Publish with precision</h2>
              <p className="mt-2 text-[10px] leading-[1.55] text-[#8a918c]">Shape each post for its channel and choose when it goes live.</p>
            </div>
          </article>

          <article className="product-feature group flex min-h-[238px] flex-col rounded-[15px] border border-[#eceee9] bg-white/90 p-5 shadow-[0_14px_38px_-34px_rgba(30,48,41,.3)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_44px_-30px_rgba(30,48,41,.22)] lg:mb-10 lg:min-h-[258px]">
            <span className="text-[43px] font-medium leading-none tracking-[-0.07em] text-[#e8ebe7]">04.</span>
            <div className="mt-auto">
              <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f5f2] text-[#263b34]">
                <BarChart3 className="h-[14px] w-[14px]" strokeWidth={1.7} />
              </span>
              <h2 className="max-w-[150px] text-[15px] font-medium leading-[1.15] tracking-[-0.035em] text-[#151816]">See what works</h2>
              <p className="mt-2 text-[10px] leading-[1.55] text-[#8a918c]">Turn clear performance data into your next smart move.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
function Step({ index, step, flip }: { index: number; step: (typeof STEPS)[number]; flip: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root, start: "top 55%", toggleClass: { targets: dot.current, className: "is-on" } });
      gsap.from(q(".step-text > *"), {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 72%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative py-14 sm:py-20">
      <span
        ref={dot}
        aria-hidden
        className="absolute -left-[50px] top-[84px] hidden h-[11px] w-[11px] rounded-full border-[1.5px] border-[#111] bg-white transition-colors duration-500 lg:block [&.is-on]:bg-[#111]"
      />
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className={`step-text ${flip ? "md:order-2" : ""}`}>
          <p
            className="text-[64px] font-medium leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_#111]"
            aria-hidden
          >
            0{index + 1}
          </p>
          <h2 className="mt-5 text-[30px] font-medium leading-[1.08] tracking-[-0.035em] sm:text-[40px]">{step.title}</h2>
          <p className="mt-4 max-w-[440px] text-[14px] leading-[1.6] text-[#3d4150]">{step.body}</p>
          <ul className="mt-6 flex max-w-[440px] flex-col gap-2.5">
            {step.points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13px] leading-[1.45]">
                <Check className="mt-[2px] h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className={`min-w-0 ${flip ? "md:order-1" : ""}`}>{step.scene}</div>
      </div>
    </section>
  );
}

function Workflow() {
  const wrap = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el || !fill.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "50% 0%",
          scrollTrigger: { trigger: el, start: "top 55%", end: "bottom 60%", scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrap} className="relative mx-auto w-full max-w-[1040px] px-5 sm:px-6 lg:pl-16">
      <span aria-hidden className="absolute bottom-0 left-[20px] top-0 hidden w-px bg-[#e0e0dd] lg:block">
        <span ref={fill} className="block h-full w-px bg-[#111]" />
      </span>
      {STEPS.map((step, i) => (
        <Step key={step.title} index={i} step={step} flip={i % 2 === 1} />
      ))}
    </div>
  );
}

function Connections() {
  const ref = useReveal<HTMLElement>();
  const media = [
    { name: "Canva", Icon: CanvaIcon },
    { name: "Dropbox", Icon: DropboxIcon },
    { name: "Google Drive", Icon: GoogleDriveIcon },
    { name: "Google Photos", Icon: GooglePhotosIcon },
  ];
  const building = [
    { name: "Claude", Icon: ClaudeIcon },
    { name: "ChatGPT", Icon: ChatGPTIcon },
    { name: "Notion", Icon: NotionIcon },
    { name: "Zapier", Icon: ZapierIcon },
    { name: "n8n", Icon: N8nIcon },
  ];
  const nameOf = (key: ChannelKey) => CHANNELS.find((c) => c.key === key)?.name;

  return (
    <section ref={ref} className="border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <h2 className="reveal max-w-[560px] text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
          Works with the channels and tools you already use.
        </h2>

        <div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="reveal">
            <p className="text-[13px] font-semibold">Channels</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {LIVE.map((key) => (
                <li key={key} className="flex items-center gap-2.5 text-[13px]">
                  <Glyph name={key} />
                  {nameOf(key)}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[12px] font-medium text-[#6b6f7b]">Coming next</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[#6b6f7b]">
              {SOON.map((key) => (
                <li key={key} className="flex items-center gap-2.5 text-[13px]">
                  <Glyph name={key} />
                  {nameOf(key)}
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal">
            <p className="text-[13px] font-semibold">Import media from</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {media.map(({ name, Icon }) => (
                <li key={name} className="flex items-center gap-2.5 text-[13px]">
                  <Icon className="h-[18px] w-[18px]" />
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[12px] font-medium text-[#6b6f7b]">In progress</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[#6b6f7b]">
              {building.map(({ name, Icon }) => (
                <li key={name} className="flex items-center gap-2.5 text-[13px]">
                  <Icon className="h-[18px] w-[18px]" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Plans() {
  const ref = useReveal<HTMLElement>();
  const plans = [
    { name: "Starter", price: "€19", detail: "3 channels, 10 posts per channel, basic insights" },
    { name: "Pro", price: "€49", detail: "All channels, unlimited posts, advanced insights" },
    { name: "Enterprise", price: "€99", detail: "Custom channel limits, priority support" },
  ];
  return (
    <section ref={ref} className="border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-[460px] text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
            Start with three channels.
          </h2>
          <PrimaryButton href="/signup">Get started</PrimaryButton>
        </div>
        <ul className="mt-10 divide-y divide-[#e0e0dd] border-y border-[#e0e0dd]">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className="reveal grid grid-cols-[110px_1fr] items-baseline gap-x-4 gap-y-1 py-5 sm:grid-cols-[160px_110px_1fr]"
            >
              <span className="text-[15px] font-semibold">{plan.name}</span>
              <span className="text-[15px]">
                {plan.price}
                <span className="text-[12px] text-[#6b6f7b]"> /month</span>
              </span>
              <span className="col-span-2 text-[13px] text-[#3d4150] sm:col-span-1">{plan.detail}</span>
            </li>
          ))}
        </ul>
        <p className="reveal mt-4 text-[12px] text-[#6b6f7b]">
          Yearly billing saves 20%.{" "}
          <a href="/pricing" className="underline underline-offset-4">
            Full plan comparison
          </a>
        </p>
      </div>
    </section>
  );
}



function ProblemSolution() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const problems = q(".ps-problem");

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 68%",
          once: true,
        },
      });

      timeline
        .from(q(".ps-kicker"), {
          opacity: 0,
          y: 12,
          duration: 0.45,
          ease: "power2.out",
        })
        .from(
          q(".ps-heading"),
          {
            opacity: 0,
            y: 26,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.12",
        )
        .from(
          q(".ps-description"),
          {
            opacity: 0,
            y: 16,
            duration: 0.55,
            ease: "power2.out",
          },
          "-=0.3",
        )
        .from(
          problems,
          {
            opacity: 0,
            x: -24,
            y: 12,
            duration: 0.65,
            stagger: 0.24,
            ease: "power3.out",
          },
          "-=0.05",
        )
        .from(
          q(".ps-path"),
          {
            strokeDashoffset: 1,
            duration: 1.05,
            stagger: 0.12,
            ease: "power2.out",
          },
          "-=0.45",
        )
        .from(
          q(".ps-dot"),
          {
            opacity: 0,
            scale: 0,
            transformOrigin: "50% 50%",
            duration: 0.35,
            stagger: 0.16,
            ease: "back.out(2.5)",
          },
          "-=0.8",
        )
        .from(
          q(".ps-orb"),
          {
            opacity: 0,
            scale: 0.84,
            transformOrigin: "50% 50%",
            duration: 1,
            ease: "power3.out",
          },
          "-=0.55",
        )
        .from(
          q(".ps-solution-copy > *"),
          {
            opacity: 0,
            x: 20,
            duration: 0.55,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.45",
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden bg-[#fafaf8] px-5 pb-24 pt-16 sm:px-7 sm:pb-32 sm:pt-24"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="ps-kicker flex items-center justify-center gap-3 text-[10px] font-medium text-[#646c68]">
          <span className="h-[3px] w-[3px] rounded-full bg-[#1f2925]" />
          <span className="rounded-full border border-[#e7e9e5] bg-white/80 px-3.5 py-1.5 shadow-[0_2px_8px_rgba(20,35,29,.035)]">
            Problem &amp; Solution
          </span>
          <span className="h-[3px] w-[3px] rounded-full bg-[#1f2925]" />
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(210px,.7fr)] md:items-end md:gap-12">
          <h2 className="ps-heading max-w-[730px] text-[clamp(38px,5.5vw,68px)] font-normal leading-[1.02] tracking-[-0.065em] text-[#9a9d9a]">
            Turning social chaos
            <span className="block font-medium text-[#171a18]">into clear direction.</span>
          </h2>
          <p className="ps-description max-w-[300px] pb-1 text-[12px] leading-[1.7] text-[#737b76]">
            See what gets in the way of consistent publishing — and how one clear workspace brings your social workflow together.
          </p>
        </div>

        <div className="relative mt-12 grid gap-9 lg:mt-14 lg:block lg:min-h-[620px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 620"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
            fill="none"
          >
            <path
              className="ps-path"
              pathLength="1"
              stroke="#8cb3ec"
              strokeOpacity=".78"
              strokeWidth="1.5"
              strokeDasharray="1"
              d="M 620 70 C 430 70 385 185 385 310 C 385 435 430 550 620 550"
            />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 92 H 620" />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 310 H 620" />
            <path className="ps-path" pathLength="1" stroke="#8cb3ec" strokeOpacity=".72" strokeWidth="1.5" strokeDasharray="1" d="M 340 528 H 620" />
            <circle className="ps-dot" cx="620" cy="92" r="4.3" fill="#4d8fe9" />
            <circle className="ps-dot" cx="620" cy="310" r="4.3" fill="#4d8fe9" />
            <circle className="ps-dot" cx="620" cy="528" r="4.3" fill="#4d8fe9" />
          </svg>

          <article className="ps-problem relative z-10 max-w-[390px] lg:absolute lg:left-0 lg:top-[3%] lg:w-[35%]">
            <span className="mb-3 inline-flex rounded-full border border-[#e8edf5] bg-[#f2f6fd] px-3 py-1 text-[9px] font-medium text-[#4c6789]">
              Problem 01
            </span>
            <h3 className="max-w-[310px] text-[19px] font-medium leading-[1.08] tracking-[-0.04em] text-[#171a18] sm:text-[22px]">
              Ideas scattered across tools
            </h3>
            <p className="mt-2 max-w-[300px] text-[11px] leading-[1.6] text-[#727a75]">
              Notes, drafts and media live in different places, making it harder to keep a clear and consistent content plan.
            </p>
          </article>

          <article className="ps-problem relative z-10 max-w-[390px] lg:absolute lg:left-0 lg:top-[38%] lg:w-[35%]">
            <span className="mb-3 inline-flex rounded-full border border-[#e8edf5] bg-[#f2f6fd] px-3 py-1 text-[9px] font-medium text-[#4c6789]">
              Problem 02
            </span>
            <h3 className="max-w-[310px] text-[19px] font-medium leading-[1.08] tracking-[-0.04em] text-[#171a18] sm:text-[22px]">
              Publishing takes too much time
            </h3>
            <p className="mt-2 max-w-[300px] text-[11px] leading-[1.6] text-[#727a75]">
              Switching between channels and rebuilding each post slows your team down and makes consistency difficult.
            </p>
          </article>

          <article className="ps-problem relative z-10 max-w-[390px] lg:absolute lg:left-0 lg:top-[73%] lg:w-[35%]">
            <span className="mb-3 inline-flex rounded-full border border-[#e8edf5] bg-[#f2f6fd] px-3 py-1 text-[9px] font-medium text-[#4c6789]">
              Problem 03
            </span>
            <h3 className="max-w-[310px] text-[19px] font-medium leading-[1.08] tracking-[-0.04em] text-[#171a18] sm:text-[22px]">
              Performance without a clear picture
            </h3>
            <p className="mt-2 max-w-[300px] text-[11px] leading-[1.6] text-[#727a75]">
              Results are spread across platforms, making it harder to spot patterns and decide what to improve next.
            </p>
          </article>

          <div className="ps-solution relative z-10 mt-2 min-h-[330px] overflow-hidden rounded-[26px] border border-[#e6edf9]/70 bg-[#eaf2ff]/65 px-7 py-9 sm:px-10 lg:absolute lg:left-[47%] lg:top-[7%] lg:mt-0 lg:h-[520px] lg:w-[51%] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <div className="ps-orb pointer-events-none absolute inset-0 rounded-[26px] bg-[radial-gradient(ellipse_at_48%_50%,rgba(119,168,242,.85)_0%,rgba(155,190,249,.68)_42%,rgba(198,218,250,.34)_66%,rgba(250,250,248,0)_100%)] lg:inset-0 lg:rounded-full lg:bg-[radial-gradient(ellipse_at_47%_50%,rgba(117,166,240,.92)_0%,rgba(151,187,248,.72)_45%,rgba(195,216,250,.32)_69%,rgba(250,250,248,0)_100%)]" />
            <div className="ps-solution-copy relative z-10 flex min-h-[250px] max-w-[360px] flex-col justify-center lg:absolute lg:left-[45%] lg:top-[19%] lg:min-h-0 lg:w-[48%]">
              <p className="text-[10px] font-medium text-[#294a78]">The Stone solution</p>
              <h3 className="mt-4 max-w-[330px] text-[25px] font-medium leading-[1.02] tracking-[-0.05em] text-[#14243d] sm:text-[30px]">
                One workspace for your entire social workflow
              </h3>
              <p className="mt-4 max-w-[320px] text-[11px] leading-[1.65] text-[#304562]">
                Keep ideas, tailor posts for each channel, schedule content, manage comments and track performance — from one organized space.
              </p>
              <a href="/signup" className="mt-5 inline-flex w-fit items-center rounded-full bg-[#17243a] px-4 py-2 text-[10px] font-medium text-white transition-transform hover:-translate-y-0.5">
                Bring it together
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


export default function Product() {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-[#fafaf8] font-display text-[#111]">
        <Hero />
        <ProblemSolution />
      </main>
    </>
  );
}
