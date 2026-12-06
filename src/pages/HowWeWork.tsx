import { Nav } from "./Landing";

const STEPS = [
  { title: "Connect your channels", step: "STEP 01" },
  { title: "Plan your content", step: "STEP 02" },
  { title: "Create with your team", step: "STEP 03" },
  { title: "Publish and improve", step: "STEP 04", featured: true },
];

const PAGE_STYLES = `
.how-page {
  min-height: 100svh;
  padding-top: 76px;
  box-sizing: border-box;
  overflow: hidden;
  background: #f2f2f2;
  color: #111;
  font-family: 'Urbanist', 'Inter', ui-sans-serif, system-ui, sans-serif;
}
.how-board {
  position: relative;
  isolation: isolate;
  min-height: calc(100svh - 76px);
  padding: 46px clamp(24px, 3.55vw, 56px) 150px;
  box-sizing: border-box;
  overflow: hidden;
}
.how-board-inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1540px;
  margin: 0 auto;
}
.how-heading {
  display: grid;
  grid-template-columns: minmax(190px, 0.34fr) minmax(0, 1.66fr);
  align-items: start;
  gap: clamp(24px, 4vw, 64px);
  margin-bottom: 78px;
}
.how-eyebrow {
  margin: 2px 0 0;
  color: #777;
  font-size: clamp(14px, 1.35vw, 18px);
  font-weight: 750;
  letter-spacing: -.035em;
  line-height: 1.2;
  text-transform: uppercase;
}
.how-title {
  max-width: 1050px;
  margin: 0;
  color: #111;
  font-size: clamp(29px, 2.75vw, 41px);
  font-weight: 450;
  letter-spacing: -.045em;
  line-height: 1.13;
}
.how-directions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 22px;
}
.how-direction {
  display: flex;
  width: 72px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
}
.how-direction-light {
  background: rgba(255,255,255,.82);
  color: #888;
}
.how-direction-dark {
  background: #090909;
  color: #dedede;
}
.how-direction svg {
  width: 22px;
  height: 22px;
}
.how-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(12px, 1.55vw, 20px);
}
.how-step-card {
  position: relative;
  display: flex;
  min-height: 234px;
  flex-direction: column;
  justify-content: space-between;
  padding: 18px 20px 14px;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.72);
  border-radius: 16px;
  background: rgba(255,255,255,.86);
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
  color: #111;
}
.how-step-card-featured {
  border-color: #bdbdbd;
  background: #c9c9c9;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
.how-step-title {
  max-width: 12ch;
  margin: 0;
  font-size: clamp(17px, 1.55vw, 23px);
  font-weight: 450;
  letter-spacing: -.035em;
  line-height: 1.18;
  text-transform: uppercase;
}
.how-step-meta {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-size: 10px;
  font-weight: 650;
  letter-spacing: -.015em;
  line-height: 1;
  text-transform: uppercase;
}
.how-step-plus {
  font-size: 15px;
  font-weight: 400;
  line-height: .8;
}
.how-road {
  position: absolute;
  z-index: 1;
  top: 205px;
  left: 0;
  width: 100%;
  height: 360px;
  overflow: visible;
  pointer-events: none;
}
@media (max-width: 900px) {
  .how-board {
    padding: 42px 24px 160px;
  }
  .how-heading {
    grid-template-columns: 1fr;
    gap: 18px;
    margin-bottom: 48px;
  }
  .how-eyebrow {
    font-size: 14px;
  }
  .how-title {
    max-width: 760px;
    font-size: clamp(30px, 5vw, 40px);
  }
  .how-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .how-step-card {
    min-height: 210px;
  }
  .how-step-title {
    font-size: clamp(18px, 2.8vw, 23px);
  }
  .how-road {
    top: 355px;
    height: 380px;
  }
}
@media (max-width: 560px) {
  .how-board {
    padding: 34px 18px 140px;
  }
  .how-heading {
    gap: 15px;
    margin-bottom: 35px;
  }
  .how-title {
    font-size: clamp(28px, 8vw, 36px);
    line-height: 1.12;
  }
  .how-directions {
    margin-bottom: 18px;
  }
  .how-direction {
    width: 62px;
    height: 34px;
    border-radius: 11px;
  }
  .how-steps {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .how-step-card {
    min-height: 172px;
    padding: 18px 18px 15px;
  }
  .how-step-title {
    max-width: 15ch;
    font-size: 22px;
  }
  .how-road {
    top: 560px;
    height: 420px;
    width: 150%;
    left: -25%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .how-step-card {
    scroll-behavior: auto;
  }
}
`;

function DirectionMarks() {
  return (
    <div className="how-directions" aria-hidden="true">
      <span className="how-direction how-direction-light">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M3 12h17M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="how-direction how-direction-dark">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M3 12h17M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function Road() {
  return (
    <svg
      className="how-road"
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M-70 238 C105 95 235 62 386 108 C535 154 627 273 790 292 C956 311 1084 263 1200 190 C1305 124 1390 86 1510 126"
        stroke="#bcbcbc"
        strokeWidth="66"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-70 238 C105 95 235 62 386 108 C535 154 627 273 790 292 C956 311 1084 263 1200 190 C1305 124 1390 86 1510 126"
        stroke="#171717"
        strokeWidth="2"
        strokeDasharray="3 8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(744 281) rotate(31)">
        <rect x="-18" y="-9" width="36" height="18" rx="5" fill="#111" />
        <rect x="-9" y="-6" width="18" height="12" rx="2.5" fill="#d2d2d2" />
        <rect x="-14" y="-11" width="7" height="3" rx="1.2" fill="#111" />
        <rect x="7" y="-11" width="7" height="3" rx="1.2" fill="#111" />
        <rect x="-14" y="8" width="7" height="3" rx="1.2" fill="#111" />
        <rect x="7" y="8" width="7" height="3" rx="1.2" fill="#111" />
      </g>
    </svg>
  );
}

export default function HowWeWork() {
  return (
    <>
      <Nav />
      <style>{PAGE_STYLES}</style>
      <main className="how-page">
        <section className="how-board" aria-labelledby="how-we-work-title">
          <Road />
          <div className="how-board-inner">
            <header className="how-heading">
              <p className="how-eyebrow">(ABOUT THE PROJECT)</p>
              <h1 className="how-title" id="how-we-work-title">
                A clearer process for planning, creating and publishing across every social channel.
              </h1>
            </header>

            <DirectionMarks />

            <div className="how-steps">
              {STEPS.map((step) => (
                <article
                  className={`how-step-card${step.featured ? " how-step-card-featured" : ""}`}
                  key={step.step}
                >
                  <h2 className="how-step-title">{step.title}</h2>
                  <p className="how-step-meta">
                    {step.step}
                    <span className="how-step-plus" aria-hidden="true">+</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
