import { useRef, useState, type KeyboardEvent } from "react";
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
import { Footer, Nav } from "./Landing";

const INK = "#111111";

const LIVE: ChannelKey[] = ["instagram", "facebook", "threads", "youtube", "tiktok", "pinterest"];
const SOON: ChannelKey[] = ["linkedin", "x", "bluesky", "mastodon", "google_business", "reddit"];

const TABS = [
  {
    id: "ideas",
    label: "Ideas",
    image: "/images/product/ideas.webp",
    alt: "Stone's Create page: ideas on a board, grouped as To Do, In Progress and Ready, with tags",
    title: "Keep every idea until it becomes a post.",
    body: "Drop in a note, a reference image or a half-written hook, then move it along a board as it gets closer to ready.",
    points: ["Board or gallery view", "Groups and tags you define yourself", "Templates for the formats you reuse"],
  },
  {
    id: "compose",
    label: "Compose",
    image: "/images/product/composer.webp",
    alt: "Stone's post editor with Instagram, TikTok and YouTube Shorts selected, one text, one image and a live preview",
    title: "Write once, adjust per channel.",
    body: "Pick the channels, write the post, add media. Each channel follows your text until you edit it, and the preview shows how it will look.",
    points: [
      "Per-channel text and live preview",
      "Channel options such as the YouTube Shorts title or TikTok comment, duet and stitch settings",
      "Media from your computer, Dropbox, Google Drive or Google Photos",
    ],
  },
  {
    id: "calendar",
    label: "Calendar",
    image: "/images/product/calendar.webp",
    alt: "Stone's week calendar with scheduled posts across Instagram, TikTok, YouTube Shorts, Pinterest and Threads",
    title: "See the whole week, move anything.",
    body: "Every scheduled and published post sits on one calendar, whatever the channel. Drag a post to another slot when the plan changes.",
    points: ["3-day, week and month views", "Show or hide posts by tag", "Switch time zone when your audience is elsewhere"],
  },
  {
    id: "inbox",
    label: "Inbox",
    image: "/images/product/inbox.webp",
    alt: "Stone's Community page: comments grouped by post, with unread markers and an answered thread",
    title: "Answer comments without opening each channel.",
    body: "Comments are grouped by post. Unread ones stay marked until you deal with them, and you can reply in place.",
    points: [
      "Mark as read or unread, or clear everything at once",
      "Reply with Ctrl/⌘ + Enter",
      "Comments load from YouTube today, other channels follow",
    ],
  },
  {
    id: "insights",
    label: "Insights",
    image: "/images/product/insights.webp",
    alt: "Stone's Insights page: followers, reactions and comments, day-by-day trends and the best time to post",
    title: "Post when your audience is listening.",
    body: "See how each period compares with the last, which days perform, and the hour your audience is most active.",
    points: [
      "Best time to post, with one click to schedule there",
      "Compare with the previous period",
      "Live YouTube data today, other networks follow",
    ],
  },
];

function Glyph({ name, size = 18 }: { name: ChannelKey; size?: number }) {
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

function PrimaryButton({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="inline-flex h-10 items-center rounded-full px-7 text-[12.5px] font-semibold text-white"
      style={{ background: INK }}
    >
      {children}
    </a>
  );
}

function Hero() {
  return (
    <section className="mx-auto w-full max-w-[1040px] px-5 pt-[132px] sm:px-6 sm:pt-[160px]">
      <h1 className="max-w-[820px] text-[44px] font-medium leading-[1.03] tracking-[-0.04em] sm:text-[68px]">
        Plan it, post it, answer it.<br className="hidden sm:block" /> In one place.
      </h1>
      <p className="mt-6 max-w-[520px] text-[15px] leading-[1.55] text-[#3d4150]">
        Stone is where you keep ideas, write posts, schedule them across your channels, read the comments and see
        what worked.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <PrimaryButton href="/signup">Get started</PrimaryButton>
        <a
          href="/pricing"
          className="inline-flex h-10 items-center rounded-full border-[1.5px] border-[#111] px-7 text-[12.5px] font-semibold"
        >
          See pricing
        </a>
      </div>
    </section>
  );
}

function Showcase() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[active];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (active + (event.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <section className="mx-auto w-full max-w-[1040px] px-5 pb-20 pt-14 sm:px-6 sm:pb-28">
      <div
        role="tablist"
        aria-label="Stone features"
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-[#e0e0dd]"
      >
        {TABS.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${item.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`-mb-px shrink-0 border-b-2 px-4 pb-3 pt-2 text-[14px] font-medium transition-colors ${
              i === active ? "border-[#111] text-[#111]" : "border-transparent text-[#6b6f7b] hover:text-[#111]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto rounded-[14px] border border-[#e0e0dd] bg-[#f5f4f1] shadow-[0_24px_48px_-24px_rgba(17,17,17,0.25)]">
        <div className="min-w-[760px]">
          {TABS.map((item, i) => (
            <div
              key={item.id}
              role="tabpanel"
              id={`panel-${item.id}`}
              aria-labelledby={`tab-${item.id}`}
              hidden={i !== active}
            >
              <img
                src={item.image}
                alt={item.alt}
                width={2880}
                height={2120}
                loading={i === 0 ? "eager" : "lazy"}
                className="block h-auto w-full"
              />
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[11px] text-[#6b6f7b] md:hidden">Scroll sideways to see the full screen.</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-16" aria-live="polite">
        <div>
          <h2 className="text-[28px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[36px]">{tab.title}</h2>
          <p className="mt-4 max-w-[440px] text-[14px] leading-[1.6] text-[#3d4150]">{tab.body}</p>
        </div>
        <ul className="flex flex-col gap-3 md:pt-2">
          {tab.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-[13px] leading-[1.45]">
              <Check className="mt-[2px] h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-10 text-[11px] text-[#6b6f7b]">Screens show sample data.</p>
    </section>
  );
}

function Connections() {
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
    <section className="border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <h2 className="max-w-[560px] text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
          Works with the channels and tools you already use.
        </h2>

        <div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div>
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

          <div>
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
  const plans = [
    { name: "Starter", price: "€19", detail: "3 channels, 10 posts per channel, basic insights" },
    { name: "Pro", price: "€49", detail: "All channels, unlimited posts, advanced insights" },
    { name: "Enterprise", price: "€99", detail: "Custom channel limits, priority support" },
  ];
  return (
    <section className="border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-[460px] text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
            Start with three channels.
          </h2>
          <PrimaryButton href="/signup">Get started</PrimaryButton>
        </div>
        <ul className="mt-10 divide-y divide-[#e0e0dd] border-y border-[#e0e0dd]">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className="grid grid-cols-[110px_1fr] items-baseline gap-x-4 gap-y-1 py-5 sm:grid-cols-[160px_110px_1fr]"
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
        <p className="mt-4 text-[12px] text-[#6b6f7b]">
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
        <Showcase />
        <Connections />
        <Plans />
        <Footer />
      </main>
    </>
  );
}
