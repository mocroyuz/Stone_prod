import type { ReactNode } from "react";
import { CalendarDays, Check, Lightbulb, MessageSquare, TrendingUp, PenLine } from "lucide-react";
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
import { BestTimePreview, Footer, Nav, TrendsPreview } from "./Landing";

const INK = "#111111";

const STEPS = [
  { id: "ideas", label: "Ideas", Icon: Lightbulb },
  { id: "compose", label: "Compose", Icon: PenLine },
  { id: "calendar", label: "Calendar", Icon: CalendarDays },
  { id: "inbox", label: "Inbox", Icon: MessageSquare },
  { id: "insights", label: "Insights", Icon: TrendingUp },
];

const LIVE: ChannelKey[] = ["instagram", "facebook", "threads", "youtube", "tiktok", "pinterest"];
const SOON: ChannelKey[] = ["linkedin", "x", "bluesky", "mastodon", "google_business", "reddit"];

const FRAME =
  "rounded-[10px] border-[1.5px] border-[#111] bg-white shadow-[0_8px_16px_-8px_rgba(17,17,17,0.22)]";

function Glyph({ name, size = 16 }: { name: ChannelKey; size?: number }) {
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

function Chip({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium leading-4 ${
        muted ? "border-[#d6d6d3] text-[#6b6f7b]" : "border-[#111] text-[#111]"
      }`}
    >
      {children}
    </span>
  );
}

function Section({
  id,
  index,
  title,
  body,
  points,
  flip,
  children,
}: {
  id: string;
  index: string;
  title: string;
  body: string;
  points: string[];
  flip?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-[1040px] items-center gap-10 px-5 sm:px-6 md:grid-cols-2 md:gap-16">
        <div className={flip ? "md:order-2" : ""}>
          <p className="text-[12px] font-medium text-[#6b6f7b]">{index}</p>
          <h2 className="mt-3 text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">{title}</h2>
          <p className="mt-5 max-w-[440px] text-[14px] leading-[1.6] text-[#3d4150]">{body}</p>
          <ul className="mt-6 flex max-w-[440px] flex-col gap-2.5">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-[#111]">
                <Check className="mt-[2px] h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className={`min-w-0 ${flip ? "md:order-1" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

function IdeasMock() {
  const groups = [
    {
      name: "Launch week",
      ideas: [
        { text: "Studio tour, one continuous take", tags: ["Video"] },
        { text: "Answer: how do I move a scheduled post?", tags: ["Tips", "Video"] },
      ],
    },
    {
      name: "Unassigned",
      ideas: [{ text: "Packaging before and after", tags: ["Behind the scenes"] }],
    },
  ];
  return (
    <div className={`${FRAME} p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Ideas</p>
        <div className="flex gap-1.5">
          <Chip muted>Templates</Chip>
          <Chip muted>Tags</Chip>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-4">
        {groups.map((group) => (
          <div key={group.name}>
            <p className="text-[11px] font-medium text-[#6b6f7b]">{group.name}</p>
            <ul className="mt-2 flex flex-col gap-2">
              {group.ideas.map((idea) => (
                <li key={idea.text} className="rounded-lg border border-[#d6d6d3] px-3 py-2.5">
                  <p className="text-[12px] leading-4">{idea.text}</p>
                  <div className="mt-2 flex gap-1.5">
                    {idea.tags.map((tag) => (
                      <Chip key={tag} muted>
                        {tag}
                      </Chip>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComposeMock() {
  const selected: ChannelKey[] = ["instagram", "tiktok", "youtube"];
  return (
    <div className={`${FRAME} p-4`}>
      <div className="flex items-center gap-2">
        {[...selected, "pinterest" as ChannelKey].map((key) => (
          <span
            key={key}
            className={`flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] ${
              selected.includes(key) ? "border-[#111]" : "border-[#d6d6d3] opacity-50"
            }`}
          >
            <Glyph name={key} />
          </span>
        ))}
      </div>
      <div className="mt-4 rounded-lg border border-[#d6d6d3] p-3">
        <p className="text-[12px] leading-[1.5]">
          Three things we changed in the studio this month, and the one we&rsquo;d undo.
        </p>
        <div className="mt-3 flex gap-2">
          <span className="h-14 w-14 rounded-md bg-[#ecece8]" />
          <span className="h-14 w-14 rounded-md bg-[#ecece8]" />
          <span className="flex h-14 w-14 items-center justify-center rounded-md border border-dashed border-[#c9c9c5] text-[18px] text-[#9a9ea9]">
            +
          </span>
        </div>
        <p className="mt-3 text-[10px] text-[#6b6f7b]">Add from Dropbox, Google Drive or Google Photos</p>
      </div>
      <div className="mt-3 flex flex-col gap-2 text-[11px]">
        <div className="flex items-center justify-between rounded-lg border border-[#d6d6d3] px-3 py-2">
          <span className="flex items-center gap-2">
            <Glyph name="youtube" size={14} />
            YouTube Shorts · title
          </span>
          <Chip>Customized</Chip>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-[#d6d6d3] px-3 py-2">
          <span className="flex items-center gap-2">
            <Glyph name="tiktok" size={14} />
            TikTok · comments, duets, stitches
          </span>
          <Chip muted>Follows text</Chip>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] text-[#6b6f7b]">Tue, 6:30 pm · Europe/Paris</p>
        <span className="inline-flex h-8 items-center rounded-full px-4 text-[11px] font-semibold text-white" style={{ background: INK }}>
          Schedule
        </span>
      </div>
    </div>
  );
}

function CalendarMock() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const posts: Record<string, { channel: ChannelKey; title: string }[]> = {
    Mon: [{ channel: "instagram", title: "Studio tour" }],
    Tue: [
      { channel: "tiktok", title: "Packaging" },
      { channel: "pinterest", title: "Moodboard" },
    ],
    Wed: [],
    Thu: [{ channel: "youtube", title: "Process" }],
    Fri: [{ channel: "threads", title: "Weekly recap" }],
  };
  return (
    <div className={`${FRAME} p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">This week</p>
        <div className="flex gap-1.5">
          <Chip muted>3 days</Chip>
          <Chip>Week</Chip>
          <Chip muted>Month</Chip>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {days.map((day) => (
          <div key={day} className="min-h-[210px] rounded-lg border border-[#e0e0dd] p-1.5">
            <p className="px-1 text-[10px] font-medium text-[#6b6f7b]">{day}</p>
            <div className="mt-2 flex flex-col gap-1.5">
              {posts[day].map((post) => (
                <div key={post.title} className="rounded-md border border-[#d6d6d3] bg-[#fafaf9] p-1.5">
                  <Glyph name={post.channel} size={12} />
                  <p className="mt-1 text-[10px] leading-3">{post.title}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InboxMock() {
  const comments = [
    { name: "Maya R.", text: "Is the second take the one you end up keeping?", unread: true },
    { name: "Julien B.", text: "Saved this for our own launch, thank you.", unread: true },
    { name: "Sana K.", text: "Which camera did you use?", unread: false },
  ];
  return (
    <div className={`${FRAME} p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold">Comments</p>
        <Chip muted>Mark all as read</Chip>
      </div>
      <ul className="mt-4 flex flex-col">
        {comments.map((comment) => (
          <li key={comment.name} className="flex gap-3 border-t border-[#e0e0dd] py-3 first:border-t-0 first:pt-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ecece8] text-[10px] font-semibold">
              {comment.name[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[11px] font-semibold">
                {comment.name}
                {comment.unread && <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />}
              </p>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-[#3d4150]">{comment.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 rounded-lg border border-[#d6d6d3] px-3 py-2.5 text-[11px] text-[#9a9ea9]">Reply to Maya…</div>
      <p className="mt-2 text-[10px] text-[#6b6f7b]">Ctrl/⌘ + Enter to send</p>
    </div>
  );
}

function InsightsSection() {
  return (
    <section id="insights" className="scroll-mt-24 border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <p className="text-[12px] font-medium text-[#6b6f7b]">05</p>
            <h2 className="mt-3 text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
              Know when to post, and what worked.
            </h2>
            <p className="mt-5 max-w-[440px] text-[14px] leading-[1.6] text-[#3d4150]">
              Insights shows when your audience is most active and how each period compares with the last, so the next
              post is a decision rather than a guess.
            </p>
          </div>
          <ul className="flex max-w-[440px] flex-col gap-2.5 md:pt-9">
            {[
              "Best time to post, by day and hour, with one click to schedule there",
              "Followers, reactions, comments and engagement over 7 days, 30 days or a custom range",
              "Posts worth recycling, with a duplicate button",
              "Live YouTube data today; other networks follow as their APIs connect",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13px] leading-[1.45]">
                <Check className="mt-[2px] h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-12 flex flex-col gap-6">
          <div className={`${FRAME} overflow-hidden`}>
            <BestTimePreview />
          </div>
          <div className={`${FRAME} overflow-hidden`}>
            <TrendsPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

function Hero() {
  return (
    <section className="mx-auto w-full max-w-[1040px] px-5 pb-16 pt-[140px] sm:px-6 sm:pt-[170px]">
      <h1 className="max-w-[780px] text-[44px] font-medium leading-[1.03] tracking-[-0.04em] sm:text-[68px]">
        Everything between an idea and a published post.
      </h1>
      <p className="mt-6 max-w-[520px] text-[15px] leading-[1.55] text-[#3d4150]">
        Stone is a workspace for planning, writing, scheduling and measuring social content, on Instagram, TikTok,
        YouTube Shorts, Pinterest, Threads and Facebook.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="/signup"
          className="inline-flex h-10 items-center rounded-full px-7 text-[12.5px] font-semibold text-white"
          style={{ background: INK }}
        >
          Get started
        </a>
        <a
          href="/pricing"
          className="inline-flex h-10 items-center rounded-full border-[1.5px] border-[#111] px-7 text-[12.5px] font-semibold"
        >
          See pricing
        </a>
      </div>

      <ol className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STEPS.map(({ id, label, Icon }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="flex h-full flex-col gap-6 rounded-[10px] border-[1.5px] border-[#111] bg-white p-3.5 transition-colors hover:bg-[#fafaf9]"
            >
              <span className="flex items-center justify-between">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                <span className="text-[11px] text-[#6b6f7b]">0{i + 1}</span>
              </span>
              <span className="text-[13px] font-semibold">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Connections() {
  const connected = [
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
  return (
    <section id="connections" className="scroll-mt-24 border-t border-[#e0e0dd] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6">
        <p className="text-[12px] font-medium text-[#6b6f7b]">06</p>
        <h2 className="mt-3 max-w-[560px] text-[34px] font-medium leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
          Connects to where your content already lives.
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className={`${FRAME} p-5`}>
            <p className="text-[13px] font-semibold">Channels</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {LIVE.map((key) => (
                <li key={key} className="flex items-center gap-2.5 text-[12.5px]">
                  <Glyph name={key} size={18} />
                  {CHANNELS.find((c) => c.key === key)?.name}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-[#e0e0dd] pt-4 text-[11px] font-medium text-[#6b6f7b]">Coming next</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[#6b6f7b]">
              {SOON.map((key) => (
                <li key={key} className="flex items-center gap-2.5 text-[12.5px]">
                  <Glyph name={key} size={18} />
                  {CHANNELS.find((c) => c.key === key)?.name}
                </li>
              ))}
            </ul>
          </div>

          <div className={`${FRAME} p-5`}>
            <p className="text-[13px] font-semibold">Import media from</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {connected.map(({ name, Icon }) => (
                <li key={name} className="flex items-center gap-2.5 text-[12.5px]">
                  <Icon className="h-[18px] w-[18px]" />
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-[#e0e0dd] pt-4 text-[11px] font-medium text-[#6b6f7b]">
              In progress: manage your content from your AI and automation tools
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[#6b6f7b]">
              {building.map(({ name, Icon }) => (
                <li key={name} className="flex items-center gap-2.5 text-[12.5px]">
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
          <a
            href="/signup"
            className="inline-flex h-10 w-fit items-center rounded-full px-7 text-[12.5px] font-semibold text-white"
            style={{ background: INK }}
          >
            Get started
          </a>
        </div>
        <ul className="mt-10 divide-y divide-[#e0e0dd] border-y border-[#e0e0dd]">
          {plans.map((plan) => (
            <li key={plan.name} className="grid grid-cols-[110px_1fr] items-baseline gap-x-4 gap-y-1 py-5 sm:grid-cols-[160px_110px_1fr]">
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
          Yearly billing saves 20%. <a href="/pricing" className="underline underline-offset-4">Full plan comparison</a>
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
        <Section
          id="ideas"
          index="01"
          title="Capture ideas before they disappear."
          body="Ideas live next to the posts they become. Sort them into groups, tag them, and keep your best structures as templates."
          points={[
            "Groups and tags, plus favorites for the ones you keep coming back to",
            "Templates for the formats you reuse",
                  ]}
        >
          <IdeasMock />
        </Section>
        <Section
          id="compose"
          index="02"
          title="Write once, adjust per channel."
          body="One text and one set of media go to every channel you pick. Each channel follows that text until you edit it, so only the differences need your attention."
          points={[
            "Per-channel text, with a live preview",
            "Channel options such as a YouTube Shorts title or TikTok comment, duet and stitch settings",
            "Import media from Dropbox, Google Drive or Google Photos, then crop, rotate and adjust brightness",
          ]}
          flip
        >
          <ComposeMock />
        </Section>
        <Section
          id="calendar"
          index="03"
          title="See the whole week at once."
          body="Every scheduled post sits on one calendar, whatever the channel. Move a post to another slot, add events around it, and switch time zones when your audience is elsewhere."
          points={[
            "3-day, week and month views",
            "Show or hide posts by tag",
            "Events alongside posts, with Google Calendar sync on the way",
          ]}
        >
          <CalendarMock />
        </Section>
        <Section
          id="inbox"
          index="04"
          title="Read and answer comments in one place."
          body="Comments are grouped by post, so you can reply without opening each channel. Unread ones are marked until you deal with them."
          points={[
            "Mark as read or unread, or clear everything at once",
            "Show only posts that have comments",
            "Auto-replies, in development. Comments currently load from YouTube; more channels follow",
          ]}
          flip
        >
          <InboxMock />
        </Section>
        <InsightsSection />
        <Connections />
        <Plans />
        <Footer />
      </main>
    </>
  );
}
