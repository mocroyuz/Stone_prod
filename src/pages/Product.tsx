import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Nav } from "./Landing";
import {
  IdeasScene,
  ComposeScene,
  CalendarScene,
  InboxScene,
  InsightsScene,
} from "../components/product/scenes";

type FeatureSectionProps = {
  number: string;
  label: string;
  title: string;
  description: string;
  note: string;
  reverse?: boolean;
  children: ReactNode;
};

function FeatureSection({
  number,
  label,
  title,
  description,
  note,
  reverse = false,
  children,
}: FeatureSectionProps) {
  return (
    <section className="border-t border-[#e5e6e1] py-14 sm:py-18 lg:py-24">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className={reverse ? "order-1 min-w-0 lg:order-2" : "order-1 min-w-0"}>
          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#747c76]">
            <span className="font-mono text-[#9aa19b]">{number}</span>
            <span className="h-px w-7 bg-[#cdd2cb]" />
            <span>{label}</span>
          </div>
          <h3 className="mt-5 max-w-[500px] text-[clamp(29px,3.2vw,43px)] font-medium leading-[1.04] tracking-[-0.055em] text-[#171b18]">
            {title}
          </h3>
          <p className="mt-5 max-w-[410px] text-[14px] leading-[1.75] text-[#68716b]">
            {description}
          </p>
          <p className="mt-7 flex items-center gap-2 text-[11px] font-medium text-[#52685b]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#668875]" />
            {note}
          </p>
        </div>

        <div className={reverse ? "order-2 min-w-0 lg:order-1" : "order-2 min-w-0"}>
          {children}
        </div>
      </div>
    </section>
  );
}

function WorkflowIndex() {
  const steps = [
    ["01", "Collect ideas", "Keep concepts and drafts together"],
    ["02", "Shape the post", "Adapt content for each channel"],
    ["03", "Plan the week", "See what is scheduled and when"],
    ["04", "Handle replies", "Keep conversations close to publishing"],
    ["05", "Review results", "Use performance to plan the next post"],
  ];

  return (
    <div className="relative border-y border-[#e3e5df] bg-white/55 px-5 py-5 sm:px-7 sm:py-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8a918b]">
          The workflow
        </span>
        <span className="text-[10px] text-[#9aa19b]">01 — 05</span>
      </div>
      <div>
        {steps.map(([number, title, detail], index) => (
          <div
            key={number}
            className={`grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-3.5 ${index === steps.length - 1 ? "" : "border-b border-[#eceee9]"}`}
          >
            <span className="pt-0.5 font-mono text-[10px] text-[#9ba29c]">{number}</span>
            <div className="min-w-0">
              <p className="text-[13px] font-medium tracking-[-0.02em] text-[#242a25]">{title}</p>
              <p className="mt-1 text-[11px] leading-[1.5] text-[#89918a]">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductHero() {
  return (
    <section className="relative overflow-hidden bg-[#f7f8f5] pb-16 pt-[118px] sm:pb-20 sm:pt-[148px]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60"
        style={{
          background:
            "linear-gradient(115deg, rgba(229,236,227,.38) 0%, rgba(247,248,245,0) 48%, rgba(227,235,229,.5) 100%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-[1240px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)] lg:items-end lg:gap-16 lg:px-10">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#707b73]">
            <img src="/images/icon.png" alt="" className="h-[18px] w-[18px] object-contain" />
            <span>Stone</span>
            <span className="text-[#b7beb8]">/</span>
            <span>Product</span>
          </div>

          <h1 className="mt-7 max-w-[790px] text-[clamp(48px,7vw,88px)] font-medium leading-[.94] tracking-[-0.075em] text-[#171b18]">
            Plan, publish,
            <span className="block text-[#6b8772]">follow through.</span>
          </h1>

          <p className="mt-7 max-w-[490px] text-[15px] leading-[1.75] text-[#68716b] sm:text-[16px]">
            Bring ideas, channel-specific posts, scheduling, comments and performance into one workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="/signup"
              className="group inline-flex h-11 items-center gap-3 rounded-full bg-[#1d2921] px-5 text-[12px] font-semibold text-white transition-colors hover:bg-[#34473a]"
            >
              Create your workspace
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#workflow"
              className="inline-flex items-center gap-2 text-[12px] font-medium text-[#53645a] transition-colors hover:text-[#19231d]"
            >
              See the workflow
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="lg:pb-1">
          <WorkflowIndex />
        </div>
      </div>
    </section>
  );
}

function ClosingSection() {
  return (
    <section className="border-t border-[#e5e6e1] py-16 sm:py-20">
      <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[660px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#78847b]">
            A more connected workflow
          </p>
          <h2 className="mt-4 text-[clamp(32px,4vw,50px)] font-medium leading-[1.02] tracking-[-0.06em] text-[#171b18]">
            Keep the whole process
            <span className="block text-[#6b8772]">in view.</span>
          </h2>
          <p className="mt-4 max-w-[460px] text-[14px] leading-[1.7] text-[#68716b]">
            Ideas, publishing, conversations and performance stay together as your content moves forward.
          </p>
        </div>
        <a
          href="/signup"
          className="group inline-flex h-11 w-fit shrink-0 items-center gap-3 rounded-full bg-[#1d2921] px-5 text-[12px] font-semibold text-white transition-colors hover:bg-[#34473a]"
        >
          Get started
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}

export default function Product() {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-[#fafbf8] font-display text-[#171b18]">
        <ProductHero />

        <section id="workflow" className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <div className="py-16 sm:py-20 lg:py-24">
            <div className="max-w-[700px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#78847b]">
                Inside Stone
              </p>
              <h2 className="mt-4 text-[clamp(34px,4.5vw,58px)] font-medium leading-[1.02] tracking-[-0.065em] text-[#171b18]">
                From the first idea
                <span className="block text-[#6b8772]">to the next decision.</span>
              </h2>
              <p className="mt-5 max-w-[520px] text-[14px] leading-[1.75] text-[#68716b]">
                Follow a post through the work around it: preparing the content, choosing when it goes out, handling replies and reviewing the result.
              </p>
            </div>

            <div className="mt-8 border-t border-[#e5e6e1]">
              <FeatureSection
                number="01"
                label="Ideas"
                title="Start with the idea, not a blank page."
                description="Keep post concepts, campaign notes and drafts together. Move a thought forward when it is ready to become content."
                note="A place for work in progress"
              >
                <IdeasScene />
              </FeatureSection>

              <FeatureSection
                number="02"
                label="Create"
                title="Shape each post for the channel."
                description="Build the core message once, then adjust the caption and details for Instagram, TikTok and YouTube without losing the original."
                note="One idea, channel-specific versions"
                reverse
              >
                <ComposeScene />
              </FeatureSection>

              <FeatureSection
                number="03"
                label="Schedule"
                title="See the week before it gets busy."
                description="Place posts across the week, spot gaps and move a scheduled item when plans change."
                note="A single view of what is going out"
              >
                <CalendarScene />
              </FeatureSection>

              <FeatureSection
                number="04"
                label="Conversations"
                title="Keep replies close to the content."
                description="Review comments in one workspace, follow the conversation and respond without searching through every platform."
                note="Comments alongside the publishing workflow"
                reverse
              >
                <InboxScene />
              </FeatureSection>

              <FeatureSection
                number="05"
                label="Insights"
                title="Use the results to plan what is next."
                description="Review audience activity and post performance, then carry those observations into your next round of content."
                note="Performance you can act on"
              >
                <InsightsScene />
              </FeatureSection>
            </div>

            <ClosingSection />
          </div>
        </section>
      </main>
    </>
  );
}
