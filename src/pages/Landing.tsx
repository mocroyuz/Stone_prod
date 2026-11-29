import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Lenis from "lenis";
import { Icon } from "@iconify/react";
import {
  BlueskyIcon,
  FacebookIcon,
  GoogleBusinessIcon,
  InstagramIcon,
  LinkedInIcon,
  MastodonIcon,
  PinterestIcon,
  RedditIcon,
  ThreadsIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from "../components/IntegrationIcons";
import {
  Cloud,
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

const BRAND = "Orga.";
const BRAND_COPY = "Orga";

const NAV = ["Home", "Product", "Solution", "Resources", "Pricing"];

const BODY =
  "The Stacks series of products: Stacks: Landing Page Kit, Stacks: Portfolio Kit,  Stacks: eCommerce Kit. “Stacks is a production-ready library of stackable content";

const SERVICES = [
  { title: "EASY TO USE", icon: Fingerprint, tint: "#dbeafe" },
  { title: "SECURE & DEPENDABLE", icon: Lock, tint: "#fbe0f6" },
  { title: "PLATFORM-AGNOSTIC", icon: Wallet, tint: "#fde5c8" },
];

const COUNTRIES = [
  { name: "United States", pct: 50, color: "#2e2a8c", flag: "us" },
  { name: "United States", pct: 50, color: "#e0342b", flag: "ca" },
  { name: "India", pct: 30, color: "#27a844", flag: "in" },
  { name: "United Kingdom", pct: 20, color: "#1d4fa8", flag: "gb" },
];

const BARS = [
  { label: "Jan", value: 58, dark: false },
  { label: "Feb", value: 80, dark: true },
  { label: "Mat", value: 42, dark: false },
  { label: "Apr", value: 66, dark: true },
  { label: "May", value: 50, dark: false },
];

const TESTIMONIALS = [
  { bg: "#fef0dc", tone: "#e9d7bb", avatar: "#c9b79d" },
  { bg: "#e3f0fd", tone: "#c3d9ef", avatar: "#d6b995" },
  { bg: "#fbe8fb", tone: "#ecc9ec", avatar: "#b9b3c4" },
];

const FOOTER_COLS = [
  { title: "Solution", links: ["Payroll", "Payout", "Tranctions"] },
  { title: "Resources", links: ["News & Media", "Culture", "Blog"] },
  { title: "Support", links: ["Pricing", "Faqs", "Support"] },
  { title: "Company", links: ["About us", "Features", "Contact"] },
];

type SocialIconProps = { className?: string; size?: number };
const brand = (icon: string, name: string) =>
  function BrandLogo({ className = "h-8 w-8", size = 32 }: SocialIconProps) {
    return <Icon icon={icon} width={size} height={size} className={className} aria-label={name} role="img" />;
  };

const SOCIALS: Array<{ name: string; Icon: (props: SocialIconProps) => ReactNode }> = [
  { name: "Instagram", Icon: InstagramIcon },
  { name: "TikTok", Icon: TikTokIcon },
  { name: "YouTube", Icon: YouTubeIcon },
  { name: "Facebook", Icon: FacebookIcon },
  { name: "Pinterest", Icon: PinterestIcon },
  { name: "Threads", Icon: ThreadsIcon },
  { name: "X", Icon: XIcon },
  { name: "LinkedIn", Icon: LinkedInIcon },
  { name: "Bluesky", Icon: BlueskyIcon },
  { name: "Mastodon", Icon: MastodonIcon },
  { name: "Reddit", Icon: RedditIcon },
  { name: "Google Business", Icon: GoogleBusinessIcon },
  { name: "Snapchat", Icon: brand("logos:snapchat", "Snapchat") },
  { name: "Telegram", Icon: brand("logos:telegram", "Telegram") },
  { name: "Twitch", Icon: brand("logos:twitch", "Twitch") },
  { name: "Tumblr", Icon: brand("logos:tumblr-icon", "Tumblr") },
  { name: "Medium", Icon: brand("logos:medium-icon", "Medium") },
  { name: "Vimeo", Icon: brand("logos:vimeo-icon", "Vimeo") },
  { name: "Discord", Icon: brand("logos:discord-icon", "Discord") },
];

/* ============================================================
   PRIMITIVES
============================================================ */

const FONT: CSSProperties = {
  fontFamily: "'Urbanist', 'Inter', ui-sans-serif, system-ui, sans-serif",
};

const INK = "#0a1020";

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
      className="inline-flex h-[46px] items-center justify-center rounded-[10px] border border-[#e6e4ee] bg-white px-6 text-[15px] font-semibold transition-transform hover:-translate-y-0.5"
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
      className="mx-[0.12em] inline-flex h-[0.74em] w-[0.74em] items-center justify-center rounded-[0.16em] border border-[#e4e4ea] bg-white/80 align-[-0.04em] text-[#c9cbd6]"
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
        <TrendingUp className="text-[#e88b8b]" />
      </InlineIcon>
      financial
      <br />
      plan
      <InlineIcon>
        <Cloud className="" />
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
    <header className="relative z-20">
      <Container className="flex h-[76px] items-center justify-between">
        <a href="/" className="text-[22px] font-bold tracking-[-0.04em]" style={{ ...FONT, color: INK }}>
          {BRAND}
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
          href="/signin"
          className="inline-flex h-10 items-center rounded-[8px] px-5 text-[12.5px] font-semibold text-white"
          style={{ background: INK }}
        >
          Contact Us
        </a>
      </Container>
    </header>
  );
}

/** Une ligne de logos qui défile en boucle (sens normal ou inverse). */
function MarqueeRow({ items, reverse = false }: { items: typeof SOCIALS; reverse?: boolean }) {
  return (
    <div
      className="group overflow-hidden"
      style={{
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <div
        className={`flex w-max items-center group-hover:[animation-play-state:paused] ${
          reverse ? "landing-marquee-reverse" : "landing-marquee"
        }`}
      >
        {[0, 1].map((group) => (
          <ul key={group} aria-hidden={group === 1} className="flex shrink-0 items-center">
            {[0, 1].flatMap((rep) =>
              items.map(({ name, Icon }) => (
                <li
                  key={`${rep}-${name}`}
                  className="flex h-[60px] w-[60px] items-center justify-center rounded-full border border-[#efeff4] bg-white/70 mx-4 sm:mx-5"
                >
                  <Icon className="h-7 w-7" size={28} />
                </li>
              ))
            )}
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
        <div className="absolute -left-24 top-[160px] h-[360px] w-[420px] rounded-full bg-[#ffd9a8] opacity-70 blur-[90px]" />
        <div className="absolute left-[18%] top-[20px] h-[320px] w-[460px] rounded-full bg-[#ffd0d6] opacity-70 blur-[90px]" />
        <div className="absolute left-[42%] top-[90px] h-[300px] w-[420px] rounded-full bg-[#ffe3da] opacity-60 blur-[90px]" />
        <div className="absolute right-[8%] top-[170px] h-[300px] w-[360px] rounded-full bg-[#d9c4f7] opacity-70 blur-[90px]" />
        <div className="absolute -right-24 top-[20px] h-[340px] w-[420px] rounded-full bg-[#dce8ff] opacity-80 blur-[90px]" />
        <div className="absolute inset-x-0 bottom-0 h-[160px] bg-gradient-to-b from-transparent to-white" />
      </div>

      <Nav />

      <Container className="relative z-10 pb-14 pt-10 text-center sm:pt-14">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-3.5 py-1.5 text-[11px] font-medium text-[#1c2233] shadow-[0_1px_8px_rgba(160,140,220,0.18)] backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-[#8a5cf6]" fill="currentColor" />
          Supported by many international
        </span>

        <h1
          className="mx-auto mt-6 max-w-[680px] text-[40px] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[56px]"
          style={{ ...FONT, color: INK }}
        >
          Ensuring your
          <InlineIcon>
            <TrendingUp className="text-[#e88b8b]" />
          </InlineIcon>
          financial
          <br className="hidden sm:block" /> plan
          <InlineIcon>
            <Cloud className="" />
          </InlineIcon>
          stays organized
        </h1>

        <p className="mx-auto mt-6 max-w-[520px] text-[13.5px] leading-[1.7] text-[#5d6170]">{BODY}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton>Get Started</PrimaryButton>
          <OutlineButton>How it works</OutlineButton>
        </div>

        <p className="mt-[88px] text-[11.5px] font-semibold uppercase tracking-[0.02em] text-[#1c2233]">
          Publish on all your social networks
        </p>

        <div className="relative left-1/2 mt-7 w-screen -translate-x-1/2 space-y-5">
          <MarqueeRow items={SOCIALS.filter((_, i) => i % 2 === 0)} />
          <MarqueeRow items={SOCIALS.filter((_, i) => i % 2 === 1)} reverse />
        </div>
        <div className="mt-10 h-px w-full bg-[#ececf1]" />
      </Container>
    </section>
  );
}

function Services() {
  return (
    <section id="features" className="pt-20 sm:pt-24">
      <Container>
        <div className="text-center">
          <h2
            className="text-[34px] font-semibold tracking-[-0.035em] sm:text-[44px]"
            style={{ ...FONT, color: INK }}
          >
            Exceptional Financial Services
          </h2>
          <p className="mt-3 text-[12px] text-[#6b6f7b]">
            We offer the best financial services for you in terms that our services are secure
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {SERVICES.map(({ title, icon: Icon, tint }) => (
            <div key={title} className="rounded-[14px] border border-[#efeff4] bg-white p-6 sm:p-7">
              <span
                className="flex h-[52px] w-[52px] items-center justify-center rounded-full text-[#1c2233]"
                style={{ background: tint }}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </span>
              <h3 className="mt-8 text-[14px] font-bold tracking-[0.01em]" style={{ ...FONT, color: INK }}>
                {title}
              </h3>
              <p className="mt-3 text-[12.5px] leading-[1.65] text-[#6b6f7b]">
                The Stacks series of products: Stacks is a production-ready library of stackable content
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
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
    <Panel bg="#fdeaf6">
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
            <span className="h-5 w-5 rounded-full bg-[#f3b6e6]" />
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
  us: "linear-gradient(180deg,#d33 0 33%,#fff 33% 66%,#3a3f9a 66%)",
  ca: "linear-gradient(90deg,#d62d2d 0 30%,#fff 30% 70%,#d62d2d 70%)",
  in: "linear-gradient(180deg,#f2902b 0 33%,#fff 33% 66%,#2a9a4a 66%)",
  gb: "linear-gradient(135deg,#2a4b9b 0 40%,#fff 40% 46%,#d33 46% 54%,#fff 54% 60%,#2a4b9b 60%)",
};

function Flag({ code }: { code: string }) {
  return <span className="h-5 w-5 shrink-0 rounded-full border border-black/5" style={{ background: FLAGS[code] }} />;
}

function BarCard() {
  return (
    <Panel bg="#e2effc" className="shadow-[0_24px_40px_-20px_rgba(120,150,200,0.35)]">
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
            <span className="h-5 w-5 rounded-full bg-[#b8d3f0]" />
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
            <i className="h-1.5 w-1.5 rounded-full bg-[#0f1115]" /> Cash
          </span>
          <span className="flex items-center gap-1">
            <i className="h-1.5 w-1.5 rounded-full bg-[#b8d3f0]" /> Bank
          </span>
        </div>
        <div className="mt-3 flex h-[110px] items-end justify-between gap-3">
          {BARS.map((b) => (
            <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end">
              <div className="flex w-full flex-1 items-end rounded-[7px] bg-[#f3f6fa]">
                <div
                  className="w-full rounded-[7px]"
                  style={{ height: `${b.value}%`, background: b.dark ? "#0f1115" : "#b8d3f0" }}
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
    <Panel bg="#feeed9">
      <div className="rounded-[14px] bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-[#444a58]">Total balance</p>
            <p className="mt-1 text-[26px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              $80,300
            </p>
          </div>
          <span className="rounded-full bg-[#dbe9fb] px-5 py-2.5 text-[11px] font-semibold text-[#2b3550]">
            Transfer
          </span>
        </div>

        <div className="mt-4 border-t border-[#eeeef2] pt-3">
          <p className="text-[7.5px] font-semibold uppercase text-[#444a58]">Total estimate</p>
          <div className="relative mt-2 h-[30px] rounded-[8px] bg-[#f3f6fb]">
            <div className="flex h-full w-[62%] items-center rounded-[8px] bg-[#0f1115] pl-3 text-[9px] font-medium text-white">
              $60,230/m
            </div>
            <span className="absolute left-[62%] top-[-2px] h-[34px] w-[6px] -translate-x-1/2 rounded-full bg-[#0f1115]" />
          </div>
          <p className="mt-3 text-[8.5px] leading-[1.5] text-[#b1b4be]">
            The Stacks series of products: Stacks: Landing Page Kit, Stacks: Portfolio Kit
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-[10px] bg-[#f6f7fb] p-3">
            <p className="text-[8.5px] text-[#444a58]">Main balance</p>
            <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.03em]" style={{ ...FONT, color: INK }}>
              $73,300
            </p>
          </div>
          <div className="rounded-[10px] bg-[#f6f7fb] p-3">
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

function Features() {
  return (
    <section className="pt-20 sm:pt-24">
      <Container className="space-y-20 sm:space-y-24">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="max-w-[420px]">
            <StatCard />
          </div>
          <FeatureText title={<>Everything is based on data not assumptions</>} />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 md:order-1">
            <FeatureText title={<>Analyze and track your income and expenditures</>} />
          </div>
          <div className="order-1 md:order-2 md:ml-auto md:max-w-[420px]">
            <BarCard />
          </div>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="max-w-[420px]">
            <BalanceCard />
          </div>
          <FeatureText title={<>Accuracy reliability without relying on assumptions.</>} />
        </div>

        <div className="h-px w-full bg-[#ececf1]" />
      </Container>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="pt-20 sm:pt-24">
      <Container>
        <div className="text-center">
          <h2
            className="text-[34px] font-semibold tracking-[-0.035em] sm:text-[44px]"
            style={{ ...FONT, color: INK }}
          >
            Get to know our clients
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[13px] leading-[1.7] text-[#5d6170]">{BODY}</p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <figure key={i} className="rounded-[14px] p-6 sm:p-7" style={{ background: t.bg }}>
              <Quote className="h-9 w-9" style={{ color: t.tone }} strokeWidth={1.4} />
              <blockquote className="mt-7 text-[12.5px] leading-[1.65] text-[#2c3140]">
                The Stacks series of products: Stacks: Landing Page Kit, Stacks: Portfolio Kit, Stacks: eCommerce
                Kit. “Stacks is a production-ready library of stackable content of {BRAND_COPY}.
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span
                  className="h-9 w-9 shrink-0 rounded-full border-2 border-white"
                  style={{ background: t.avatar }}
                />
                <span>
                  <span className="block text-[11.5px] font-semibold" style={{ color: INK }}>
                    Richards Hawkins
                  </span>
                  <span className="block text-[9.5px] text-[#9a9eab]">Marketing Manager of {BRAND_COPY}.</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Cta() {
  return (
    <section className="pt-20 sm:pt-28">
      <Container>
        <div className="relative overflow-hidden rounded-[18px] px-6 py-16 text-center sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#fff6ef]">
            <div className="absolute -left-10 top-4 h-[220px] w-[300px] rounded-full bg-[#fde2b8] opacity-80 blur-[70px]" />
            <div className="absolute left-[22%] top-0 h-[200px] w-[260px] rounded-full bg-[#e9f5c4] opacity-70 blur-[70px]" />
            <div className="absolute right-[10%] bottom-0 h-[220px] w-[320px] rounded-full bg-[#ffc4de] opacity-80 blur-[70px]" />
            <div className="absolute -right-10 top-6 h-[220px] w-[280px] rounded-full bg-[#fdd7ee] opacity-70 blur-[70px]" />
          </div>

          <div className="relative">
            <h2
              className="mx-auto max-w-[560px] text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]"
              style={{ ...FONT, color: INK }}
            >
              Collaborate
              <InlineIcon>
                <Coins className="text-[#8aa34a]" />
              </InlineIcon>
              with your team
              <InlineIcon>
                <Handshake className="text-[#e0a24a]" />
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
  return (
    <footer className="pb-8 pt-16 sm:pt-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-16">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLS.map((col) => (
              <div key={col.title}>
                <p className="text-[12.5px] font-semibold" style={{ ...FONT, color: INK }}>
                  {col.title}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a
                        href={l === "Faqs" ? "/faq" : l === "Pricing" ? "/pricing" : "#"}
                        className="text-[11px] text-[#9a9eab] transition-colors hover:text-[#1c2233]"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <form className="w-full" onSubmit={(e) => e.preventDefault()}>
            <p className="text-[12.5px] font-semibold" style={{ ...FONT, color: INK }}>
              Subscribe our newsletter
            </p>
            <input
              type="email"
              placeholder="Enter your email address"
              aria-label="Email address"
              className="mt-3 h-[40px] w-full rounded-[8px] border border-[#e6e4ee] bg-white px-3 text-[11px] outline-none placeholder:text-[#b6b9c3] focus:border-[#0a1020]"
            />
            <button
              type="submit"
              className="mt-2.5 h-[40px] w-full rounded-[8px] text-[12px] font-semibold text-white"
              style={{ background: INK }}
            >
              Subscribe Now
            </button>
          </form>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#ececf1] pt-6 text-[10.5px] text-[#9a9eab]">
          <div className="flex gap-6">
            <a href="/privacy" className="hover:text-[#1c2233]">
              Privacy Policy
            </a>
            <a href="/tos" className="hover:text-[#1c2233]">
              Terms &amp; Conditions
            </a>
          </div>
          <span>© {BRAND_COPY}. 2024</span>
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
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
    let raf = 0;
    let blur = 0;

    const frame = (time: number) => {
      lenis.raf(time);
      // vitesse lissée -> flou vertical, plafonné
      const goal = Math.min(Math.abs(lenis.velocity) * 0.16, 3.2);
      blur += (goal - blur) * 0.2;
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
      <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70 to-transparent" />
    </div>
  );
}

export default function Landing() {
  const mainRef = useRef<HTMLElement>(null);
  useSmoothScroll(mainRef);

  return (
    <>
      <main ref={mainRef} className="bg-white will-change-[filter]" style={FONT}>
        <Hero />
        <Services />
        <Intro />
        <Features />
        <Testimonials />
        <Cta />
        <Footer />
      </main>
      <BottomFade />
    </>
  );
}
