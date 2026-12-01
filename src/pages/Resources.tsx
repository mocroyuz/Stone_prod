import { cn } from "@/utils/cn";
import { useLayoutEffect, useRef, useState, type ComponentType } from "react";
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

export const Component = ({
  className,
}: {
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useLayoutEffect(() => {
    const rows = rowRefs.current.filter(
      (row): row is HTMLElement => row !== null
    );

    if (!rows.length) return;

    const context = gsap.context(() => {
      rows.forEach((row) => {
        const copy = row.querySelector("[data-integration-copy]");
        const visual = row.querySelector("[data-integration-visual]");

        gsap.set([copy, visual], {
          autoAlpha: 0,
          y: 42,
        });
      });
    }, containerRef);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const row = entry.target as HTMLElement;
          const index = Number(row.dataset.integrationIndex);
          const copy = row.querySelector("[data-integration-copy]");
          const visual = row.querySelector("[data-integration-visual]");

          setActiveIndex(index);

          gsap.to([copy, visual], {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            overwrite: true,
          });

          observer.unobserve(row);
        });
      },
      {
        threshold: 0.28,
        rootMargin: "0px 0px -12% 0px",
      }
    );

    rows.forEach((row) => observer.observe(row));

    return () => {
      observer.disconnect();
      context.revert();
    };
  }, []);

  return (
    <>
      <Nav />
      <main
        ref={containerRef}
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

          <div className="flex flex-col">
            {integrations.map((item, index) => {
              const Icon = item.Icon;
              const isActive = activeIndex === index;

              return (
                <section
                  key={item.num}
                  ref={(node) => {
                    rowRefs.current[index] = node;
                  }}
                  data-integration-row
                  data-integration-index={index}
                  className="grid min-h-[300px] grid-cols-1 items-center gap-8 border-b border-zinc-200 py-12 dark:border-white/10 md:min-h-[350px] md:grid-cols-[1fr_0.95fr] md:gap-14 md:py-14"
                >
                  <div data-integration-copy className="relative z-10 min-w-0">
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
                  </div>

                  <div
                    data-integration-visual
                    className="relative flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-[24px] border border-zinc-200 bg-[#f7f7f5] dark:border-white/10 dark:bg-[#0d0d0f] md:min-h-[260px]"
                  >
                    <div className="pointer-events-none absolute inset-5 rounded-[18px] border border-zinc-200/80 dark:border-white/[0.07]" />
                    <div className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-300/35 blur-3xl dark:bg-white/[0.06]" />
                    <div className="relative z-10 flex h-36 w-36 items-center justify-center rounded-[28px] border border-zinc-200 bg-white shadow-[0_16px_50px_rgba(0,0,0,0.07)] dark:border-white/10 dark:bg-[#171719] dark:shadow-[0_16px_50px_rgba(0,0,0,0.35)]">
                      <Icon className="h-24 w-24 max-h-[88px] max-w-[88px] object-contain" />
                    </div>
                    <span className="absolute bottom-5 left-6 text-[9px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-600">
                      STONE / {item.num}
                    </span>
                    <span className="absolute bottom-5 right-6 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-600">
                      {item.category}
                    </span>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
};

export default Component;
