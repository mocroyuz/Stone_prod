import { Building2, HandHelping, Search } from "lucide-react";
import { Nav } from "./Landing";

const PAGE_STYLES = `
.how-page {
  min-height: 100svh;
  display: block;
  box-sizing: border-box;
  padding: 76px 0 0;
  background: #fff;
  color: #111;
  font-family: 'Urbanist', 'Inter', ui-sans-serif, system-ui, sans-serif;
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
.how-content {
  position: absolute;
  top: 30.8%;
  left: 0;
  width: 100%;
}
.how-title {
  margin: 0 0 53px;
  color: #111;
  font-size: clamp(26px, 2.45vw, 34px);
  font-weight: 600;
  letter-spacing: -.045em;
  line-height: 1.12;
  text-align: center;
}
.how-process {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: 88%;
  max-width: 1100px;
  margin: 0 auto;
}
.how-connector {
  position: absolute;
  z-index: 0;
  top: 34px;
  height: 0;
  width: calc(33.333333% - 68px);
  border-top: 2px dashed #e2def5;
  pointer-events: none;
}
.how-connector::before,
.how-connector::after {
  position: absolute;
  border-radius: 50%;
  content: "";
}
.how-connector::before {
  top: -4px;
  left: 0;
  width: 8px;
  height: 8px;
  background: var(--dot-start);
}
.how-connector-runner {
  position: absolute;
  z-index: 1;
  top: -1px;
  left: 0;
  width: 22px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--dot-start), var(--dot-end));
  box-shadow: 0 0 9px color-mix(in srgb, var(--dot-end) 55%, transparent);
  animation: how-line-travel 3.2s linear infinite;
}
.how-connector-end {
  position: absolute;
  top: -4px;
  right: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--dot-end);
}
@keyframes how-line-travel {
  0% { left: 0; opacity: 0; }
  8% { opacity: 1; }
  86% { opacity: 1; }
  100% { left: calc(100% - 22px); opacity: 0; }
}
.how-connector-one {
  left: calc(16.666667% + 34px);
  --dot-start: #9871ed;
  --dot-end: #5bd4e6;
}
.how-connector-two {
  left: calc(50% + 34px);
  --dot-start: #5bd4e6;
  --dot-end: #9871ed;
}
.how-connector-two .how-connector-runner {
  animation-delay: -1.6s;
}
.how-step {
  position: relative;
  z-index: 1;
  min-width: 0;
  padding: 0 14px;
  text-align: center;
}
.how-icon {
  display: flex;
  width: 68px;
  height: 68px;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border-radius: 14px;
  color: #fff;
}
.how-icon svg {
  width: 23px;
  height: 23px;
  stroke-width: 1.8;
}
.how-icon-research {
  background: #9970ed;
  box-shadow: 0 14px 26px rgba(153,112,237,.18);
}
.how-icon-plan {
  background: #55d5e8;
  box-shadow: 0 14px 26px rgba(85,213,232,.19);
}
.how-icon-publish {
  background: #e6a5dc;
  box-shadow: 0 14px 26px rgba(230,165,220,.2);
}
.how-step-title {
  margin: 37px 0 0;
  color: #111;
  font-size: clamp(15px, 1.35vw, 18px);
  font-weight: 650;
  letter-spacing: -.035em;
  line-height: 1.25;
}
.how-step-description {
  max-width: 235px;
  margin: 12px auto 0;
  color: #353535;
  font-size: clamp(11px, .95vw, 13px);
  font-weight: 400;
  letter-spacing: -.012em;
  line-height: 1.55;
}
@media (min-width: 1500px) {
  .how-process { max-width: 1160px; }
}
@media (max-width: 900px) {
  .how-page { padding: 76px 0 0; }
  .how-canvas {
    width: 100%;
    height: calc(100svh - 76px);
    min-height: 620px;
  }
  .how-content { top: 27%; }
  .how-process { width: 94%; }
  .how-title { margin-bottom: 48px; }
  .how-step { padding: 0 8px; }
}
@media (max-width: 640px) {
  .how-page {
    display: block;
    min-height: 100svh;
    padding: 76px 0 0;
    background: #fff;
  }
  .how-canvas {
    width: 100%;
    height: auto;
    min-height: calc(100svh - 76px);
    max-height: none;
    overflow: visible;
    background: #fff;
  }
  .how-content {
    position: relative;
    top: auto;
    left: auto;
    padding: 54px 20px 60px;
    box-sizing: border-box;
  }
  .how-title {
    margin-bottom: 42px;
    font-size: 30px;
  }
  .how-process {
    grid-template-columns: 1fr;
    gap: 42px;
    width: 100%;
  }
  .how-connector { display: none; }
  .how-step { padding: 0 8px; }
  .how-step-title {
    margin-top: 19px;
    font-size: 17px;
  }
  .how-step-description {
    max-width: 270px;
    margin-top: 8px;
    font-size: 13px;
  }
}
/* Explicit page animation requested: keep the route indicator moving. */
`;

const STEPS = [
  {
    title: "Connect your channels",
    description: "Bring all your social accounts together in one clear, shared workspace.",
    icon: <Search aria-hidden="true" />,
    iconClass: "how-icon-research",
  },
  {
    title: "Plan your content",
    description: "Organise ideas, prepare posts and coordinate your publishing calendar.",
    icon: <HandHelping aria-hidden="true" />,
    iconClass: "how-icon-plan",
  },
  {
    title: "Publish and improve",
    description: "Schedule across your channels and use insights to understand what works.",
    icon: <Building2 aria-hidden="true" />,
    iconClass: "how-icon-publish",
  },
];

export default function HowWeWork() {
  return (
    <>
      <Nav />
      <style>{PAGE_STYLES}</style>
      <main className="how-page">
        <section className="how-canvas" aria-labelledby="how-we-work-title">
          <div className="how-content">
            <h1 className="how-title" id="how-we-work-title">How it works?</h1>

            <div className="how-process">
              <span className="how-connector how-connector-one" aria-hidden="true">
                <span className="how-connector-runner" />
                <span className="how-connector-end" />
              </span>
              <span className="how-connector how-connector-two" aria-hidden="true">
                <span className="how-connector-runner" />
                <span className="how-connector-end" />
              </span>

              {STEPS.map((step) => (
                <article className="how-step" key={step.title}>
                  <div className={`how-icon ${step.iconClass}`}>
                    {step.icon}
                  </div>
                  <h2 className="how-step-title">{step.title}</h2>
                  <p className="how-step-description">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
