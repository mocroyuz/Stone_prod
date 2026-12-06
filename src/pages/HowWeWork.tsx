import { useId } from "react";
import { Nav } from "./Landing";

const PAGE_STYLES = `
.how-page {
  min-height: 100svh;
  box-sizing: border-box;
  display: block;
  padding: 76px 0 0;
  background: #fff;
  color: #101010;
  font-family: var(--font-display, inherit);
}
.how-canvas {
  position: relative;
  width: 100%;
  max-width: none;
  height: calc(100svh - 76px);
  min-height: 620px;
  max-height: none;
  overflow: hidden;
  background: #fff;
}
.how-intro {
  position: absolute;
  z-index: 2;
  top: 17.5%;
  left: 8.65%;
  width: min(42%, 430px);
}
.how-eyebrow {
  margin: 0 0 13px;
  color: #777;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: -.015em;
  line-height: 1.2;
  text-transform: uppercase;
}
.how-title {
  max-width: 430px;
  margin: 0;
  font-size: clamp(29px, 2.55vw, 34px);
  font-weight: 650;
  letter-spacing: -.045em;
  line-height: 1.12;
}
.how-description {
  max-width: 390px;
  margin: 9px 0 0;
  color: #696a70;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.85;
}
.how-cta {
  display: inline-flex;
  min-width: 122px;
  height: 36px;
  align-items: center;
  justify-content: center;
  margin-top: 13px;
  padding: 0 20px;
  border-radius: 999px;
  background: #111;
  color: #fff;
  font-size: 11px;
  font-weight: 650;
  text-decoration: none;
  transition: background-color 180ms ease, transform 180ms ease;
}
.how-cta:hover {
  background: #333;
  transform: translateY(-1px);
}
.how-cta:focus-visible {
  outline: 2px solid #111;
  outline-offset: 3px;
}
.how-illustration {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.how-step {
  position: absolute;
  z-index: 1;
  width: 24%;
  max-width: 255px;
  color: #101010;
}
.how-step-1 { left: 17.2%; top: 68.7%; }
.how-step-2 { left: 49.6%; top: 55.8%; }
.how-step-3 { left: 73%; top: 30.5%; }
.how-step-title {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: -.025em;
  line-height: 1.35;
}
.how-step-description {
  max-width: 250px;
  margin: 5px 0 0;
  color: #707078;
  font-size: 12px;
  line-height: 1.85;
}
.how-step-number {
  display: none;
}
@media (min-width: 761px) {
  .how-step-3 .how-step-number {
    display: inline;
    position: static;
    width: auto;
    height: auto;
    margin-right: 5px;
    border-radius: 0;
    background: transparent;
    color: #111;
    font-size: 12px;
    font-weight: 700;
    vertical-align: baseline;
  }
  .how-step-3 .how-step-title {
    display: inline;
  }
}
@media (max-width: 760px) {
  .how-page {
    display: block;
    padding: 76px 0 0;
    min-height: 100svh;
    background: #fff;
  }
  .how-canvas {
    width: 100%;
    height: auto;
    min-height: calc(100svh - 76px);
    max-height: none;
    padding: 54px 27px 48px;
    overflow: hidden;
    box-sizing: border-box;
    background: #fff;
  }
  .how-intro {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
  }
  .how-eyebrow {
    margin-bottom: 14px;
    font-size: 9px;
  }
  .how-title {
    max-width: 420px;
    font-size: clamp(31px, 8vw, 42px);
    line-height: 1.08;
  }
  .how-description {
    max-width: 420px;
    margin-top: 13px;
    font-size: 13px;
    line-height: 1.7;
  }
  .how-cta {
    margin-top: 20px;
  }
  .how-illustration {
    display: none;
  }
  .how-step-list {
    display: grid;
    gap: 27px;
    margin-top: 8px;
  }
  .how-step {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
    max-width: 440px;
    padding-left: 43px;
    box-sizing: border-box;
  }
  .how-step-number {
    position: absolute;
    top: -4px;
    left: 0;
    display: flex;
    width: 27px;
    height: 27px;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #ededed;
    color: #111;
    font-size: 12px;
    font-weight: 700;
  }
  .how-step-title {
    font-size: 13px;
  }
  .how-step-description {
    max-width: 360px;
    margin-top: 6px;
    font-size: 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .how-cta { transition: none; }
  .how-cta:hover { transform: none; }
}
`;

function Step({
  number,
  title,
  children,
  className,
}: {
  number: string;
  title: string;
  children: string;
  className: string;
}) {
  return (
    <article className={`how-step ${className}`}>
      <span className="how-step-number" aria-hidden="true">{number}</span>
      <h2 className="how-step-title">{title}</h2>
      <p className="how-step-description">{children}</p>
    </article>
  );
}

export default function HowWeWork() {
  const titleId = useId();

  return (
    <>
      <Nav />
      <style>{PAGE_STYLES}</style>
      <main className="how-page">
        <section className="how-canvas" aria-labelledby={titleId}>
          <div className="how-intro">
            <h1 className="how-title" id={titleId}>
              Your best content starts<br />with a better process
            </h1>
            <p className="how-description">
              Bring your channels, planning and publishing together in one place.
              Give your team a clear workflow, from the first idea to the final post.
            </p>
            <a className="how-cta" href="/signup">Get started</a>
          </div>

          <svg
            className="how-illustration"
            viewBox="0 0 1080 742"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M846 145 C894 118 964 126 1019 145 C1062 160 1080 190 1080 238 L1080 410 C1073 453 1034 480 988 477 C937 475 887 447 864 408 C839 365 844 315 850 276 C856 226 808 174 846 145Z"
              fill="#f5f5f5"
            />

            <g fill="#f5f5f5" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700">
              <text x="310" y="566" fontSize="136">1</text>
              <text x="660" y="438" fontSize="136">2</text>
              <text x="908" y="278" fontSize="136">3</text>
            </g>

            <g
              stroke="#111"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M92 407 C125 430 169 465 210 463 C253 477 287 441 328 404 C382 355 437 349 536 360" />
              <path d="M584 362 C645 360 685 309 725 254 C762 204 788 181 811 178 C829 176 840 177 855 179" />
            </g>

            <g>
              <circle cx="210" cy="463" r="16" fill="#fff" />
              <circle cx="210" cy="463" r="8.5" fill="#c8c8c8" />
              <circle cx="560" cy="364" r="16" fill="#fff" />
              <circle cx="560" cy="364" r="8.5" fill="#c8c8c8" />
              <circle cx="811" cy="178" r="16" fill="#fff" />
              <circle cx="811" cy="178" r="12" fill="#c8c8c8" />
              <text
                x="811"
                y="178"
                fill="#111"
                fontFamily="Arial, Helvetica, sans-serif"
                fontSize="16"
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="central"
              >3</text>
            </g>
          </svg>

          <div className="how-step-list">
            <Step
              number="1"
              title="Connect your channels"
              className="how-step-1"
            >
              Bring your social accounts together in one workspace, ready to organise your content.
            </Step>
            <Step
              number="2"
              title="Plan with your team"
              className="how-step-2"
            >
              Create drafts, coordinate with your team and prepare your calendar in one place.
            </Step>
            <Step
              number="3"
              title="Publish and improve"
              className="how-step-3"
            >
              Schedule your posts across channels and use your insights to see what works best.
            </Step>
          </div>
        </section>
      </main>
    </>
  );
}
