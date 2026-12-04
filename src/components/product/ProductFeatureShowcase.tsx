import { useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight, Check, ChevronDown, CircleCheck, LockKeyhole, Mail,
  MessageCircle, MoreHorizontal, Plus, Search, ShieldCheck, Smartphone,
  Tag, Youtube,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_STYLES = `
.product-feature-story{position:relative;height:100svh;min-height:680px;overflow:hidden;background:#fbfaf8}
.product-feature-inner{position:relative;height:100%;margin-inline:auto;max-width:1440px;padding-inline:clamp(24px,5vw,76px)}
.product-feature-panel{position:absolute;inset:0;display:grid;grid-template-columns:minmax(290px,.78fr) minmax(0,1.22fr);align-items:center;gap:clamp(32px,5vw,80px);padding:112px clamp(24px,5vw,76px) 72px;opacity:0;visibility:hidden;transform:translate3d(0,26px,0)}
.product-feature-panel.is-active{opacity:1;visibility:visible;transform:none}
.feature-copy{max-width:430px}
.feature-kicker{display:flex;align-items:center;gap:10px;font-size:10px;font-weight:650;letter-spacing:.18em;text-transform:uppercase;color:#69736e}
.feature-kicker:before{content:"";width:7px;height:7px;border-radius:99px;background:var(--feature-dot,#9b8ad7)}
.feature-title{margin-top:22px;font-size:clamp(38px,4.2vw,58px);line-height:1.02;letter-spacing:-.06em;font-weight:500;color:#202b27}
.feature-description{margin-top:20px;max-width:385px;font-size:15px;line-height:1.72;color:#65706a}
.feature-link{display:inline-flex;align-items:center;gap:10px;margin-top:30px;border-radius:999px;background:#263d38;color:#fff;padding:13px 20px;font-size:13px;font-weight:600;transition:transform .25s ease,background .25s ease}
.feature-link:hover{transform:translateY(-2px);background:#172a26}
.feature-art{position:relative;margin-left:auto;width:100%;max-width:780px;height:min(68svh,610px);min-height:430px;overflow:hidden;border-radius:26px;padding:clamp(18px,3vw,42px);background:var(--feature-bg,#e5dcff)}
.feature-art:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 85% 12%,rgba(255,255,255,.55),transparent 42%);pointer-events:none}
.feature-window{position:relative;height:100%;width:100%;overflow:hidden;border:1px solid rgba(32,43,39,.08);border-radius:13px;background:#fff;box-shadow:0 20px 55px -28px rgba(37,44,40,.28)}
.feature-window-top{height:47px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eeefec;padding:0 20px;font-size:11px;color:#737b76}
.feature-window-body{position:relative;height:calc(100% - 47px);overflow:hidden;padding:20px}
.feature-tag-row{display:flex;align-items:center;gap:11px;border:1px solid #eceeea;border-radius:11px;background:#fff;padding:12px 13px;box-shadow:0 3px 12px rgba(23,37,30,.025)}
.feature-mini-label{font-size:10px;line-height:1.35;color:#919993}
.feature-mini-title{font-size:12px;font-weight:650;color:#29332e}
.feature-stat{border:1px solid #eceeea;border-radius:12px;background:#fafbf9;padding:15px}
.feature-option{display:flex;align-items:center;gap:12px;border:1px solid #e8ebe7;border-radius:13px;padding:14px;background:#fff}
.feature-option.selected{border-color:#7aa695;background:#f4faf6;box-shadow:0 0 0 2px rgba(122,166,149,.12)}
.feature-code-cell{display:flex;align-items:center;justify-content:center;height:42px;width:38px;border:1px solid #e5e9e5;border-radius:9px;background:#fafbf9;font-size:18px;font-weight:650;color:#24342d}
.feature-comment{border:1px solid #eceeea;border-radius:12px;background:#fff;padding:13px}
.feature-scroll-hint{position:absolute;bottom:22px;left:50%;display:flex;transform:translateX(-50%);align-items:center;gap:9px;color:#8a928d;font-size:10px;letter-spacing:.1em;text-transform:uppercase}
.feature-scroll-hint:after{content:"";display:block;width:34px;height:1px;background:#cbd2cc}
@media(max-width:1023px){
 .product-feature-story{height:auto;min-height:0;overflow:visible}
 .product-feature-inner{height:auto;padding-inline:22px}
 .product-feature-panel,.product-feature-panel.is-active{position:relative;inset:auto;display:flex;flex-direction:column;align-items:stretch;gap:26px;padding:76px 0 42px;opacity:1!important;visibility:visible!important;transform:none!important}
 .product-feature-panel+.product-feature-panel{border-top:1px solid #e9ebe7}
 .feature-copy{max-width:620px}
 .feature-title{max-width:560px;font-size:clamp(38px,8vw,54px)}
 .feature-description{max-width:560px}
 .feature-art{height:clamp(390px,65vw,520px);min-height:0;max-width:none;padding:22px}
 .feature-scroll-hint{display:none}
}
@media(max-width:560px){
 .product-feature-inner{padding-inline:18px}
 .product-feature-panel,.product-feature-panel.is-active{padding:62px 0 34px}
 .feature-art{height:390px;padding:13px;border-radius:19px}
 .feature-window-top{height:42px;padding-inline:13px}
 .feature-window-body{height:calc(100% - 42px);padding:13px}
 .feature-link{margin-top:22px}
}
@media(prefers-reduced-motion:reduce){.feature-link{transition:none}.product-feature-story{height:auto;min-height:0;overflow:visible}.product-feature-inner{height:auto}.product-feature-panel,.product-feature-panel.is-active{position:relative;inset:auto;display:flex;flex-direction:column;align-items:stretch;gap:26px;padding:76px 0 42px;opacity:1!important;visibility:visible!important;transform:none!important}.product-feature-panel+.product-feature-panel{border-top:1px solid #e9ebe7}.feature-scroll-hint{display:none}}
`;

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
        <div className="relative h-[calc(100%-58px)] overflow-hidden">
          <div className="tag-scroll grid grid-cols-[minmax(0,1fr)_minmax(115px,.78fr)] gap-3 pb-12">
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
        <div className="security-card mx-auto max-w-[500px]">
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
      </div>
    </div>
  );
}

function CommunityPreview() {
  const comments = [
    { name: "Maya R.", initials: "MR", time: "2h ago", text: "Which camera did you use for this shot?", unread: true },
    { name: "Julien B.", initials: "JB", time: "5h ago", text: "This was exactly what I needed to see. Thanks!" },
    { name: "Sana K.", initials: "SK", time: "Yesterday", text: "Would love to see the full process in another video." },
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
        <div className="relative h-[calc(100%-42px)] overflow-hidden">
          <div className="community-scroll space-y-2.5 pb-12">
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

export default function ProductFeatureShowcase() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canPin = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
    if (!root || !canPin) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".product-feature-panel", root);
      const tagsScroll = root.querySelector(".tag-scroll");
      const securityCard = root.querySelector(".security-card");
      const communityScroll = root.querySelector(".community-scroll");

      gsap.set(panels.slice(1), { autoAlpha: 0, y: 28 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + window.innerHeight * 2,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(tagsScroll, { y: -62, ease: "none", duration: 1.1 }, 0)
        .to(panels[0], { autoAlpha: 0, y: -28, duration: 0.42, ease: "power2.inOut" }, 0.8)
        .to(panels[1], { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.inOut" }, 0.8)
        .to(securityCard, { y: -20, ease: "none", duration: 0.95 }, 0.92)
        .to(panels[1], { autoAlpha: 0, y: -28, duration: 0.42, ease: "power2.inOut" }, 1.8)
        .to(panels[2], { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.inOut" }, 1.8)
        .to(communityScroll, { y: -68, ease: "none", duration: 0.95 }, 1.88);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="product-feature-story relative">
      <style>{SHOWCASE_STYLES}</style>
      <div className="product-feature-inner">
        <article className="product-feature-panel is-active" style={{ "--feature-dot": "#9d8bd9" } as CSSProperties}>
          <div className="feature-copy self-center">
            <p className="feature-kicker">Organize / Tags</p>
            <h2 className="feature-title">Give every idea a place.</h2>
            <p className="feature-description">Create your own tags, choose a color and use them to organize and filter your items. Keep one shared system that everyone in your organization can understand.</p>
            <FeatureLink />
          </div>
          <div className="feature-art self-center" style={{ "--feature-bg": "#e5dcff" } as CSSProperties}>
            <TagsPreview />
          </div>
        </article>

        <article className="product-feature-panel" style={{ "--feature-dot": "#79a993" } as CSSProperties}>
          <div className="feature-copy self-center">
            <p className="feature-kicker">Protect / 2FA</p>
            <h2 className="feature-title">More confidence at every sign-in.</h2>
            <p className="feature-description">Add a second layer of account security with a six-digit verification code. Choose an authenticator app or receive your code by email, then manage your method in Settings.</p>
            <FeatureLink />
          </div>
          <div className="feature-art self-center" style={{ "--feature-bg": "#dcecf4" } as CSSProperties}>
            <SecurityPreview />
          </div>
        </article>

        <article className="product-feature-panel" style={{ "--feature-dot": "#80a893" } as CSSProperties}>
          <div className="feature-copy self-center">
            <p className="feature-kicker">Engage / Community</p>
            <h2 className="feature-title">Keep the conversation close.</h2>
            <p className="feature-description">Follow comments on your YouTube videos from one focused inbox. Filter the conversation, mark comments as read and reply without leaving Stone.</p>
            <FeatureLink />
          </div>
          <div className="feature-art self-center" style={{ "--feature-bg": "#dcebe1" } as CSSProperties}>
            <CommunityPreview />
          </div>
        </article>
      </div>
      <div className="feature-scroll-hint" aria-hidden="true">Scroll to explore</div>
    </section>
  );
}
