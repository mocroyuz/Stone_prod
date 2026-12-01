import { cn } from "@/utils/cn";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import gsap from "gsap";
import { Nav } from "./Landing";
import {
  ZapierIcon,
  ClaudeIcon,
  ChatGPTIcon,
  NotionIcon,
  GoogleIcon,
  N8nIcon,
  RaycastIcon,
  DropboxIcon,
  CanvaIcon,
  GoogleDriveIcon,
  GooglePhotosIcon,
  GmailIcon,
  GoogleCalendarIcon,
} from "../components/IntegrationIcons";

type IntegrationIcon = ComponentType<{ className?: string }>;

interface IntegrationItem {
  num: string;
  name: string;
  category: string;
  description: string;
  Icon: IntegrationIcon;
}

const integrations: IntegrationItem[] = [
  {
    num: "01",
    name: "Zapier",
    category: "Automation",
    description: "Connect Stone to the tools you already use and automate repetitive workflows.",
    Icon: ZapierIcon,
  },
  {
    num: "02",
    name: "Claude",
    category: "AI",
    description: "Work with your Stone content through Claude and Claude Code.",
    Icon: ClaudeIcon,
  },
  {
    num: "03",
    name: "ChatGPT",
    category: "AI",
    description: "Bring your content workflow into ChatGPT and Codex.",
    Icon: ChatGPTIcon,
  },
  {
    num: "04",
    name: "Notion",
    category: "Workspace",
    description: "Connect your planning and documentation workflow with Notion.",
    Icon: NotionIcon,
  },
  {
    num: "05",
    name: "Google",
    category: "Productivity",
    description: "Bring your Google services and everyday tools closer to Stone.",
    Icon: GoogleIcon,
  },
  {
    num: "06",
    name: "n8n",
    category: "Automation",
    description: "Build flexible workflows around your social content operations.",
    Icon: N8nIcon,
  },
  {
    num: "07",
    name: "Raycast",
    category: "Productivity",
    description: "Access quick actions and keep your workflow moving from your desktop.",
    Icon: RaycastIcon,
  },
  {
    num: "08",
    name: "Dropbox",
    category: "File storage",
    description: "Bring your media files from Dropbox directly into your content workflow.",
    Icon: DropboxIcon,
  },
  {
    num: "09",
    name: "Canva",
    category: "Design",
    description: "Create and organize the visuals you use in your social posts.",
    Icon: CanvaIcon,
  },
  {
    num: "10",
    name: "Google Drive",
    category: "File storage",
    description: "Access and manage the files you use to prepare your content.",
    Icon: GoogleDriveIcon,
  },
  {
    num: "11",
    name: "Google Photos",
    category: "Media library",
    description: "Bring photos and videos from your Google Photos library into Stone.",
    Icon: GooglePhotosIcon,
  },
  {
    num: "12",
    name: "Gmail",
    category: "Email",
    description: "Keep email-based tasks and communication connected to your workflow.",
    Icon: GmailIcon,
  },
  {
    num: "13",
    name: "Google Calendar",
    category: "Planning",
    description: "Keep your schedule and content planning aligned.",
    Icon: GoogleCalendarIcon,
  },
];

export const Component = ({ className }: { className?: string }) => {
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const desktopIconRef = useRef<HTMLDivElement>(null);
  const mobileIconRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const rows = rowRefs.current.filter(
      (row): row is HTMLElement => row !== null
    );

    if (!rows.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleRows = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const current = visibleRows[0];
        if (!current) return;

        const index = Number(
          (current.target as HTMLElement).dataset.integrationIndex
        );

        if (Number.isInteger(index)) {
          setActiveIndex(index);
        }
      },
      {
        threshold: [0.15, 0.3, 0.5, 0.7],
        rootMargin: "-34% 0px -34% 0px",
      }
    );

    rows.forEach((row) => observer.observe(row));

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const icons = [desktopIconRef.current, mobileIconRef.current].filter(
      (icon): icon is HTMLDivElement => icon !== null
    );
    if (!icons.length) return;

    gsap.killTweensOf(icons);
    gsap.fromTo(
      icons,
      { autoAlpha: 0.35, scale: 0.82, y: 18, rotate: -5 },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        rotate: 0,
        duration: 0.6,
        ease: "power3.out",
        overwrite: true,
      }
    );
  }, [activeIndex]);

  const activeIntegration = integrations[activeIndex] ?? integrations[0];
  const ActiveIcon = activeIntegration.Icon;

  return (
    <>
      <Nav />
      <main
        className={cn(
          "min-h-screen overflow-hidden bg-white px-5 pb-24 pt-28 text-zinc-950 transition-colors duration-500 dark:bg-[#050505] dark:text-white sm:px-8 md:px-12",
          className
        )}
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <header className="mb-12 border-b border-zinc-200 pb-8 dark:border-white/10 md:mb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
              Stone ecosystem
            </p>
            <h1
              className="mt-4 text-5xl uppercase leading-[0.9] tracking-[-0.055em] text-transparent sm:text-6xl md:text-7xl"
              style={{
                fontFamily: '"Archivo Black", sans-serif',
                fontWeight: 400,
                WebkitTextFillColor: "transparent",
                WebkitTextStroke: "1.5px currentColor",
              }}
            >
              Integrations
            </h1>
          </header>

          <div className="grid items-start gap-10 md:grid-cols-[1fr_0.9fr] md:gap-14">
            <div className="sticky top-20 z-20 -mx-1 mb-2 flex min-h-[150px] items-center justify-between rounded-2xl border border-zinc-200 bg-[#f7f7f5]/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#0d0d0f]/95 md:hidden">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-400 dark:text-zinc-600">
                  {activeIntegration.category}
                </p>
                <p className="mt-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {activeIntegration.name}
                </p>
              </div>
              <div
                ref={mobileIconRef}
                className="flex h-24 w-24 items-center justify-center rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-[#171719]"
              >
                <ActiveIcon className="h-16 w-16 object-contain" />
              </div>
            </div>
            <div className="flex flex-col">
              {integrations.map((item, index) => {
                const isActive = activeIndex === index;

                return (
                  <section
                    key={item.num}
                    ref={(node) => {
                      rowRefs.current[index] = node;
                    }}
                    data-integration-index={index}
                    className="flex min-h-[58vh] scroll-mt-28 flex-col justify-center border-b border-zinc-200 py-14 dark:border-white/10 md:min-h-[62vh]"
                  >
                    <div className="mb-5 flex items-center gap-4">
                      <span
                        className={cn(
                          "text-sm font-bold tabular-nums transition-colors duration-500",
                          isActive
                            ? "text-orange-500"
                            : "text-zinc-400 dark:text-zinc-600"
                        )}
                      >
                        {item.num}
                      </span>
                      <span className="h-px w-9 bg-zinc-300 dark:bg-white/20" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                        {item.category}
                      </span>
                    </div>

                    <h2
                      className={cn(
                        "break-words text-5xl uppercase leading-[0.9] tracking-[-0.055em] text-transparent transition-all duration-700 sm:text-6xl md:text-7xl",
                        isActive
                          ? "translate-x-3 opacity-100"
                          : "translate-x-0 opacity-45"
                      )}
                      style={{
                        fontFamily: '"Archivo Black", sans-serif',
                        fontWeight: 400,
                        WebkitTextFillColor: "transparent",
                        WebkitTextStroke: isActive
                          ? "1.5px currentColor"
                          : "1.5px #a1a1aa",
                      }}
                    >
                      {item.name}
                    </h2>

                    <p className="mt-5 max-w-[430px] text-sm leading-7 text-zinc-500 dark:text-zinc-400">
                      {item.description}
                    </p>
                  </section>
                );
              })}
            </div>

            <aside className="sticky top-28 hidden h-[calc(100vh-9rem)] min-h-[420px] items-center md:flex">
              <div className="relative flex h-full max-h-[680px] w-full items-center justify-center overflow-hidden rounded-[28px] border border-zinc-200 bg-[#f7f7f5] dark:border-white/10 dark:bg-[#0d0d0f]">
                <div className="pointer-events-none absolute inset-5 rounded-[22px] border border-zinc-200/80 dark:border-white/[0.07]" />
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-300/35 blur-3xl dark:bg-white/[0.06]" />
                <div
                  ref={desktopIconRef}
                  className="relative z-10 flex h-48 w-48 items-center justify-center rounded-[34px] border border-zinc-200 bg-white shadow-[0_16px_50px_rgba(0,0,0,0.07)] dark:border-white/10 dark:bg-[#171719] dark:shadow-[0_16px_50px_rgba(0,0,0,0.35)] lg:h-56 lg:w-56"
                >
                  <ActiveIcon className="h-32 w-32 object-contain lg:h-40 lg:w-40" />
                </div>
                <span className="absolute bottom-7 left-8 text-[9px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-600">
                  STONE / {activeIntegration.num}
                </span>
                <div className="absolute bottom-6 right-8 text-right">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-600">
                    {activeIntegration.category}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {activeIntegration.name}
                  </p>
                </div>
              </div>
            </aside>

          </div>
        </div>
      </main>
    </>
  );
};

export default Component;
