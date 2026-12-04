import { useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight, Check, ChevronDown, CircleCheck, LockKeyhole, Mail,
  MessageCircle, MoreHorizontal, Plus, Search, ShieldCheck, Smartphone,
  Tag, Youtube,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_STYLES = ".product-feature-story{position:relative;background:#fbfaf8;color:#202b27}\n.product-feature-row{position:relative;height:200svh}\n.product-feature-sticky{position:sticky;top:0;display:flex;align-items:center;height:100svh;min-height:100svh;overflow:hidden}\n.product-feature-inner{width:100%;max-width:1440px;margin-inline:auto;padding:86px clamp(24px,5vw,76px) 48px}\n.product-feature-panel{display:grid;grid-template-columns:minmax(290px,.78fr) minmax(0,1.22fr);align-items:center;gap:clamp(32px,5vw,80px)}\n.feature-copy{max-width:430px}\n.feature-kicker{display:flex;align-items:center;gap:10px;font-size:10px;font-weight:650;letter-spacing:.18em;text-transform:uppercase;color:#69736e}\n.feature-kicker:before{content:'';width:7px;height:7px;border-radius:99px;background:var(--feature-dot,#9b8ad7)}\n.feature-title{margin-top:22px;font-size:clamp(38px,4.2vw,58px);line-height:1.02;letter-spacing:-.06em;font-weight:500;color:#202b27}\n.feature-description{margin-top:20px;max-width:385px;font-size:15px;line-height:1.72;color:#65706a}\n.feature-link{display:inline-flex;align-items:center;gap:10px;margin-top:30px;border-radius:999px;background:#263d38;color:#fff;padding:13px 20px;font-size:13px;font-weight:600;transition:transform .25s ease,background .25s ease}\n.feature-link:hover{transform:translateY(-2px);background:#172a26}\n.feature-art{position:relative;margin-left:auto;width:100%;max-width:780px;height:min(70svh,650px);min-height:430px;overflow:hidden;border-radius:26px;padding:clamp(18px,3vw,42px);background:var(--feature-bg,#e5dcff)}\n.feature-art:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 85% 12%,rgba(255,255,255,.55),transparent 42%);pointer-events:none}\n.feature-window{position:relative;height:100%;width:100%;overflow:hidden;border:1px solid rgba(32,43,39,.08);border-radius:13px;background:#fff;box-shadow:0 20px 55px -28px rgba(37,44,40,.28)}\n.feature-window-top{height:47px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eeefec;padding:0 20px;font-size:11px;color:#737b76}\n.feature-window-body{position:relative;height:calc(100% - 47px);overflow:hidden;padding:20px}\n.feature-scroll-viewport{position:relative;height:calc(100% - 58px);overflow:hidden}\n.feature-scroll-content{will-change:transform;transform:translate3d(0,0,0)}\n.feature-tag-row{display:flex;align-items:center;gap:11px;border:1px solid #eceeea;border-radius:11px;background:#fff;padding:12px 13px;box-shadow:0 3px 12px rgba(23,37,30,.025)}\n.feature-mini-label{font-size:10px;line-height:1.35;color:#919993}\n.feature-mini-title{font-size:12px;font-weight:650;color:#29332e}\n.feature-stat{border:1px solid #eceeea;border-radius:12px;background:#fafbf9;padding:15px}\n.feature-step{display:flex;align-items:flex-start;gap:10px}\n.feature-step-number{display:flex;align-items:center;justify-content:center;flex:none;width:23px;height:23px;border-radius:7px;background:#e8f1eb;color:#57856d;font-size:9px;font-weight:700}\n.feature-option{display:flex;align-items:center;gap:12px;border:1px solid #e8ebe7;border-radius:13px;padding:14px;background:#fff}\n.feature-option.selected{border-color:#7aa695;background:#f4faf6;box-shadow:0 0 0 2px rgba(122,166,149,.12)}\n.feature-code-cell{display:flex;align-items:center;justify-content:center;height:42px;width:38px;border:1px solid #e5e9e5;border-radius:9px;background:#fafbf9;font-size:18px;font-weight:650;color:#24342d}\n.feature-comment{border:1px solid #eceeea;border-radius:12px;background:#fff;padding:13px}\n.feature-scroll-hint{position:absolute;bottom:20px;left:50%;display:flex;transform:translateX(-50%);align-items:center;gap:9px;color:#8a928d;font-size:10px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}\n.feature-scroll-hint:after{content:'';display:block;width:34px;height:1px;background:#cbd2cc}\n@media(max-width:1023px){.product-feature-row{height:auto}.product-feature-sticky{position:relative;top:auto;height:auto;min-height:0;overflow:visible;padding-block:58px}.product-feature-inner{padding:0 22px}.product-feature-panel{display:flex;flex-direction:column;align-items:stretch;gap:26px}.feature-copy{max-width:620px}.feature-title{max-width:560px;font-size:clamp(38px,8vw,54px)}.feature-description{max-width:560px}.feature-art{height:clamp(390px,65vw,520px);min-height:0;max-width:none;padding:22px}.feature-scroll-viewport{overflow-y:auto;overscroll-behavior:contain}.feature-scroll-hint{display:none}}\n@media(max-width:560px){.product-feature-sticky{padding-block:46px}.product-feature-inner{padding-inline:18px}.feature-art{height:390px;padding:13px;border-radius:19px}.feature-window-top{height:42px;padding-inline:13px}.feature-window-body{height:calc(100% - 42px);padding:13px}.feature-link{margin-top:22px}}\n@media(prefers-reduced-motion:reduce){.product-feature-row{height:auto}.product-feature-sticky{position:relative;top:auto;height:auto;min-height:0;overflow:visible;padding-block:58px}.product-feature-panel{display:flex;flex-direction:column;align-items:stretch;gap:26px}.feature-scroll-viewport{overflow-y:auto;overscroll-behavior:contain}.feature-scroll-hint{display:none}.feature-link{transition:none}}";

function FeatureLink() {
  return (
    <a className="feature-link" href="/signup">
      Get started free <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
    </a>
  );
}

function TagsPreview() {
  const tags = [
    { name: "Product launch", count: "12 items", color: "#a78bfa" },
    { name: "Behind the scenes", count: "8 items", color: "#f5a6bd" },
    { name: "Tutorials", count: "16 items", color: "#78bca2" },
    { name: "Inspiration", count: "21 items", color: "#e9bd69" },
    { name: "Community", count: "6 items", color: "#80aee8" },
    { name: "Brand story", count: "9 items", color: "#d59b75" },
    { name: "How-to", count: "14 items", color: "#90a8bd" },
    { name: "Announcements", count: "5 items", color: "#c29bbf" },
    { name: "UGC", count: "11 items", color: "#9bb18b" },
    { name: "Seasonal", count: "7 items", color: "#d1b878" },
  ];

  return (
    <div className="feature-window">
      <div className="feature-window-top">
        <span className="flex items-center gap-2"><Tag className="h-3.5 w-3.5" /> Workspace <span className="text-[#c0c6c1]">/</span> Tags</span>
        <span className="flex items-center gap-1.5 font-semibold text-[#303a34]"><Plus className="h-3.5 w-3.5" /> New tag</span>
      </div>
      <div className="feature-window-body">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-semibold tracking-[-.02em] text-[#202b27]">Your tags</p>
            <p className="mt-1 text-[10px] text-[#8b948e]">Create a system that works for your team</p>
          </div>
          <div className="flex h-8 items-center gap-2 rounded-lg border border-[#e9ece8] px-2.5 text-[10px] text-[#929a94]">
            <Search className="h-3 w-3" /> Search tags
          </div>
        </div>
        <div className="feature-scroll-viewport">
          <div className="feature-scroll-content tag-scroll grid grid-cols-[minmax(0,1fr)_minmax(115px,.78fr)] gap-3 pb-12">
            <div className="space-y-2">
              {tags.map((tag) => (
                <div key={tag.name} className="feature-tag-row">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: tag.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="feature-mini-title truncate">{tag.name}</p>
                    <p className="feature-mini-label mt-0.5">{tag.count}</p>
                  </div>
                  <MoreHorizontal className="h-4 w-4 shrink-0 text-[#9ba29d]" />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-[#eeeef0] bg-[#faf9fc] p-3.5">
                <p className="text-[11px] font-semibold text-[#35303f]">Keep things clear</p>
                <p className="mt-1.5 text-[10px] leading-[1.55] text-[#85808f]">Use colors to spot a topic or campaign at a glance.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["#a78bfa", "#f5a6bd", "#78bca2", "#e9bd69", "#80aee8"].map((c) => <span key={c} className="h-4 w-4 rounded-full" style={{ background: c }} />)}
                </div>
              </div>
              <div className="feature-stat">
                <p className="feature-mini-label">Shared workspace</p>
                <p className="mt-1 text-[19px] font-semibold tracking-[-.04em] text-[#29332e]">Everyone</p>
                <p className="mt-1 text-[10px] leading-[1.45] text-[#8c948f]">Your organization can use the same tags.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SecurityPreview() {
  return (
    <div className="feature-window">
      <div className="feature-window-top">
        <span className="flex items-center gap-2"><LockKeyhole className="h-3.5 w-3.5" /> Settings <span className="text-[#c0c6c1]">/</span> Security</span>
        <span className="text-[10px] font-semibold text-[#6b8c7c]">Account protected</span>
      </div>
      <div className="feature-window-body">
        <div className="feature-scroll-viewport">
        <div className="feature-scroll-content security-scroll mx-auto max-w-[500px] space-y-3 pb-10">
        <div className="security-card">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#548a70]"><ShieldCheck className="h-5 w-5" /></div>
              <div>
                <p className="text-[13px] font-semibold text-[#202b27]">Two-factor authentication</p>
                <p className="mt-1 text-[10px] text-[#8b948e]">An extra step when you sign in</p>
              </div>
            </div>
            <span className="rounded-full bg-[#e8f5ed] px-2.5 py-1 text-[9px] font-semibold text-[#43845c]">Enabled</span>
          </div>
          <div className="mt-5 space-y-2.5">
            <div className="feature-option selected">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6f1eb] text-[#51856c]"><Smartphone className="h-4 w-4" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#29332e]">Authenticator app</p>
                <p className="mt-1 text-[9.5px] text-[#8b948e]">A time-based six-digit code</p>
              </div>
              <span className="flex items-center gap-1 text-[9px] font-semibold text-[#56866e]"><Check className="h-3 w-3" /> Active</span>
            </div>
            <div className="feature-option">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3f4f2] text-[#7b847e]"><Mail className="h-4 w-4" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#29332e]">Email code</p>
                <p className="mt-1 text-[9.5px] text-[#8b948e]">Receive a six-digit code by email</p>
              </div>
              <span className="text-[9px] text-[#8b948e]">Alternative</span>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-[#e9ece8] bg-[#fafbf9] p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold text-[#3d4841]">Sign-in verification</p>
              <span className="flex items-center gap-1 text-[9px] font-medium text-[#659178]"><CircleCheck className="h-3 w-3" /> Required</span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              {Array.from({ length: 6 }, (_, index) => <span key={index} className="feature-code-cell">•</span>)}
            </div>
            <p className="mt-2 text-center text-[9px] text-[#969e98]">Enter the code from your chosen method</p>
          </div>
        </div>
        <div className="feature-stat">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-[#29332e]">Recent security activity</p>
            <span className="text-[9px] text-[#8b948e]">Last 7 days</span>
          </div>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[10px] text-[#65706a]"><Smartphone className="h-3.5 w-3.5" /> New sign-in verified</span>
              <span className="text-[9px] text-[#929a94]">Today</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[10px] text-[#65706a]"><Mail className="h-3.5 w-3.5" /> Email method available</span>
              <span className="text-[9px] text-[#929a94]">Yesterday</span>
            </div>
          </div>
        </div>
        <div className="feature-stat">
          <p className="text-[11px] font-semibold text-[#29332e]">Account protection</p>
          <p className="mt-1.5 text-[10px] leading-[1.55] text-[#87918a]">Use two-step verification to add an extra check whenever your account needs to confirm it is really you.</p>
        </div>
        <div className="feature-stat">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold text-[#29332e]">How sign-in verification works</p>
            <span className="text-[9px] text-[#8b948e]">3 steps</span>
          </div>
          <div className="mt-4 space-y-4">
            <div className="feature-step">
              <span className="feature-step-number">01</span>
              <div>
                <p className="text-[10px] font-semibold text-[#3d4841]">Choose a method</p>
                <p className="mt-1 text-[9px] leading-[1.5] text-[#89928c]">Use an authenticator app or an email verification code.</p>
              </div>
            </div>
            <div className="feature-step">
              <span className="feature-step-number">02</span>
              <div>
                <p className="text-[10px] font-semibold text-[#3d4841]">Confirm it is you</p>
                <p className="mt-1 text-[9px] leading-[1.5] text-[#89928c]">Enter the temporary six-digit code at sign-in.</p>
              </div>
            </div>
            <div className="feature-step">
              <span className="feature-step-number">03</span>
              <div>
                <p className="text-[10px] font-semibold text-[#3d4841]">Access your account</p>
                <p className="mt-1 text-[9px] leading-[1.5] text-[#89928c]">Continue once the verification has been accepted.</p>
              </div>
            </div>
          </div>
        </div>
        </div>
        </div>
      </div>
    </div>
  );
}

function CommunityPreview() {
  const comments = [
    { name: "Maya R.", initials: "MR", time: "2h ago", text: "Which camera did you use for this shot?", unread: true },
    { name: "Julien B.", initials: "JB", time: "5h ago", text: "This was exactly what I needed to see. Thanks!" },
    { name: "Sana K.", initials: "SK", time: "Yesterday", text: "Would love to see the full process in another video." },
    { name: "Inès M.", initials: "IM", time: "Yesterday", text: "The details in this one are incredible." },
    { name: "Noah D.", initials: "ND", time: "2 days ago", text: "Can you share the setup you used for this video?" },
    { name: "Lina P.", initials: "LP", time: "2 days ago", text: "I came here from the last post. Really useful series." },
    { name: "Thomas G.", initials: "TG", time: "3 days ago", text: "This helped me understand the process much better." },
    { name: "Emma V.", initials: "EV", time: "3 days ago", text: "Could you make a follow-up about the materials?" },
  ];

  return (
    <div className="feature-window">
      <div className="feature-window-top">
        <span className="flex items-center gap-2"><MessageCircle className="h-3.5 w-3.5" /> Community</span>
        <span className="flex items-center gap-1.5 rounded-full border border-[#eceeea] px-2.5 py-1 text-[9px] font-semibold text-[#5b655f]"><Youtube className="h-3.5 w-3.5 text-[#e34d4d]" /> YouTube <ChevronDown className="h-3 w-3" /></span>
      </div>
      <div className="feature-window-body">
        <div className="mb-3 flex items-center justify-between border-b border-[#eff0ed] pb-3">
          <div className="flex gap-4 text-[10px]">
            <span className="border-b-2 border-[#253c35] pb-2 font-semibold text-[#28342e]">Comments <span className="ml-1 rounded-full bg-[#eef4ef] px-1.5 py-0.5 text-[8px]">8</span></span>
            <span className="pb-2 text-[#929a94]">By post</span>
          </div>
          <span className="flex items-center gap-1 text-[9px] text-[#87918a]"><Search className="h-3 w-3" /> Filter</span>
        </div>
        <div className="feature-scroll-viewport">
          <div className="feature-scroll-content community-scroll space-y-2.5 pb-12">
            {comments.map((comment) => (
              <div key={comment.name} className="feature-comment">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9eee9] text-[9px] font-semibold text-[#53665b]">{comment.initials}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] font-semibold text-[#303a34]">{comment.name}</p>
                      <span className="text-[9px] text-[#a0a8a2]">{comment.time}</span>
                      {comment.unread && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#6d9d83]" />}
                    </div>
                    <p className="mt-1.5 text-[10px] leading-[1.5] text-[#6d7770]">{comment.text}</p>
                    <div className="mt-2 flex items-center gap-3 text-[9px] font-medium text-[#526c5d]">
                      <span>Reply</span><span className="text-[#a0a8a2]">Mark as read</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="rounded-xl border border-[#dfe8e1] bg-[#f7faf7] p-3">
              <p className="text-[9px] font-semibold text-[#45564a]">Reply to Maya R.</p>
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#e6ebe6] bg-white px-3 py-2.5">
                <span className="text-[9px] text-[#a0a8a2]">Write a reply…</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#29443a] text-white"><ArrowRight className="h-3 w-3" /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureSection({
  color,
  kicker,
  title,
  description,
  children,
}: {
  color: string;
  kicker: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="product-feature-row">
      <div className="product-feature-sticky">
        <div className="product-feature-inner">
          <article className="product-feature-panel">
            <div className="feature-copy self-center" style={{ "--feature-dot": color } as CSSProperties}>
              <p className="feature-kicker">{kicker}</p>
              <h2 className="feature-title">{title}</h2>
              <p className="feature-description">{description}</p>
              <FeatureLink />
            </div>
            <div className="feature-art self-center" style={{ "--feature-bg": color === "#9d8bd9" ? "#e5dcff" : color === "#79a993" ? "#dcecf4" : "#dcebe1" } as CSSProperties}>
              {children}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default function ProductFeatureShowcase() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canPin = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
    if (!root || !canPin) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>(".product-feature-row", root);
      rows.forEach((row) => {
        const viewport = row.querySelector<HTMLElement>(".feature-scroll-viewport");
        const content = row.querySelector<HTMLElement>(".feature-scroll-content");
        if (!viewport || !content) return;

        gsap.to(content, {
          y: () => -Math.max(0, content.scrollHeight - viewport.clientHeight),
          ease: "none",
          scrollTrigger: {
            trigger: row,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        });
      });

      // Recalcule les distances après que les dimensions des panneaux sont posées.
      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="product-feature-story">
      <style>{SHOWCASE_STYLES}</style>
      <FeatureSection
        color="#9d8bd9"
        kicker="Créer / Tags"
        title="Toutes vos idées, organisées."
        description="Créez vos propres tags, choisissez leurs couleurs et retrouvez rapidement vos idées et publications. Gardez une organisation cohérente dans tout votre espace."
      >
        <TagsPreview />
      </FeatureSection>
      <FeatureSection
        color="#79a993"
        kicker="Protéger / 2FA"
        title="Sécurisez chaque connexion."
        description="Ajoutez une deuxième vérification à votre compte Stone. Utilisez une application d’authentification ou recevez un code à six chiffres par e-mail."
      >
        <SecurityPreview />
      </FeatureSection>
      <FeatureSection
        color="#80a893"
        kicker="Échanger / Community"
        title="Gardez le fil de vos conversations."
        description="Retrouvez les commentaires de vos vidéos YouTube dans un espace dédié. Consultez les messages, suivez ceux qui restent à traiter et répondez depuis Stone."
      >
        <CommunityPreview />
      </FeatureSection>
      <div className="feature-scroll-hint" aria-hidden="true">Faites défiler pour explorer</div>
    </section>
  );
}
