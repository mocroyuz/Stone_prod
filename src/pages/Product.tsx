import type { ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import WarpGrid, { type WarpItem } from "../components/product/WarpGrid";
import {
  CalendarScene,
  ComposeScene,
  Glyph,
  HeroHub,
  IdeasScene,
  InboxScene,
  InsightsScene,
} from "../components/product/scenes";
import { CHANNELS } from "../data/channelConfig";
import { Footer, Nav } from "./Landing";

const INK = "#111111";

/* ============================================================
   CONTENU
============================================================ */

type Feature = {
  id: string;
  label: string;
  title: string;
  text: string;
  points: string[];
  scene: () => ReactNode;
};

const FEATURES: Feature[] = [
  {
    id: "ideas",
    label: "Ideas",
    title: "Catch every idea before it gets lost.",
    text: "Drop ideas on a shared board the moment they come up, then move them from to do to ready as they take shape.",
    points: ["Board and gallery views", "Your own colour-coded tags", "Turn an idea into a post in one click"],
    scene: IdeasScene,
  },
  {
    id: "create",
    label: "Create",
    title: "Write once, adapt it for every channel.",
    text: "Draft a post, add your media and tailor the caption for each network without copying it from tab to tab.",
    points: ["Per-channel captions and settings", "Import from Canva, Dropbox and Google Drive", "Schedule in your own time zone"],
    scene: ComposeScene,
  },
  {
    id: "calendar",
    label: "Calendar",
    title: "See the whole week at a glance.",
    text: "Every scheduled post sits on one calendar. Drag a post to another slot and Stone moves it for you.",
    points: ["Week and month views", "Drag and drop to reschedule", "Every channel in one place"],
    scene: CalendarScene,
  },
  {
    id: "community",
    label: "Community",
    title: "Answer your audience without switching apps.",
    text: "Comments arrive in one inbox. Read them, reply from Stone and keep track of what has been answered.",
    points: ["One inbox for comments", "Reply directly from Stone", "Mark everything as read"],
    scene: InboxScene,
  },
  {
    id: "insights",
    label: "Insights",
    title: "Know what works, and when to post it.",
    text: "Reach, engagement and growth in one view, with the best time to post worked out from your own results.",
    points: ["Reach and engagement trends", "Best time to post", "Top posts worth recycling"],
    scene: InsightsScene,
  },
];

const SCREENS: WarpItem[] = [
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
];

/* ============================================================
   BRIQUES
============================================================ */

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1040px] px-5 sm:px-6 ${className}`}>{children}</div>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-[9px] border-[1.5px] border-[#111] bg-[#ecece8] px-2.5 py-[3px] text-[11px] font-medium leading-4">
      {children}
    </span>
  );
}

function PillLink({ href, children, variant = "solid" }: { href: string; children: ReactNode; variant?: "solid" | "ghost" }) {
  const base = "inline-flex h-10 items-center gap-2 rounded-full px-7 text-[12.5px] font-semibold transition-transform hover:-translate-y-0.5";
  return variant === "solid" ? (
    <a href={href} className={`${base} text-white`} style={{ background: INK }}>
      {children}
    </a>
  ) : (
    <a href={href} className={`${base} border-[1.5px] border-[#111] bg-white text-[#111]`}>
      {children}
    </a>
  );
}

/* ============================================================
   SECTIONS
============================================================ */

function Hero() {
  return (
    <section className="pb-16 pt-16 sm:pb-24 md:pt-24">
      <Container className="grid items-center gap-14 md:grid-cols-[1.05fr_1fr]">
        <div>
          <Eyebrow>Product</Eyebrow>
          <h1 className="mt-6 text-[44px] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[56px] md:text-[60px]">
            One workspace for every post you publish.
          </h1>
          <p className="mt-6 max-w-[440px] text-[15px] leading-[1.55] text-[#3d4150]">
            Collect ideas, write and schedule posts, answer comments and read your results — across all your
            channels, from Stone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PillLink href="/signup">Get started</PillLink>
            <PillLink href="/pricing" variant="ghost">
              See pricing
            </PillLink>
          </div>
        </div>
        <HeroHub />
      </Container>
    </section>
  );
}

function FeatureIndex() {
  return (
    <nav aria-label="Product features" className="border-y border-[#e0e0dd]">
      <Container>
        <ul className="-mx-2 flex gap-1 overflow-x-auto py-3 [scrollbar-width:none]">
          {FEATURES.map((f, i) => (
            <li key={f.id} className="shrink-0">
              <a
                href={`#${f.id}`}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#3d4150] transition-colors hover:bg-black/[0.04] hover:text-[#111]"
              >
                <span className="text-[11px] tabular-nums text-[#8a8f9c]">{String(i + 1).padStart(2, "0")}</span>
                {f.label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}

function FeatureSection({ feature, index }: { feature: Feature; index: number }) {
  const Scene = feature.scene;
  const flip = index % 2 === 1;
  return (
    <section id={feature.id} className="scroll-mt-24 py-16 sm:py-24">
      <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className={flip ? "md:order-2" : ""}>
          <p className="text-[12px] font-medium text-[#8a8f9c]">
            <span className="tabular-nums">{String(index + 1).padStart(2, "0")}</span>
            <span className="mx-2">—</span>
            {feature.label}
          </p>
          <h2 className="mt-4 text-[32px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
            {feature.title}
          </h2>
          <p className="mt-5 max-w-[420px] text-[14px] leading-[1.6] text-[#3d4150]">{feature.text}</p>
          <ul className="mt-6 flex flex-col gap-2.5">
            {feature.points.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-[13px] text-[#111]">
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#111]">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className={flip ? "md:order-1" : ""}>
          <Scene />
        </div>
      </Container>
    </section>
  );
}

function Channels() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <h2 className="max-w-[560px] text-[32px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
          Publish where your audience already is.
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {CHANNELS.map(({ key, name, subtitle }) => {
            const soon = subtitle.includes("Bientôt");
            return (
              <li
                key={key}
                className={`flex items-center gap-3 rounded-[12px] border-[1.5px] px-3.5 py-3 ${
                  soon ? "border-[#e0e0dd] text-[#6b6f7b]" : "border-[#111] bg-white"
                }`}
              >
                <span className={soon ? "opacity-50" : ""}>
                  <Glyph name={key} size={20} />
                </span>
                <span className="min-w-0 truncate text-[13px] font-medium">{name}</span>
                {soon && (
                  <span className="ml-auto shrink-0 rounded-full bg-black/[0.06] px-2 py-0.5 text-[10px] font-medium">
                    Soon
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

function Screens() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <h2 className="max-w-[560px] text-[32px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
          And the details that keep a team organised.
        </h2>
        <div className="mt-10">
          <WarpGrid items={SCREENS} warp={1} aspect={3 / 2} />
        </div>
      </Container>
    </section>
  );
}

function Cta() {
  return (
    <section className="pt-8">
      <Container>
        <div className="rounded-[20px] px-6 py-14 text-center text-white sm:px-12 sm:py-20" style={{ background: INK }}>
          <h2 className="mx-auto max-w-[560px] text-[32px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
            Plan a week of posts in one sitting.
          </h2>
          <p className="mx-auto mt-5 max-w-[420px] text-[14px] leading-[1.6] text-white/70">
            Start for free and connect your first channel in a couple of minutes.
          </p>
          <a
            href="/signup"
            className="mt-8 inline-flex h-10 items-center gap-2 rounded-full bg-white px-7 text-[12.5px] font-semibold text-[#111] transition-transform hover:-translate-y-0.5"
          >
            Get started <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </section>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function Product() {
  return (
    <>
      <Nav />
      <main className="bg-white pt-[76px] font-display text-[#111]">
        <Hero />
        <FeatureIndex />
        {FEATURES.map((feature, index) => (
          <FeatureSection key={feature.id} feature={feature} index={index} />
        ))}
        <Channels />
        <Screens />
        <Cta />
        <Footer />
      </main>
    </>
  );
}
