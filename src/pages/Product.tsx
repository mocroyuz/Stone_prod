import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
import { CHANNELS, type ChannelKey } from "../data/channelConfig";
import {
  CanvaIcon,
  ChatGPTIcon,
  ClaudeIcon,
  DropboxIcon,
  GoogleDriveIcon,
  GooglePhotosIcon,
  N8nIcon,
  NotionIcon,
  ZapierIcon,
} from "../components/IntegrationIcons";
import {
  CalendarScene,
  ComposeScene,
  Glyph,
  HeroHub,
  IdeasScene,
  InboxScene,
  InsightsScene,
  prefersReducedMotion,
} from "../components/product/scenes";
import { Footer, Nav } from "./Landing";

gsap.registerPlugin(ScrollTrigger);

const INK = "#111111";
const LIVE: ChannelKey[] = ["instagram", "facebook", "threads", "youtube", "tiktok", "pinterest"];
const SOON: ChannelKey[] = ["linkedin", "x", "bluesky", "mastodon", "google_business", "reddit"];

const STEPS: {
  title: string;
  body: string;
  points: string[];
  scene: ReactNode;
}[] = [
  {
    title: "Keep every idea until it becomes a post.",
    body: "Drop in a note, a reference image or a half-written hook, then move it across a board as it gets closer to ready.",
    points: ["Board or gallery view", "Groups and tags you define yourself", "Templates for the formats you reuse"],
    scene: <IdeasScene />,
  },
  {
    title: "Write once, adjust per channel.",
    body: "Pick the channels, write the post, add media. Each channel follows your text until you edit it, and the preview shows how it will look.",
    points: [
      "Channel options such as the YouTube Shorts title or TikTok comment, duet and stitch settings",
      "Media from your computer, Dropbox, Google Drive or Google Photos",
      "Publish now or pick a time",
    ],
    scene: <ComposeScene />,
  },
  {
    title: "See the whole week, move anything.",
    body: "Every scheduled and published post sits on one calendar, whatever the channel. Drag a post to another slot when the plan changes.",
    points: ["3-day, week and month views", "Show or hide posts by tag", "Switch time zone when your audience is elsewhere"],
    scene: <CalendarScene />,
  },
  {
    title: "Answer comments without opening each channel.",
    body: "Comments are grouped by post. Unread ones stay marked until you deal with them, and you can reply in place.",
    points: [
      "Mark as read or unread, or clear everything at once",
      "Reply with Ctrl/⌘ + Enter",
      "Comments load from YouTube today, other channels follow",
    ],
    scene: <InboxScene />,
  },
  {
    title: "Post when your audience is listening.",
    body: "See how each period compares with the last, which days perform, and the hour your audience is most active.",
    points: [
      "Best time to post, with one click to schedule there",
      "Compare with the previous period",
      "Live YouTube data today, other networks follow",
    ],
    scene: <InsightsScene />,
  },
];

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

/** Fades elements marked .reveal up as they enter the viewport. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = root.querySelectorAll(".reveal");
      gsap.set(items, { opacity: 0, y: 24 });
      ScrollTrigger.batch(items, {
        start: "top 90%",
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }),
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return ref;
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".hero-word"), { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.07 });
      gsap.from(q(".hero-fade"), { opacity: 0, y: 16, duration: 0.7, ease: "power2.out", stagger: 0.12, delay: 0.6 });
    }, root);
    return () => ctx.revert();
  }, []);

  const lines = ["Plan it, post it,", "answer it.", "In one place."];

  return (
    <section ref={ref} className="mx-auto grid w-full max-w-[1040px] items-center gap-12 px-5 pb-20 pt-[120px] sm:px-6 sm:pt-[150px] md:grid-cols-[1.15fr_1fr]">
      <div>
        <h1 className="text-[44px] font-medium leading-[1.03] tracking-[-0.04em] sm:text-[64px]">
          {lines.map((line) => (
            <span key={line} className="block">
              {line.split(" ").map((word, i) => (
                <span key={word + i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span className="hero-word inline-block">{word}</span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-6 max-w-[460px] text-[15px] leading-[1.55] text-[#3d4150]">
          Stone is where you keep ideas, write posts, schedule them across your channels, read the comments and see
          what worked.
        </p>
        <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
          <PrimaryButton href="/signup">Get started</PrimaryButton>
          <a
            href="/pricing"
            className="inline-flex h-10 items-center rounded-full border-[1.5px] border-[#111] px-7 text-[12.5px] font-semibold"
          >
            See pricing
          </a>
        </div>
      </div>
      <HeroHub />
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

export default function Product() {
  return (
    <>
      <Nav />
      <main className="bg-white font-display text-[#111]">
        <Hero />
        <Workflow />
        <Connections />
        <Plans />
        <Footer />
      </main>
    </>
  );
}
