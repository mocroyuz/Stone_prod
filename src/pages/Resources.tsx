import { cn } from "@/utils/cn";
import { useRef, useState, useLayoutEffect, type ComponentType } from "react";
import {
  InstagramIcon,
  FacebookIcon,
  TikTokIcon,
  YouTubeIcon,
  PinterestIcon,
  ThreadsIcon,
  LinkedInIcon,
  XIcon,
  BlueskyIcon,
  MastodonIcon,
  GoogleBusinessIcon,
  RedditIcon,
  CanvaIcon,
  DropboxIcon,
  GoogleDriveIcon,
  GooglePhotosIcon,
  ClaudeIcon,
  ChatGPTIcon,
  NotionIcon,
  ZapierIcon,
  N8nIcon,
  RaycastIcon,
  GmailIcon,
  GoogleCalendarIcon,
} from "../components/IntegrationIcons";
import gsap from "gsap";
import { Nav } from "./Landing";

type IntegrationIcon = ComponentType<{ className?: string; size?: number }>;

interface MenuItem {
  num: string;
  name: string;
  clipId: string;
  Icon: IntegrationIcon;
}

const defaultItems: MenuItem[] = [
  { num: "01", name: "Instagram", clipId: "clip-original", Icon: InstagramIcon },
  { num: "02", name: "Facebook", clipId: "clip-hexagons", Icon: FacebookIcon },
  { num: "03", name: "TikTok", clipId: "clip-pixels", Icon: TikTokIcon },
  { num: "04", name: "YouTube Shorts", clipId: "clip-original", Icon: YouTubeIcon },
  { num: "05", name: "Pinterest", clipId: "clip-hexagons", Icon: PinterestIcon },
  { num: "06", name: "Threads", clipId: "clip-pixels", Icon: ThreadsIcon },
  { num: "07", name: "LinkedIn", clipId: "clip-original", Icon: LinkedInIcon },
  { num: "08", name: "X", clipId: "clip-hexagons", Icon: XIcon },
  { num: "09", name: "Bluesky", clipId: "clip-pixels", Icon: BlueskyIcon },
  { num: "10", name: "Mastodon", clipId: "clip-original", Icon: MastodonIcon },
  { num: "11", name: "Google Business Profile", clipId: "clip-hexagons", Icon: GoogleBusinessIcon },
  { num: "12", name: "Reddit", clipId: "clip-pixels", Icon: RedditIcon },
  { num: "13", name: "Canva", clipId: "clip-original", Icon: CanvaIcon },
  { num: "14", name: "Dropbox", clipId: "clip-hexagons", Icon: DropboxIcon },
  { num: "15", name: "Google Drive", clipId: "clip-pixels", Icon: GoogleDriveIcon },
  { num: "16", name: "Google Photos", clipId: "clip-original", Icon: GooglePhotosIcon },
  { num: "17", name: "Claude", clipId: "clip-hexagons", Icon: ClaudeIcon },
  { num: "18", name: "ChatGPT", clipId: "clip-pixels", Icon: ChatGPTIcon },
  { num: "19", name: "Notion", clipId: "clip-original", Icon: NotionIcon },
  { num: "20", name: "Zapier", clipId: "clip-hexagons", Icon: ZapierIcon },
  { num: "21", name: "n8n", clipId: "clip-pixels", Icon: N8nIcon },
  { num: "22", name: "Raycast", clipId: "clip-original", Icon: RaycastIcon },
  { num: "23", name: "Gmail", clipId: "clip-hexagons", Icon: GmailIcon },
  { num: "24", name: "Google Calendar", clipId: "clip-pixels", Icon: GoogleCalendarIcon },
];

export const Component = ({
  items = defaultItems,
  className
}: { items?: MenuItem[]; className?: string }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const mainGroupRef = useRef<SVGGElement>(null);
  const masterTl = useRef<gsap.core.Timeline | null>(null);

  const createLoop = (index: number) => {
    const item = items[index];
    const selector = `#${item.clipId} .path`;

    if (masterTl.current) masterTl.current.kill();

    if (mainGroupRef.current) mainGroupRef.current.setAttribute("clip-path", `url(#${item.clipId})`);

    gsap.set(selector, { scale: 0, transformOrigin: "50% 50%" });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });

    // 1. IN (Expo Out)
    tl.to(selector, {
      scale: 1,
      duration: 0.8,
      stagger: { amount: 0.4, from: "random" },
      ease: "expo.out",
    })
    // 2. IDLE (Sine Breath)
    .to(selector, {
      scale: 1.05,
      duration: 1.5,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
      stagger: { amount: 0.2, from: "center" }
    })
    // 3. OUT (Expo In)
    .to(selector, {
      scale: 0,
      duration: 0.6,
      stagger: { amount: 0.3, from: "edges" },
      ease: "expo.in",
    });

    masterTl.current = tl;
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      createLoop(0);
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const ActiveIcon = items[activeIndex]?.Icon;

  const handleItemHover = (index: number) => {
    if (index === activeIndex) return;
    setActiveIndex(index);
    createLoop(index);
  };

  return (
    <>
      <Nav />
      <div
        ref={containerRef}
        className={cn(
        "flex flex-col md:flex-row items-center justify-between min-h-screen w-full p-8 pt-28 md:p-24 overflow-hidden transition-colors duration-500",
        "bg-white dark:bg-[#050505]",
        className
      )}
    >

      {/* LEFT SIDE: HIGH CONTRAST MENU */}
      <div className="z-20 w-full md:w-1/2">
        <nav>
          <ul className="flex flex-col gap-14">
            {items.map((item, index) => (
              <li
                key={item.num}
                onMouseEnter={() => handleItemHover(index)}
                className="group cursor-pointer"
              >
                <div className="flex items-start gap-6">
                  {/* Numbers: Increased visibility for non-hover state */}
                  <span className={cn(
                    "text-3xl font-bold transition-all duration-500 mt-2",
                    activeIndex === index
                      ? "text-orange-500 scale-110"
                      : "text-zinc-400 dark:text-zinc-600"
                  )}>
                    {item.num}
                  </span>

                  {/* Main Text: Enhanced visibility logic */}
                  <div className="min-w-0">
                  <h2
                    className={cn(
                      "text-5xl md:text-6xl uppercase tracking-tighter leading-[0.85] text-transparent transition-all duration-700",
                      activeIndex === index
                        ? "opacity-100 translate-x-4 [-webkit-text-stroke:1.5px_#111111] dark:[-webkit-text-stroke:1.5px_#ffffff]"
                        : "opacity-40 translate-x-0 [-webkit-text-stroke:1.5px_#a1a1aa] dark:[-webkit-text-stroke:1.5px_#52525b]"
                    )}
                    style={{
                      fontFamily: '"Archivo Black", sans-serif',
                      fontWeight: 400,
                      WebkitTextFillColor: "transparent"
                    }}
                  >
                    {item.name}
                  </h2>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* RIGHT SIDE: SQUARE GRID (Sharp Squares) */}
      <div className="relative w-full md:w-1/2 flex justify-center items-center mt-16 md:mt-0 md:sticky md:top-28 md:self-start">
        <div className="absolute w-[120%] h-[120%] bg-orange-500/10 dark:bg-orange-600/5 blur-[120px] rounded-full transition-opacity duration-1000" />

        <svg viewBox="0 0 500 500" className="w-[100%] max-w-[500px] h-auto z-10 drop-shadow-xl dark:drop-shadow-[0_0_60px_rgba(0,0,0,0.8)]">
          <defs>
            <clipPath id="clip-original">
              <path className="path" d="M480.6,235H19.4c-6,0-10.8-4.9-10.8-10.8v-9.5c0-6,4.9-10.8,10.8-10.8h461.1c6,0,10.8,4.9,10.8,10.8v9.5C491.4,230.2,486.6,235,480.6,235z" />
              <path className="path" d="M483.1,362.4H16.9c-4.6,0-8.3-3.7-8.3-8.3v-1.8c0-4.6,3.7-8.3,8.3-8.3h466.1c4.6,0,8.3,3.7,8.3,8.3v1.8C491.4,358.7,487.7,362.4,483.1,362.4z" />
              <path className="path" d="M460.3,336.3H39.7c-17.2,0-31.1-13.9-31.1-31.1v-31.5c0-17.2,13.9-31.1,31.1-31.1h420.7c17.2,0,31.1,13.9,31.1,31.1v31.5C491.4,322.4,477.5,336.3,460.3,336.3z" />
              <path className="path" d="M459.2,196.2H40.8v-35c0-47.5,38.5-86,86-86h246.5c47.5,0,86,38.5,86,86V196.2z" />
              <path className="path" d="M441.9,424.9H58.1c-9.6,0-17.3-7.8-17.3-17.3v-37.4h418.5v37.4C459.2,417.1,451.5,424.9,441.9,424.9z" />
            </clipPath>

            <clipPath id="clip-hexagons">
              <rect className="path" x="20" y="20" width="200" height="280" rx="12" />
              <rect className="path" x="20" y="320" width="200" height="160" rx="12" />
              <rect className="path" x="240" y="20" width="240" height="140" rx="12" />
              <rect className="path" x="240" y="180" width="110" height="160" rx="12" />
              <rect className="path" x="370" y="180" width="110" height="160" rx="12" />
              <rect className="path" x="240" y="360" width="240" height="120" rx="12" />
            </clipPath>

            {/* Grid Squares with rx="4" as requested */}
            <clipPath id="clip-pixels">
              {Array.from({ length: 9 }).map((_, i) => (
                <rect
                  key={i}
                  className="path"
                  x={(i % 3) * 160 + 20}
                  y={Math.floor(i / 3) * 160 + 20}
                  width="140"
                  height="140"
                  rx="4"
                />
              ))}
            </clipPath>
          </defs>

          <g ref={mainGroupRef} clipPath={`url(#${items[0].clipId})`}>
            {ActiveIcon && (
              <g transform="translate(80 80)">
                <ActiveIcon className="h-[340px] w-[340px]" size={340} />
              </g>
            )}
          </g>
        </svg>
      </div>
      </div>
    </>
  );
};

export default Component;
