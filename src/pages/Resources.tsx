import { useState } from "react";
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, Code2,
  FileText, Headphones, LayoutTemplate, Lightbulb, MessageCircle,
  Sparkles, Users, Wrench
} from "lucide-react";
import { Footer, Nav } from "./Landing";

type ResourceId = "blog" | "guides" | "templates" | "tools" | "community" | "support" | "developers" | "stories";
type ResourceItem = {
  id: ResourceId; number: string; title: string; type: string;
  description: string; detail: string; status: "Available" | "Coming soon";
  href?: string; cta?: string; icon: typeof BookOpen;
};

const ITEMS: ResourceItem[] = [
  { id: "blog", number: "01", title: "The Journal", type: "Ideas & inspiration", description: "Practical ideas on building a consistent and thoughtful social presence.", detail: "Articles, product notes and perspectives for people who create and publish every day.", status: "Coming soon", icon: BookOpen },
  { id: "guides", number: "02", title: "Guides", type: "Learn the workflow", description: "Step-by-step guides to help you plan, create and publish with less friction.", detail: "Start with the Stone workflow and see how a week of content can come together in one place.", status: "Available", href: "/how-we-works", cta: "Explore the guides", icon: Lightbulb },
  { id: "templates", number: "03", title: "Templates", type: "Ready-to-use systems", description: "Reusable structures for planning campaigns, recurring posts and content ideas.", detail: "Save time on the formats you repeat and keep your content organised from the first draft.", status: "Available", href: "/template", cta: "Browse templates", icon: LayoutTemplate },
  { id: "tools", number: "04", title: "Free tools", type: "Small tools, useful work", description: "Lightweight tools to help you organise ideas and make better publishing decisions.", detail: "A growing collection of practical utilities for your everyday social workflow.", status: "Coming soon", icon: Wrench },
  { id: "community", number: "05", title: "Community", type: "Create together", description: "Exchange ideas, learn from other creators and share what is working for you.", detail: "A space to compare workflows, ask questions and grow alongside other creators.", status: "Available", href: "/community", cta: "Join the community", icon: Users },
  { id: "support", number: "06", title: "Help center", type: "Answers when you need them", description: "Find clear answers to common questions about Stone and its features.", detail: "Browse the frequently asked questions for quick help getting started with Stone.", status: "Available", href: "/faq", cta: "Visit help center", icon: Headphones },
  { id: "developers", number: "07", title: "Developer docs", type: "Build with Stone", description: "Technical resources for connecting Stone to your tools and workflows.", detail: "Documentation for integrations, automation and developer-facing capabilities.", status: "Coming soon", icon: Code2 },
  { id: "stories", number: "08", title: "Case studies", type: "Real workflows", description: "See how creators and teams bring more structure to their publishing routines.", detail: "Stories and examples showing how thoughtful planning makes social work easier.", status: "Coming soon", icon: FileText }
];

function Preview({ item }: { item: ResourceItem }) {
  if (item.id === "blog") return (
    <div className="grid h-full grid-cols-[1.05fr_.95fr] gap-3">
      <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-lg bg-[#171717] p-5 text-white sm:p-7">
        <div className="absolute -right-8 top-12 h-48 w-48 rounded-full border border-white/20" />
        <span className="relative text-[9px] uppercase tracking-[.2em] text-white/55">Stone journal · 001</span>
        <div className="relative"><p className="mb-3 text-[10px] uppercase tracking-[.16em] text-white/55">The creator's workflow</p><h3 className="max-w-[280px] text-[clamp(23px,3vw,38px)] font-medium leading-[.98] tracking-[-.05em]">Make room for better ideas.</h3><p className="mt-4 max-w-[220px] text-[11px] leading-relaxed text-white/65">A more intentional way to plan the work behind every post.</p></div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-1 flex-col justify-between rounded-lg bg-[#deded9] p-4"><span className="text-[9px] uppercase tracking-[.16em] text-[#777]">01 / Perspective</span><p className="text-[15px] font-medium leading-tight">Consistency is a system, not a sprint.</p><span className="text-[10px] text-[#777]">5 min read</span></div>
        <div className="flex flex-1 flex-col justify-between rounded-lg border border-[#d6d6d2] bg-white p-4"><span className="text-[9px] uppercase tracking-[.16em] text-[#777]">02 / Field notes</span><p className="text-[15px] font-medium leading-tight">Build a calendar you can actually follow.</p><span className="text-[10px] text-[#777]">7 min read</span></div>
      </div>
    </div>
  );
  if (item.id === "guides") return (
    <div className="flex h-full flex-col justify-between rounded-lg bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between border-b border-[#e8e8e5] pb-4"><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#777]">A practical guide</span><span className="rounded-full border border-[#d7d7d2] px-2.5 py-1 text-[9px] text-[#666]">4 steps</span></div>
      <div className="py-3">
        {[["01","Collect your ideas","Keep new concepts in one place."],["02","Shape each post","Write and adapt content by channel."],["03","Choose a time","Build a schedule that feels realistic."],["04","Learn and improve","Use insights to refine your next week."]].map(([n,t,d],i)=><div key={n} className="relative flex gap-4 py-3"><span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#bdbdb7] bg-white text-[9px]">{n}</span><div><p className="text-[13px] font-semibold">{t}</p><p className="mt-1 text-[10px] text-[#777]">{d}</p></div>{i===0&&<Check className="ml-auto h-4 w-4" />}</div>)}
      </div>
      <div className="flex items-center justify-between border-t border-[#e8e8e5] pt-4 text-[10px] text-[#777]"><span>From idea to published post</span><span className="flex items-center gap-1 font-semibold text-[#111]">Read guide <ArrowRight className="h-3 w-3" /></span></div>
    </div>
  );
  if (item.id === "templates") return (
    <div className="h-full rounded-lg bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.16em] text-[#777]">Weekly planner</p><p className="mt-1 text-[17px] font-medium tracking-[-.03em]">Your content rhythm</p></div><CalendarDays className="h-5 w-5 text-[#777]" /></div>
      <div className="mt-6 grid grid-cols-7 gap-1.5">{["M","T","W","T","F","S","S"].map((d,i)=><span key={i} className="pb-2 text-center text-[9px] font-semibold text-[#888]">{d}</span>)}{["","Reel","","Story","Post","","","Post","","Carousel","","Story","","","","Reel","","Post","","Story","","Carousel","","","Reel","","","Post"].map((cell,i)=><div key={i} className="flex min-h-[48px] flex-col items-center justify-center rounded border border-[#e8e8e5] bg-[#fafaf9] p-1"><span className="text-[8px] text-[#aaa]">{i+1}</span>{cell&&<span className="mt-1 rounded bg-[#deded9] px-1 py-0.5 text-[7px] font-medium text-[#555]">{cell}</span>}</div>)}</div>
      <div className="mt-4 flex justify-between text-[9px] text-[#888]"><span>Plan once. Publish consistently.</span><span className="font-semibold text-[#111]">Template 01</span></div>
    </div>
  );
  if (item.id === "tools") return (
    <div className="grid h-full grid-cols-2 gap-3">{[["Caption planner","Structure your next idea"],["Posting checklist","Prepare each channel"],["Content mix","Balance your formats"],["Weekly review","Spot what to improve"]].map(([t,d],i)=><div key={t} className="flex flex-col justify-between rounded-lg border border-[#d8d8d3] bg-white p-4 sm:p-5"><span className="text-[9px] tracking-[.16em] text-[#999]">0{i+1} / TOOL</span><div><div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[#ededeb]"><Wrench className="h-4 w-4" /></div><p className="text-[13px] font-semibold">{t}</p><p className="mt-1 text-[10px] text-[#777]">{d}</p></div></div>)}</div>
  );
  if (item.id === "community") return (
    <div className="flex h-full flex-col gap-3"><div className="rounded-lg bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5e5e1] text-[10px] font-semibold">AL</span><div><p className="text-[11px] font-semibold">Alex Morgan</p><p className="text-[9px] text-[#888]">Creator · 2 hours ago</p></div><span className="ml-auto rounded-full border border-[#deded9] px-2 py-1 text-[9px]">Discussion</span></div><p className="mt-4 max-w-[420px] text-[18px] font-medium leading-tight tracking-[-.03em]">How do you plan a week of content without overthinking every post?</p><p className="mt-2 text-[10px] leading-relaxed text-[#777]">A simple routine that leaves room for spontaneous ideas while keeping the calendar organised.</p><div className="mt-4 flex items-center gap-4 border-t border-[#ededeb] pt-3 text-[9px] text-[#777]"><span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />12 replies</span><span>8 contributors</span></div></div><div className="ml-auto flex w-[86%] items-center gap-3 rounded-lg border border-[#d8d8d3] bg-[#f7f7f5] p-4"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#deded9] text-[9px] font-semibold">JM</span><p className="text-[11px]">Batching the first draft on Monday changed everything for me.</p></div></div>
  );
  if (item.id === "support") return (
    <div className="h-full rounded-lg bg-white p-5 sm:p-7"><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#777]">Stone help center</span><h3 className="mt-3 text-[23px] font-medium leading-tight tracking-[-.04em]">What can we help you find?</h3><div className="mt-5 flex items-center gap-2 rounded-md border border-[#d9d9d4] px-3 py-3 text-[10px] text-[#888]"><span className="text-[15px]">⌕</span>Search for an answer</div><div className="mt-4 divide-y divide-[#ececea]">{["How do I connect a social channel?","Can I schedule posts for later?","Where can I find my post insights?"].map(q=><div key={q} className="flex items-center justify-between gap-3 py-3 text-[11px]">{q}<ArrowUpRight className="h-3.5 w-3.5 text-[#888]" /></div>)}</div></div>
  );
  if (item.id === "developers") return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg bg-[#171717] text-white"><div className="flex items-center gap-2 border-b border-white/10 px-4 py-3"><span className="h-2 w-2 rounded-full bg-white/25" /><span className="h-2 w-2 rounded-full bg-white/25" /><span className="h-2 w-2 rounded-full bg-white/25" /><span className="ml-2 text-[9px] text-white/45">stone-api / quickstart.ts</span></div><div className="p-5 font-mono text-[10px] leading-[2] sm:p-7 sm:text-[11px]"><p className="text-white/35">{"// Connect your workflow"}</p><p><span className="text-[#b8b8b2]">const</span> stone = <span className="text-[#d3d3cc]">createClient</span>({"{"}</p><p className="pl-4">workspace: <span className="text-[#c7c7bd]">"your-workspace"</span>,</p><p className="pl-4">mode: <span className="text-[#c7c7bd]">"schedule"</span></p><p>{"}"});</p><p className="mt-4 text-white/35">{"// Keep your publishing flow in sync"}</p><p><span className="text-[#b8b8b2]">await</span> stone.posts.<span className="text-[#d3d3cc]">create</span>({"{"}</p><p className="pl-4">status: <span className="text-[#c7c7bd]">"draft"</span></p><p>{"}"});</p></div><div className="mt-auto flex justify-between border-t border-white/10 px-5 py-3 text-[9px] text-white/45"><span>Developer resources</span><span>Documentation preview</span></div></div>
  );
  return (
    <div className="flex h-full flex-col justify-between rounded-lg bg-white p-5 sm:p-7"><div className="flex items-center justify-between"><span className="text-[10px] uppercase tracking-[.16em] text-[#777]">A closer look</span><Sparkles className="h-4 w-4 text-[#777]" /></div><div className="grid grid-cols-3 gap-3 py-6">{[["03","Channels"],["12h","Saved weekly"],["28","Posts planned"]].map(([v,l])=><div key={l} className="border-l border-[#d8d8d3] pl-3"><p className="text-[clamp(20px,3vw,34px)] font-medium tracking-[-.05em]">{v}</p><p className="mt-1 text-[9px] text-[#777]">{l}</p></div>)}</div><div className="rounded-md bg-[#ededeb] p-4"><div className="flex h-16 items-end gap-2">{[32,54,42,75,58,90,68,100,82,94].map((h,i)=><span key={i} className="flex-1 rounded-t-sm bg-[#777]" style={{height:h+"%"}} />)}</div><p className="mt-3 text-[9px] text-[#777]">A clearer rhythm for the work behind every post.</p></div></div>
  );
}

function ResourceArtwork({ item }: { item: ResourceItem }) {
  return (
    <div key={item.id} className="resources-art-reveal relative flex min-h-[390px] items-stretch overflow-hidden rounded-[10px] bg-[#e9e9e5] p-3 sm:min-h-[490px] sm:p-5">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#c8c8c2]" />
      <div className="pointer-events-none absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-[#d0d0ca]" />
      <div className="relative z-10 flex w-full flex-col">
        <div className="flex items-center justify-between px-1 pb-3 text-[9px] font-semibold uppercase tracking-[.16em] text-[#777]"><span>Stone / Resources</span><span>{item.number} — 08</span></div>
        <div className="min-h-0 flex-1"><Preview item={item} /></div>
        <div className="flex items-center justify-between px-1 pt-3 text-[9px] text-[#777]"><span>{item.type}</span><span>STONE WORKSPACE</span></div>
      </div>
    </div>
  );
}

export default function Resources() {
  const [activeId, setActiveId] = useState<ResourceId>("guides");
  const active = ITEMS.find((item) => item.id === activeId) ?? ITEMS[0];
  const ActiveIcon = active.icon;

  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white font-display text-[#111]">
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-20 pt-[118px] sm:px-7 sm:pt-[146px]">
          <div className="mb-8 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#85857f]"><span>Stone</span><span className="text-[#c4c4bf]">/</span><span>Resources</span></div>
          <div className="grid items-start gap-10 lg:grid-cols-[.82fr_1.18fr] lg:gap-16">
            <aside className="lg:sticky lg:top-[112px]">
              <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#777]">The resource library</p>
              <h1 className="mt-4 max-w-[500px] text-[clamp(42px,5.2vw,68px)] font-medium leading-[.98] tracking-[-.055em]">Make space for better work.</h1>
              <p className="mt-5 max-w-[390px] text-[13px] leading-[1.7] text-[#666]">Practical resources for every step between your first idea and your next published post.</p>
              <nav aria-label="Resource categories" className="mt-9 border-t border-[#deded9]">
                {ITEMS.map((item) => {
                  const Icon = item.icon;
                  const selected = activeId === item.id;
                  return (
                    <button key={item.id} type="button" aria-pressed={selected} onClick={() => setActiveId(item.id)}
                      className={"group flex w-full items-center gap-3 border-b border-[#deded9] py-3.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#777] focus-visible:ring-offset-2 " + (selected ? "text-[#111]" : "text-[#777] hover:text-[#111]")}>
                      <span className="w-6 shrink-0 text-[10px] tabular-nums text-[#a0a09a]">{item.number}</span>
                      <Icon className={"h-[17px] w-[17px] shrink-0 transition-transform duration-300 " + (selected ? "text-[#111]" : "group-hover:translate-x-0.5")} strokeWidth={1.6} />
                      <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{item.title}</span><span className="mt-0.5 block text-[10px] text-[#969690]">{item.type}</span></span>
                      {item.status === "Coming soon" ? <span className="rounded-full border border-[#e0e0dc] px-2 py-1 text-[8px] font-medium text-[#92928c]">Soon</span> : <ArrowUpRight className={"h-4 w-4 transition-transform duration-300 " + (selected ? "text-[#111]" : "opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100")} />}
                    </button>
                  );
                })}
              </nav>
            </aside>

            <section aria-live="polite" aria-atomic="true" className="min-w-0">
              <ResourceArtwork item={active} />
              <div className="mt-6 flex flex-col gap-5 border-b border-[#deded9] pb-7 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-[470px]">
                  <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ededeb]"><ActiveIcon className="h-3.5 w-3.5" strokeWidth={1.6} /></span><span className="text-[9px] font-semibold uppercase tracking-[.16em] text-[#777]">{active.type}</span><span className="h-1 w-1 rounded-full bg-[#c4c4bf]" /><span className="text-[9px] text-[#777]">{active.status}</span></div>
                  <h2 className="mt-3 text-[27px] font-medium leading-[1.05] tracking-[-.04em] sm:text-[34px]">{active.title}</h2>
                  <p className="mt-3 text-[12px] leading-[1.65] text-[#666]">{active.description}</p>
                  <p className="mt-2 text-[11px] leading-[1.6] text-[#8a8a84]">{active.detail}</p>
                </div>
                {active.href && active.cta ? <a href={active.href} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#111] px-5 text-[11px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#777] focus-visible:ring-offset-2">{active.cta}<ArrowUpRight className="h-3.5 w-3.5" /></a> : <span className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#deded9] px-5 text-[11px] font-medium text-[#777]">More resources on the way <Sparkles className="h-3.5 w-3.5" /></span>}
              </div>
              <div className="mt-5 flex items-center justify-between text-[10px] text-[#92928c]"><span>Choose a category to explore</span><span className="tabular-nums">{active.number} / 08</span></div>
            </section>
          </div>
        </div>
        <Footer />
      </main>
      <style>{"@keyframes resources-panel-reveal{from{clip-path:inset(0 0 100% 0);opacity:.35;transform:translateY(12px)}to{clip-path:inset(0 0 0 0);opacity:1;transform:translateY(0)}}.resources-art-reveal{animation:resources-panel-reveal 680ms cubic-bezier(.22,.75,.25,1) both}@media(prefers-reduced-motion:reduce){.resources-art-reveal{animation:none}}"}</style>
    </>
  );
}
