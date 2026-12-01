import type { ReactNode } from "react";
import { ArrowRight, CalendarDays, Clock, PenLine, Sparkles } from "lucide-react";
import { CHANNELS, type ChannelKey } from "../data/channelConfig";
import { Footer, Nav } from "./Landing";

const INK = "#111111";
const ART_W = 440;
const ART_H = 990;
const LINE_X = 220;

function ChannelGlyph({ name, size = 16 }: { name: ChannelKey; size?: number }) {
  const channel = CHANNELS.find((c) => c.key === name);
  if (!channel) return null;
  const Icon = channel.icon;
  return <Icon size={size} className="shrink-0" mono="black" />;
}

function Node({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <span
      className="absolute z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] border-[#111] bg-white"
      style={{ left: x - 15, top: y - 15 }}
    >
      {children}
    </span>
  );
}

function Bubble({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <span
      className="absolute z-10 rounded-[9px] border-[1.5px] border-[#111] bg-[#ecece8] px-2.5 py-[3px] text-[11px] font-medium leading-4 text-[#111]"
      style={{ left: x, top: y }}
    >
      {children}
    </span>
  );
}

function Card({
  className = "",
  style,
  children,
}: {
  className?: string;
  style: { left: number; top: number; width: number };
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute z-10 rounded-[10px] border-[1.5px] border-[#111] bg-white shadow-[0_8px_16px_-8px_rgba(17,17,17,0.22)] ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function CheckRow({ done, children }: { done?: boolean; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span
        className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border ${
          done ? "border-[#2f8f4e] text-[#2f8f4e]" : "border-[#c9c9c5] bg-[#f1f1ef]"
        }`}
      >
        {done && (
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m2.5 6.2 2.2 2.2 4.8-4.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={done ? "font-semibold text-[#111]" : "text-[#6b6f7b]"}>{children}</span>
    </li>
  );
}

function Art() {
  return (
    <div className="relative" style={{ width: ART_W, height: ART_H }}>
      <svg
        aria-hidden
        className="absolute inset-0"
        width={ART_W}
        height={ART_H}
        viewBox={`0 0 ${ART_W} ${ART_H}`}
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Fil d'entrée, puis pelote */}
        <path d="M220 0 V40 C220 72 240 82 236 112 C233 136 218 142 222 160 C120 150 90 260 150 300 C210 340 330 330 322 250 C314 170 190 150 150 220 C110 290 200 350 270 320 C340 290 310 190 240 200 C170 210 160 300 230 290 C290 282 270 215 220 238 C190 255 215 300 224 346" />
        {/* Fil qui descend et sort à droite */}
        <path d={`M224 346 V ${ART_H - 62} Q ${LINE_X + 4} ${ART_H - 20} 270 ${ART_H - 20} H ${ART_W}`} />
        {/* Branches vers les cartes */}
        <path d="M120 568 H78 Q62 568 62 584 V700" />
        <path d="M320 568 H380 Q402 568 402 590 V634 Q402 656 380 656 H350" />
        <path d="M250 684 V700 Q250 716 266 716 H274 Q290 716 290 734 V800" />
      </svg>

      <Node x={222} y={172}>
        <ChannelGlyph name="instagram" />
      </Node>
      <Node x={126} y={244}>
        <PenLine className="h-3.5 w-3.5 text-[#d9534f]" strokeWidth={1.8} />
      </Node>
      <Node x={152} y={300}>
        <ChannelGlyph name="tiktok" />
      </Node>
      <Node x={298} y={272}>
        <Clock className="h-3.5 w-3.5 text-[#c98a00]" strokeWidth={1.8} />
      </Node>
      <Node x={326} y={296}>
        <Sparkles className="h-3.5 w-3.5 text-[#7a5cd6]" strokeWidth={1.8} />
      </Node>
      <Node x={226} y={346}>
        <CalendarDays className="h-3.5 w-3.5 text-[#2f8f4e]" strokeWidth={1.8} />
      </Node>
      <Bubble x={300} y={206}>Planning</Bubble>
      <Bubble x={36} y={322}>Publishing</Bubble>

      <Card style={{ left: 120, top: 540, width: 200 }} className="flex items-center gap-2.5 px-3 py-2.5">
        <CalendarDays className="h-[22px] w-[22px] shrink-0 text-[#2f8f4e]" strokeWidth={1.6} />
        <p className="text-[11px] leading-[14px] text-[#111]">
          3 posts scheduled
          <br />
          this week
        </p>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-md border border-[#111]/20 bg-white">
          <ChannelGlyph name="instagram" size={15} />
        </span>
      </Card>

      <Card style={{ left: 150, top: 628, width: 200 }} className="px-3 py-2.5">
        <p className="text-[10px] font-semibold leading-[13px] text-[#111]">Best time to post</p>
        <p className="mt-0.5 text-[11px] leading-[14px] text-[#5d6170]">Tuesday around 6:30 pm, based on your last 28 posts</p>
      </Card>

      <Card style={{ left: 0, top: 700, width: 150 }} className="px-3 py-2.5">
        <p className="text-[11px] leading-[14px] text-[#111]">This week&rsquo;s plan:</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-[9.5px] leading-3">
          <CheckRow done>Reel scheduled</CheckRow>
          <CheckRow>Carousel draft</CheckRow>
          <CheckRow>Pin batch</CheckRow>
        </ul>
      </Card>

      <Card style={{ left: 170, top: 800, width: 270 }} className="px-3.5 pb-3 pt-4">
        <span className="absolute -top-3 right-3 rounded-full border-[1.5px] border-[#2f8f4e] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#2f8f4e]">
          +11% reach vs last week
        </span>
        <div className="flex items-center gap-2.5">
          <img src="/images/icon.png" alt="" className="h-6 w-6 shrink-0 object-contain" />
          <div>
            <p className="text-[12px] font-semibold leading-4 text-[#111]">41 posts published this week</p>
            <p className="mt-0.5 text-[9.5px] leading-3 text-[#6b6f7b]">across Instagram, TikTok and Pinterest</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function HowWeWork() {
  return (
    <>
      <Nav />
      <main className="bg-white font-display text-[#111]">
        <div className="mx-auto w-full max-w-[1040px] px-5 pt-[76px] sm:px-6">
          <div className="relative md:h-[1010px]">
            <h1 className="pt-16 text-[44px] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[56px] md:absolute md:left-0 md:top-[150px] md:max-w-[500px] md:pt-0 md:text-[60px]">
              Our scheduling tools help growing teams turn this&hellip;
            </h1>

            <div className="mt-16 md:absolute md:left-0 md:top-[610px] md:mt-0 md:max-w-[340px]">
              <h2 className="text-[44px] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[56px] md:text-[60px]">
                &hellip;into this.
              </h2>
              <p className="mt-6 text-[13px] leading-[1.45] text-[#111]">
                Stone brings drafting, scheduling and analytics into one workspace, so a week of posts is planned in
                one sitting and published without anyone watching the clock.
              </p>
              <a
                href="/signup"
                className="mt-6 inline-flex items-center gap-2 border-b border-[#2563eb] pb-0.5 text-[11px] text-[#2563eb]"
              >
                Get started
                <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
              </a>
            </div>

            <div className="mt-14 flex justify-center overflow-hidden md:absolute md:right-0 md:top-0 md:mt-0 md:block md:overflow-visible">
              <div className="origin-top scale-[0.72] max-md:-mb-[270px] md:scale-100" style={{ width: ART_W }}>
                <Art />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    </>
  );
}
