import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@iconify/react";
import Lenis from "lenis";
import PricingSection from "../components/PricingSection";
import BestTimeCard from "../components/insights/BestTimeCard";
import TrendCard from "../components/insights/TrendCard";
import { COPY } from "../components/insights/copy";
import { buildBestTimes } from "../components/insights/data";
import { ink as insightInk } from "../components/insights/theme";
import { CHANNELS } from "../data/channelConfig";
import {
  Cloud,
  ChevronDown,
  Globe,
  SlidersHorizontal,
  Tag as TagLucide,
  CalendarDays,
  Bookmark,
  Ellipsis,
  Fingerprint,
  Handshake,
  Lock,
  Quote,
  Sparkles,
  TrendingUp,
  Wallet,
  Coins,
} from "lucide-react";

/* ============================================================
   CONTENU
============================================================ */

const BRAND = "Stone";
const BRAND_COPY = "Stone";

const NAV = ["Home", "Product", "Solution", "Resources", "Pricing"];

const BODY =
  "The Stacks series of products: Stacks: Landing Page Kit, Stacks: Portfolio Kit,  Stacks: eCommerce Kit. “Stacks is a production-ready library of stackable content";

const SERVICES = [
  { title: "EASY TO USE", icon: Fingerprint, tint: "#e5e5e5", color: "#4F86D9" },
  { title: "SECURE & DEPENDABLE", icon: Lock, tint: "#e8e8e6", color: "#8B72C9" },
  { title: "PLATFORM-AGNOSTIC", icon: Wallet, tint: "#e2e2df", color: "#D49A3A" },
];

const COUNTRIES = [
  { name: "United States", pct: 50, color: "#242424", flag: "us" },
  { name: "United States", pct: 50, color: "#555555", flag: "ca" },
  { name: "India", pct: 30, color: "#777777", flag: "in" },
  { name: "United Kingdom", pct: 20, color: "#333333", flag: "gb" },
];

const BARS = [
  { label: "Jan", value: 58, dark: false },
  { label: "Feb", value: 80, dark: true },
  { label: "Mat", value: 42, dark: false },
  { label: "Apr", value: 66, dark: true },
  { label: "May", value: 50, dark: false },
];

const TESTIMONIALS = [
  { bg: "#e8e7e4", tone: "#c6c5c2", avatar: "#a8a7a4" },
  { bg: "#e1e1df", tone: "#bdbdbb", avatar: "#a8a7a4" },
  { bg: "#e6e5e3", tone: "#c9c8c6", avatar: "#a8a7a4" },
];

const FOOTER_COLS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Get started", href: "/signup" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", href: "/faq" },
      { label: "Sign in", href: "/signin" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/tos" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

const FOOTER_SOCIALS = [
  { label: "X", href: "https://x.com", icon: "simple-icons:x" },
  { label: "TikTok", href: "https://www.tiktok.com", icon: "simple-icons:tiktok" },
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: "simple-icons:linkedin" },
];


/* ============================================================
   PRIMITIVES
============================================================ */

const FONT: CSSProperties = {
  fontFamily: "'Urbanist', 'Inter', ui-sans-serif, system-ui, sans-serif",
};

const INK = "#111111";

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1040px] px-5 sm:px-6 ${className}`}>{children}</div>;
}

function PrimaryButton({ children, href = "/signup" }: { children: ReactNode; href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex h-[46px] items-center justify-center rounded-[10px] px-6 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5"
      style={{ background: INK }}
    >
      {children}
    </a>
  );
}

function OutlineButton({ children, href = "#features" }: { children: ReactNode; href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex h-[46px] items-center justify-center rounded-[10px] border border-[#d6d6d3] bg-[#fafaf9] px-6 text-[15px] font-semibold transition-transform hover:-translate-y-0.5"
      style={{ color: INK }}
    >
      {children}
    </a>
  );
}

/** Titre avec deux pastilles icône insérées dans la phrase. */
function InlineIcon({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="mx-[0.12em] inline-flex h-[0.74em] w-[0.74em] items-center justify-center rounded-[0.16em] border border-[#d6d6d3] bg-[#fafaf9]/80 align-[-0.04em] text-[#8a8a88]"
    >
      <span className="block h-[62%] w-[62%] [&>svg]:h-full [&>svg]:w-full">{children}</span>
    </span>
  );
}

function PlanHeading() {
  return (
    <h2
      className="text-center text-[34px] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[48px]"
      style={{ ...FONT, color: INK }}
    >
      Ensuring your
      <InlineIcon>
        <TrendingUp className="text-[#239B68]" />
      </InlineIcon>
      financial
      <br />
      plan
      <InlineIcon>
        <Cloud className="text-[#4A9FE3]" />
      </InlineIcon>
      stays organized
    </h2>
  );
}

function Panel({ bg, children, className = "" }: { bg: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[22px] p-4 sm:p-5 ${className}`} style={{ background: bg }}>
      {children}
    </div>
  );
}

function FeatureText({ title }: { title: ReactNode }) {
  return (
    <div>
      <h3
        className="text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[42px]"
        style={{ ...FONT, color: INK }}
      >
        {title}
      </h3>
      <p className="mt-5 max-w-[420px] text-[14.5px] leading-[1.6] text-[#6b6f7b]">{BODY}</p>
      <div className="mt-6">
        <OutlineButton href="/signup">Learn More</OutlineButton>
      </div>
    </div>
  );
}

/* ============================================================
   SECTIONS
============================================================ */

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/[0.04] bg-transparent backdrop-blur-xl backdrop-saturate-150">
      <Container className="flex h-[76px] items-center justify-between">
        <a href="/" className="inline-flex items-center gap-1.5" style={{ color: INK }}>
          <img src="/images/icon.png" alt="" className="h-8 w-8 shrink-0 object-contain" />
          <span className="font-display select-none text-[19px] font-semibold leading-none tracking-[-0.03em]">
            {BRAND}
          </span>
        </a>
        <nav className="hidden items-center gap-9 md:flex">
          {NAV.map((label) => (
            <a
              key={label}
              href={label === "Pricing" ? "/pricing" : label === "Home" ? "/" : "#features"}
              className="text-[13px] font-medium text-[#1c2233] transition-colors hover:text-black"
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="/signup"
          className="inline-flex h-10 items-center rounded-full px-6 text-[12.5px] font-semibold text-white"
          style={{ background: INK }}
        >
          Get started
        </a>
      </Container>
    </header>
  );
}

/** Logos défilants : deux ensembles identiques, animés sur la largeur d'un ensemble. */
function MarqueeRow() {
  return (
    <div
      className="group overflow-hidden"
      style={{
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <div className="landing-marquee flex w-max items-center group-hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
            {CHANNELS.map(({ key, name, icon: Icon }) => (
              <li
                key={key}
                title={copy === 0 ? name : undefined}
                className="mx-8 flex h-[64px] w-[64px] shrink-0 items-center justify-center sm:mx-12"
              >
                <Icon className="h-8 w-8" size={32} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* fond dégradé flou */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-[160px] h-[360px] w-[420px] rounded-full bg-[#bdbdbd] opacity-85 blur-[90px]" />
        <div className="absolute left-[18%] top-[20px] h-[320px] w-[460px] rounded-full bg-[#c3c3c3] opacity-85 blur-[90px]" />
        <div className="absolute left-[42%] top-[90px] h-[300px] w-[420px] rounded-full bg-[#bfbfbd] opacity-75 blur-[90px]" />
        <div className="absolute right-[8%] top-[170px] h-[300px] w-[360px] rounded-full bg-[#b8b8b6] opacity-85 blur-[90px]" />
        <div className="absolute -right-24 top-[20px] h-[340px] w-[420px] rounded-full bg-[#b5b5b3] opacity-85 blur-[90px]" />
        <div
          className="absolute inset-x-0 bottom-0 h-[380px]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.08) 20%, rgba(255, 255, 255, 0.32) 45%, rgba(255, 255, 255, 0.72) 72%, #ffffff 100%)",
          }}
        />
      </div>

      <Container className="relative z-10 pb-14 pt-[116px] text-center sm:pt-[132px]">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-[#fafaf9]/60 px-3.5 py-1.5 text-[11px] font-medium text-[#1c2233] shadow-[0_1px_8px_rgba(160,140,220,0.18)] backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-[#9A78D0]" fill="currentColor" />
          Supported by many international
        </span>

        <h1
          className="mx-auto mt-6 max-w-[680px] text-[40px] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[56px]"
          style={{ ...FONT, color: INK }}
        >
          Ensuring your
          <InlineIcon>
            <TrendingUp className="text-rose-300" />
          </InlineIcon>
          financial
          <br className="hidden sm:block" /> plan
          <InlineIcon>
            <Cloud className="text-sky-300" />
          </InlineIcon>
          stays organized
        </h1>

        <p className="mx-auto mt-6 max-w-[520px] text-[13.5px] leading-[1.7] text-[#5d6170]">{BODY}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton>Get Started</PrimaryButton>
          <OutlineButton>How it works</OutlineButton>
        </div>

        <div className="mx-auto mt-12 w-full max-w-[1200px]">
          <MarqueeRow />
        </div>

      </Container>
    </section>
  );
}

function Pin({ className = "" }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M16 3a1 1 0 0 1 .117 1.993l-.117.007v4.764l1.894 3.789a1 1 0 0 1 .1.331l.006.116v2a1 1 0 0 1-.883.993l-.117.007h-4v4a1 1 0 0 1-1.993.117l-.007-.117v-4h-4a1 1 0 0 1-.993-.883l-.007-.117v-2a1 1 0 0 1 .06-.34l.046-.107l1.894-3.791V5a1 1 0 0 1-.117-1.993L8 3h8z" /></svg>;
}

const steps = [
  { title: "Connect your channels", description: "Bring your social accounts together in one place.", color: "#e8f4ec" },
  { title: "Plan your content", description: "Organize ideas and create a consistent content plan.", color: "#eee9f8" },
  { title: "Schedule & publish", description: "Schedule posts and publish at the right moment.", color: "#f8ece4" },
  { title: "Track performance", description: "Understand what works with clear insights.", color: "#e7f0f8" },
];

const positions = [
  "md:top-0 md:left-[8%]",
  "md:top-[145px] md:right-[8%]",
  "md:top-[430px] md:left-[8%]",
  "md:top-[575px] md:right-[8%]",
];

function HowItWorks() {
  return <section id="features" className="relative overflow-hidden bg-white py-16 sm:py-20 px-5">
    <div className="relative mx-auto max-w-6xl">
      <div className="relative mx-auto h-auto max-w-[1000px] md:h-[850px]">
        {/* Fine dashed connector behind the cards; no background grid. */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" viewBox="0 0 1000 850" preserveAspectRatio="none">
          <path className="stone-card-connector" d="M 300 110 C 450 130, 570 160, 700 245 S 550 430, 300 520 S 550 600, 700 680" fill="none" stroke="#c7c7c7" strokeWidth="1.5" strokeDasharray="7 7" strokeLinecap="round" />
        </svg>
        <div className="relative z-10">
          {steps.map((step,i)=><div key={step.title} className={`relative mx-auto mb-8 w-full max-w-[250px] transition-transform duration-300 hover:z-30 hover:scale-105 md:absolute md:mb-0 ${positions[i]}`} style={{transform: i%2===0?"rotate(3deg)":"rotate(-3deg)"}}>
            <div className="rounded-[22px] border border-neutral-100 bg-white p-2 shadow-[0px_10px_20px_0px_#D3D3D3]">
              <Pin className="mx-auto mb-4 h-7 w-7 text-neutral-500" />
              <div className="relative flex h-[185px] flex-col overflow-hidden rounded-[15px] border border-neutral-200 p-[13px]" style={{background:step.color}}>
                <span className="mb-4 text-3xl font-semibold text-neutral-500" style={{fontFamily:'"Comic Sans MS", "Chalkboard SE", sans-serif'}}>0{i+1}</span>
                <h3 className="mb-[8px] text-xl font-semibold leading-none text-neutral-800">{step.title}</h3>
                <p className="text-sm leading-5 tracking-tight text-neutral-500">{step.description}</p>
              </div>
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </section>;
}
function Intro() {
  return (
    <section className="pt-24 sm:pt-32">
      <Container className="text-center">
        <PlanHeading />
        <p className="mx-auto mt-6 max-w-[520px] text-[13.5px] leading-[1.7] text-[#5d6170]">{BODY}</p>
      </Container>
    </section>
  );
}

function StatCard() {
  return (
    <Panel bg="#e6e6e3">
      <div className="rounded-[14px] bg-white p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] text-[#444a58]">Total New Users</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              10,000+
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1 text-[13px] text-[#23875A]">
            0.68%
            <span className="h-5 w-5 rounded-full bg-[#55B88A]" />
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-[14px] bg-white p-5">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold" style={{ ...FONT, color: INK }}>
            Active users right now
          </p>
          <Ellipsis className="h-4 w-4 rotate-90 text-[#9a9eab]" />
        </div>
        <ul className="mt-5 space-y-[18px]">
          {COUNTRIES.map((c, i) => (
            <li key={i} className="flex items-center gap-3">
              <Flag code={c.flag} />
              <div className="min-w-0 flex-1">
                <p className="text-[8.5px] text-[#444a58]">{c.name}</p>
                <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-[#ececf0]">
                  <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: c.color }} />
                </div>
              </div>
              <span className="w-8 text-right text-[9px] text-[#6b6f7b]">{c.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

const FLAGS: Record<string, string> = {
  us: "linear-gradient(180deg,#555555 0 33%,#fff 33% 66%,#333333 66%)",
  ca: "linear-gradient(90deg,#555555 0 30%,#fff 30% 70%,#555555 70%)",
  in: "linear-gradient(180deg,#999999 0 33%,#fff 33% 66%,#666666 66%)",
  gb: "linear-gradient(135deg,#333333 0 40%,#fff 40% 46%,#555555 46% 54%,#fff 54% 60%,#333333 60%)",
};

function Flag({ code }: { code: string }) {
  return <span className="h-5 w-5 shrink-0 rounded-full border border-black/5" style={{ background: FLAGS[code] }} />;
}

function BarCard() {
  return (
    <Panel bg="#e2e2df" className="shadow-[0_24px_40px_-20px_rgba(120,150,200,0.35)]">
      <div className="rounded-[14px] bg-white p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] text-[#444a58]">Total New Users</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              10,000+
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1 text-[13px] text-[#222838]">
            0.68%
            <span className="h-5 w-5 rounded-full bg-[#a5a5a2]" />
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-[14px] bg-white p-5">
        <div className="flex items-start justify-between">
          <p className="text-[13px] font-semibold leading-[1.25]" style={{ ...FONT, color: INK }}>
            How do you
            <br />
            acquire users?
          </p>
          <Ellipsis className="h-4 w-4 rotate-90 text-[#9a9eab]" />
        </div>
        <div className="mt-2 flex justify-end gap-3 text-[8px] text-[#444a58]">
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-[#111111]" /> Cash
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-[#a5a5a2]" /> Bank
          </span>
        </div>
        <div className="mt-3 flex h-[110px] items-end justify-between gap-3">
          {BARS.map((b) => (
            <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end">
              <div className="flex w-full flex-1 items-end rounded-[7px] bg-[#eeeeec]">
                <div
                  className="w-full rounded-[7px]"
                  style={{ height: `${b.value}%`, background: b.dark ? "#111111" : "#a5a5a2" }}
                />
              </div>
              <span className="mt-2 text-[9px] text-[#6b6f7b]">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function BalanceCard() {
  return (
    <Panel bg="#e7e7e4">
      <div className="rounded-[14px] bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-[#444a58]">Total balance</p>
            <p className="mt-1 text-[26px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              $80,300
            </p>
          </div>
          <span className="rounded-full bg-[#d1d1ce] px-5 py-2.5 text-[11px] font-semibold text-[#333333]">
            Transfer
          </span>
        </div>

        <div className="mt-4 border-t border-[#eeeef2] pt-3">
          <p className="text-[7.5px] font-semibold uppercase text-[#444a58]">Total estimate</p>
          <div className="relative mt-2 h-[30px] rounded-[8px] bg-[#eeeeec]">
            <div className="flex h-full w-[62%] items-center rounded-[8px] bg-[#111111] pl-3 text-[9px] font-medium text-white">
              $60,230/m
            </div>
            <span className="absolute left-[62%] top-[-2px] h-[34px] w-[6px] -translate-x-1/2 rounded-full bg-[#111111]" />
          </div>
          <p className="mt-3 text-[8.5px] leading-[1.5] text-[#b1b4be]">
            The Stacks series of products: Stacks: Landing Page Kit, Stacks: Portfolio Kit
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-[10px] bg-[#eeeeec] p-3">
            <p className="text-[8.5px] text-[#444a58]">Main balance</p>
            <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              $73,300
            </p>
          </div>
          <div className="rounded-[10px] bg-[#eeeeec] p-3">
            <p className="text-[8.5px] text-[#444a58]">Credit balance</p>
            <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              $6,300
            </p>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function BestTimePreview({ compact = false }: { compact?: boolean }) {
  const samplePosts = Array.from({ length: 28 }, (_, i) => {
    const date = new Date(2026, 10, 2 + i);
    date.setHours([8, 12, 16, 17, 18, 19, 20][i % 7], 0, 0, 0);
    return { id: String(i), label: "Sample post", date, media: "image" as const, reactions: 45 + (i % 9) * 13, comments: 5 + (i % 5) * 3, engRate: 4, videoViews: 900 + i * 30 };
  });
  const heatmap = buildBestTimes(samplePosts, "default", "en");
  const ink = insightInk(false);
  return <BestTimeCard heatmap={heatmap} c={COPY.en} note={COPY.en.bestTime.noteBaseline} ink={ink} isDark={false} isMobile={compact} onSchedule={() => {}} />;
}

function ActivityByDayPreview() {
  const chartRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Reset outside the viewport so the bars animate again on every re-entry.
      setVisible(entry.isIntersecting);
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const values = [42, 62, 82, 52, 70, 32, 48];
  const comments = [25, 40, 52, 30, 44, 20, 34];
  return <div ref={chartRef} className="mt-5">
    <div className="flex items-end justify-between gap-2">
      {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i) => <div key={day} className="flex flex-1 flex-col items-center gap-2">
        <div className="flex h-[170px] w-full items-end justify-center gap-[3px]">
          <span className="w-full max-w-[18px] rounded-t-[4px] bg-[#111] transition-[height] duration-700 ease-out" style={{height: visible ? values[i]+"%" : "0%", transitionDelay: i*70+"ms"}} />
          <span className="w-full max-w-[18px] rounded-t-[4px] bg-[#999] transition-[height] duration-700 ease-out" style={{height: visible ? comments[i]+"%" : "0%", transitionDelay: (i*70+100)+"ms"}} />
        </div><span className="text-[10px] font-medium text-[#777]">{day}</span>
      </div>)}
    </div>
    <div className="mt-4 flex flex-wrap items-center justify-start gap-x-2 gap-y-2 border-t border-[#eee] pt-3 text-[11px] text-[#777]"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-[3px] bg-[#111]"/>Reactions</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-[3px] bg-[#999]"/>Comments</span></div>
    <div className="mt-3 rounded-xl bg-[#f7f7f7] px-3 py-2.5"><p className="text-[10px] text-[#777]">Most active day</p><p className="mt-1 text-[14px] font-semibold text-[#171717]">Wednesday</p></div>
  </div>;
}


function TrendsPreview() {
  const [metric, setMetric] = useState<"reactions" | "comments" | "posts">("reactions");
  const [compare, setCompare] = useState(true);
  const metrics = [{ key: "reactions" as const, label: "Reactions" }, { key: "comments" as const, label: "Comments" }, { key: "posts" as const, label: "Posts" }];
  const values = metric === "reactions" ? [24,38,31,55,42,68,61,83,72,96,88,112] : metric === "comments" ? [8,12,10,18,15,23,19,28,24,32,29,38] : [2,3,2,4,3,5,4,6,5,7,6,8];
  const chartData = values.map((value, i) => ({ label: String(i * 2 + 1), full: "Nov " + (i * 2 + 1), value, prev: Math.round(value * (0.65 + (i % 3) * 0.1)) }));
  const ink = insightInk(false);
  return <TrendCard title="Trends" subtitle="Day-by-day performance · Last 30 days" metrics={metrics} metric={metric} onMetric={setMetric} metricAria="Metric to display" compare={compare} onCompare={setCompare} compareLabel="Compare" data={chartData} seriesLabel={metrics.find(m => m.key === metric)?.label ?? "Reactions"} prevLabel="Previous" ink={ink} isDark={false} locale="en-US" />;
}

function Features() {
  return (
    <section className="pt-20 sm:pt-24">
      <Container className="!max-w-[1400px] space-y-20 sm:space-y-24">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,3fr)_minmax(240px,0.55fr)] md:gap-10">
          <div className="min-w-0 overflow-hidden rounded-[22px] border border-[#e5e5e5] bg-white shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)]">
            <BestTimePreview compact />
          </div>
          <FeatureText title={<>Find your best time to post</>} />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[minmax(240px,0.55fr)_minmax(0,3fr)] md:gap-12">
          <div className="order-2 md:order-1"><FeatureText title={<>Understand your activity by day</>} /></div>
          <div className="order-1 md:order-2 min-w-0 overflow-hidden">
            <div className="rounded-[22px] border border-[#e5e5e5] bg-white p-5 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)] sm:p-6">
              <div className="flex items-start justify-between"><div><p className="text-[13px] font-semibold text-[#171717]">Activity by Day</p><p className="mt-1 text-[11px] text-[#777]">Engagement this week</p></div><span className="text-[11px] text-[#777]">Last 7 days</span></div>
              <ActivityByDayPreview />
            </div>
          </div>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,3fr)_minmax(240px,0.55fr)] md:gap-16">
          <div className="min-w-0 overflow-hidden rounded-[22px] border border-[#e5e5e5] bg-white shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)]">
            <TrendsPreview />
          </div>
          <FeatureText title={<>Trends</>} />
        </div>

        <div className="h-px w-full bg-[#e0e0dd]" />
      </Container>
    </section>
  );
}

function Testimonials() {
  const hours = Array.from({ length: 9 }, (_, i) => i + 13);
  const days = [{name:"Sun",date:29},{name:"Mon",date:30},{name:"Tue",date:1},{name:"Wed",date:2},{name:"Thu",date:3},{name:"Fri",date:4},{name:"Sat",date:5}];
  const posts = [
    {day:0,hour:14,label:"Instagram",title:"A little inspiration for today",img:"https://images.unsplash.com/photo-1672588337271-045fc4e52413?auto=format&fit=crop&w=300&q=80",tag:"Lifestyle",color:"#fce7f3"},
    {day:1,hour:13,label:"TikTok",title:"Behind the scenes of our studio",img:"https://images.unsplash.com/photo-1766782620499-22d8b10c4fa0?auto=format&fit=crop&w=300&q=80",tag:"Behind the scenes",color:"#dbeafe"},
    {day:1,hour:16,label:"YouTube Shorts",title:"The creative process explained",img:"https://images.unsplash.com/photo-1671181437875-648a9c876fc9?auto=format&fit=crop&w=300&q=80",tag:"Video",color:"#fef3c7"},
    {day:2,hour:14,label:"LinkedIn",title:"Product highlights and details",img:"https://images.unsplash.com/photo-1780407553141-7728f433a531?auto=format&fit=crop&w=300&q=80",tag:"Product",color:"#dcfce7"},
    {day:2,hour:18,label:"Pinterest",title:"Ideas worth saving",img:"https://images.unsplash.com/photo-1765912854000-991719d02780?auto=format&fit=crop&w=300&q=80",tag:"Inspiration",color:"#ede9fe"},
    {day:3,hour:13,label:"Threads",title:"What are you working on?",img:"https://images.unsplash.com/photo-1741265517446-595d3d8442d6?auto=format&fit=crop&w=300&q=80",tag:"Community",color:"#e0f2fe"},
    {day:3,hour:16,label:"Facebook",title:"A quick tip for creators",img:"https://images.unsplash.com/photo-1672588337271-045fc4e52413?auto=format&fit=crop&w=300&q=80",tag:"Tips",color:"#ffedd5"},
    {day:4,hour:14,label:"TikTok",title:"Short-form video inspiration",img:"https://images.unsplash.com/photo-1672841828271-54340a6fbcd3?auto=format&fit=crop&w=300&q=80",tag:"Video",color:"#fce7f3"},
    {day:4,hour:18,label:"YouTube Shorts",title:"Weekly recap and highlights",img:"https://images.unsplash.com/photo-1672841828459-bc913fdcd995?auto=format&fit=crop&w=300&q=80",tag:"Weekly recap",color:"#dbeafe"},
    {day:5,hour:13,label:"Pinterest",title:"Moodboard for the next launch",img:"https://images.unsplash.com/photo-1769175052948-368c307bb573?auto=format&fit=crop&w=300&q=80",tag:"Launch",color:"#dcfce7"},
    {day:5,hour:16,label:"X",title:"Sunday reset and planning",img:"https://images.unsplash.com/photo-1708853162956-6610d9785508?auto=format&fit=crop&w=300&q=80",tag:"Lifestyle",color:"#fef3c7"},
    {day:6,hour:15,label:"Bluesky",title:"A thought to share today",img:"https://images.unsplash.com/photo-1663722091740-7a11919afc3a?auto=format&fit=crop&w=300&q=80",tag:"Community",color:"#ede9fe"},
  ];
  const networkColors: Record<string,string> = {Instagram:"#e1306c",TikTok:"#111111",YouTube:"#ff0033",Pinterest:"#bd081c",Threads:"#222222"};
  return <section className="pt-24 sm:pt-32"><Container className="!max-w-[1400px]"><div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div className="max-w-[620px]"><h2 className="text-[34px] font-semibold leading-tight tracking-[-0.04em] text-[#171717] sm:text-[44px]">Your entire week,<br className="hidden sm:block"/> at a glance.</h2><p className="mt-4 max-w-[500px] text-[14px] leading-6 text-neutral-500">Keep every channel organized. Plan ahead, spot gaps and make your publishing workflow feel effortless.</p></div><div className="flex flex-wrap gap-2 text-xs text-neutral-600"><span className="rounded-full border border-neutral-200 px-3 py-2">↗ Multi-channel</span><span className="rounded-full border border-neutral-200 px-3 py-2">◷ Smart scheduling</span></div></div><div className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_28px_80px_-42px_rgba(0,0,0,0.28)]">
    <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-5 sm:px-7"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f3f2]"><CalendarDays className="h-5 w-5 text-neutral-700"/></span><div><h3 className="text-[16px] font-semibold text-[#171717]">Publishing calendar</h3><p className="mt-0.5 text-[11px] text-neutral-500">Plan and manage upcoming posts</p></div></div><Bookmark className="h-4 w-4 text-neutral-500"/></div>
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#fafafa] px-4 py-4 sm:px-6"><div className="flex items-center gap-2"><button className="rounded-lg px-2 py-1 text-neutral-500">‹</button><button className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm ring-1 ring-black/[0.04]">November 2026</button><button className="rounded-lg px-2 py-1 text-neutral-500">›</button><button className="ml-2 rounded-lg border border-black/[0.06] px-3 py-2 text-xs font-medium text-neutral-700">Today</button><span className="ml-2 text-sm text-neutral-700">Week⌄</span></div><div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600"><span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5"><Globe className="h-3.5 w-3.5 text-neutral-500"/>Paris <ChevronDown className="h-3 w-3 text-neutral-400"/></span><span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5"><SlidersHorizontal className="h-3.5 w-3.5"/>Filters</span><span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5"><TagLucide className="h-3.5 w-3.5"/>Tags</span></div></div>
    <div className="overflow-x-auto bg-white"><div className="min-w-[900px]"><div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] border-t border-[#f0f0f0]"><div></div>{days.map((d,i)=><div key={d.name} className="border-l border-[#f3f3f3] py-2 text-center"><div className="text-[11px] font-medium text-neutral-500">{d.name}<span className="ml-2 text-neutral-400">{d.date}</span></div></div>)}
      <div>{hours.map(h=><div key={h} className="h-[56px] border-t border-[#f5f5f5] pr-2 pt-1 text-right text-[10px] text-neutral-400">{h}:00</div>)}</div>
      {days.map((d,di)=><div key={d.name} className="relative border-l border-[#f3f3f3]">{hours.map(h=><div key={h} className="h-[56px] border-t border-[#f5f5f5]"/>)}{posts.filter(p=>p.day===di).map((p,j)=>{const Icon=CHANNELS.find(({name})=>name===p.label)?.icon;return <div key={j} className="absolute left-1 right-1 overflow-hidden rounded-[12px] border border-[#e5e1dc] bg-white px-2.5 py-2 shadow-[0_1px_3px_rgba(0,0,0,0.03)]" style={{top:(p.hour-13)*56+3,minHeight:82}}><div className="flex h-full min-w-0 items-center gap-2"><div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] bg-white">{Icon&&<Icon size={20} className="h-5 w-5" />}</span><span className="truncate text-[11px] font-bold tabular-nums text-[#333]">{p.hour===13?"9:30 AM":p.hour===14?"10:30 AM":p.hour===15?"11:30 AM":p.hour===16?"12:30 PM":p.hour+":00"}</span></div><p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.25] text-[#333]">{p.title}</p><div className="mt-1.5 flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full" style={{background:p.tag==="Lifestyle"?"#f59e0b":p.tag==="Behind the scenes"?"#8b5cf6":p.tag==="Video"?"#ef4444":p.tag==="Product"?"#10b981":p.tag==="Inspiration"?"#6366f1":p.tag==="Community"?"#0ea5e9":p.tag==="Tips"?"#f97316":"#a3a3a3"}}/><span className="truncate text-[9px] font-medium text-neutral-500">{p.tag}</span></div></div><img src={p.img} alt="" className="h-[44px] w-[44px] shrink-0 rounded-[9px] object-cover"/></div></div>})}</div>)}
    </div></div></div></div></Container></section>;
}
function Cta() {
  return (
    <section className="pt-20 sm:pt-28">
      <Container>
        <div className="relative overflow-hidden rounded-[18px] px-6 py-16 text-center sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#f5f5f3]">
            <div className="absolute -left-10 top-4 h-[220px] w-[300px] rounded-full bg-[#d5d5d2] opacity-80 blur-[70px]" />
            <div className="absolute left-[22%] top-0 h-[200px] w-[260px] rounded-full bg-[#e1e1df] opacity-70 blur-[70px]" />
            <div className="absolute right-[10%] bottom-0 h-[220px] w-[320px] rounded-full bg-[#d0d0cd] opacity-80 blur-[70px]" />
            <div className="absolute -right-10 top-6 h-[220px] w-[280px] rounded-full bg-[#e0e0dd] opacity-70 blur-[70px]" />
          </div>

          <div className="relative">
            <h2
              className="mx-auto max-w-[560px] text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]"
              style={{ ...FONT, color: INK }}
            >
              Collaborate
              <InlineIcon>
                <Coins className="text-[#D49A3A]" />
              </InlineIcon>
              with your team
              <InlineIcon>
                <Handshake className="text-[#4F86D9]" />
              </InlineIcon>
              anytime, anywhere.
            </h2>
            <p className="mx-auto mt-5 max-w-[360px] text-[12px] leading-[1.7] text-[#5d6170]">
              See which work apps your team is working in and join them with a click shared course equals better
              than sreen- shareing.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <PrimaryButton>Get Started</PrimaryButton>
              <OutlineButton href="/signup">Learn More</OutlineButton>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Footer() {
  const linkCls = "text-[13px] text-[#6b6f7b] transition-colors hover:text-[#111111]";
  return (
    <footer className="pb-8 pt-20 sm:pt-28">
      <Container>
        <div className="grid gap-12 border-t border-[#e0e0dd] pt-12 md:grid-cols-[1.3fr_2fr]">
          <div>
            <a href="/" className="inline-flex items-center gap-1.5" style={{ color: INK }}>
              <img src="/images/icon.png" alt="" className="h-8 w-8 shrink-0 object-contain" />
              <span className="font-display select-none text-[19px] font-semibold leading-none tracking-[-0.03em]">
                {BRAND}
              </span>
            </a>
            <p className="mt-4 max-w-[300px] text-[13px] leading-[1.6] text-[#6b6f7b]">
              Create, schedule and track your social content from one simple, organised workspace.
            </p>

            <form
              className="mt-6 flex max-w-[340px] items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
                window.location.href = `/signup?email=${encodeURIComponent(email)}`;
              }}
            >
              <input
                name="email"
                type="email"
                required
                placeholder="Your email address"
                aria-label="Email address"
                className="h-[42px] min-w-0 flex-1 rounded-[10px] border border-[#d6d6d3] bg-white px-3.5 text-[12.5px] outline-none placeholder:text-[#b6b9c3] focus:border-[#111111]"
              />
              <button
                type="submit"
                className="h-[42px] shrink-0 rounded-[10px] px-4 text-[12.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                style={{ background: INK }}
              >
                Get started
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {FOOTER_COLS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#111111]">{col.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className={linkCls}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse gap-5 border-t border-[#e0e0dd] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[12px] text-[#777]">© {new Date().getFullYear()} {BRAND_COPY}. All rights reserved.</span>
          <div className="flex items-center gap-5">
            {FOOTER_SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="text-[#777] transition-colors hover:text-black"
              >
                <Icon icon={s.icon} width="18" height="18" />
              </a>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}

/* ============================================================
   PAGE
============================================================ */

/**
 * Défilement fluide (inertie) + flou de mouvement proportionnel à la vitesse.
 * Désactivé si l'utilisateur préfère réduire les animations.
 */
function useSmoothScroll(target: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = target.current;
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, anchors: true });
    let raf = 0;
    let blur = 0;

    const frame = (time: number) => {
      lenis.raf(time);
      // vitesse lissée -> flou vertical, plafonné
      const goal = Math.min(Math.abs(lenis.velocity) * 0.08, 1.2);
      blur += (goal - blur) * 0.16;
      if (el) {
        el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : "";
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      if (el) el.style.filter = "";
    };
  }, [target]);
}

/** Voile blanc flou fixé en bas de l'écran. */
function BottomFade() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[140px]">
      <div
        className="absolute inset-0 backdrop-blur-[14px]"
        style={{
          WebkitMaskImage: "linear-gradient(to top, #000 0%, transparent 100%)",
          maskImage: "linear-gradient(to top, #000 0%, transparent 100%)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#fafaf9] via-[#fafaf9]/70 to-transparent" />
    </div>
  );
}

export default function Landing() {
  const mainRef = useRef<HTMLElement>(null);
  useSmoothScroll(mainRef);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = mainRef.current;
    if (!root) return;
    const targets = root.querySelectorAll(":scope > section, :scope > footer");
    targets.forEach((node) => node.classList.add("stone-scroll-reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("stone-scroll-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Nav />
      <main ref={mainRef} className="bg-white will-change-[filter]" style={FONT}>
        <style>{`@keyframes stone-dash-flow{to{stroke-dashoffset:-28px}}.stone-card-connector{animation:stone-dash-flow 1.2s linear infinite}@media(prefers-reduced-motion:reduce){.stone-card-connector{animation:none}}.stone-scroll-reveal{opacity:0;transform:translateY(18px);transition:opacity 650ms ease,transform 650ms cubic-bezier(.22,.61,.36,1)}.stone-scroll-reveal.stone-scroll-visible{opacity:1;transform:translateY(0)}@media(prefers-reduced-motion:reduce){.stone-scroll-reveal{opacity:1;transform:none;transition:none}}`}</style>
        <Hero />
        <HowItWorks />
        <Intro />
        <Features />
        <Testimonials />
        <Cta />
        <Footer />
      </main>
    </>
  );
}
