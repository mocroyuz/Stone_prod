import { Building2, HandHelping, Search, Sparkles } from "lucide-react";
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

/* FLOWLINE + LIVING PATH: the dotted track drifts while a soft stroke grows across it. */
.how-connector {
  position: absolute;
  z-index: 0;
  top: 34px;
  height: 2px;
  width: calc(33.333333% - 68px);
  background: repeating-linear-gradient(90deg, #e2def5 0 5px, transparent 5px 12px);
  background-size: 24px 2px;
  animation: how-flowline 1.6s linear infinite;
  pointer-events: none;
}
.how-connector::before,
.how-connector::after {
  position: absolute;
  border-radius: 50%;
  content: "";
}
.how-connector::before {
  top: -3px;
  left: 0;
  z-index: 3;
  width: 8px;
  height: 8px;
  background: var(--dot-start);
  animation: how-soft-connection 3.2s ease-in-out infinite;
}
.how-connector-flow {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(90deg, var(--dot-start), var(--dot-end));
  opacity: .58;
  transform: scaleX(0);
  transform-origin: left center;
  animation: how-living-path 3.2s ease-in-out infinite;
}
.how-connector-runner {
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  width: 22px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--dot-start), #fff, var(--dot-end));
  box-shadow: 0 0 9px color-mix(in srgb, var(--dot-end) 75%, transparent);
  animation: how-line-travel 3.2s linear infinite;
}
.how-connector-spark {
  position: absolute;
  z-index: 4;
  top: -7px;
  left: 0;
  width: 13px;
  height: 13px;
  color: var(--dot-end);
  stroke-width: 2;
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--dot-end) 65%, transparent));
  animation: how-spark-bridge 3.2s ease-in-out infinite;
}
.how-connector-end {
  position: absolute;
  z-index: 3;
  top: -3px;
  right: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--dot-end);
  animation: how-soft-connection 3.2s ease-in-out infinite;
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
.how-connector-two .how-connector-flow,
.how-connector-two .how-connector-runner,
.how-connector-two .how-connector-spark {
  animation-delay: -1.6s;
}
.how-connector-two::before,
.how-connector-two .how-connector-end {
  animation-delay: -1.6s;
}

/* CONTINUOUS JOURNEY: one signal crosses both links in a single uninterrupted pass. */
.how-journey-runner {
  position: absolute;
  z-index: 1;
  top: 29px;
  left: calc(16.666667% + 34px);
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #8d78e4;
  box-shadow: 0 0 0 3px rgba(141,120,228,.16), 0 0 13px rgba(141,120,228,.55);
  pointer-events: none;
  animation: how-continuous-journey 3.2s linear infinite;
}
.how-step {
  position: relative;
  z-index: 2;
  min-width: 0;
  padding: 0 14px;
  text-align: center;
  --step-delay: 0s;
}
.how-step-2 { --step-delay: 1.0667s; }
.how-step-3 { --step-delay: 2.1333s; }

/* PULSE RELAY + PROGRESSIVE BLOOM + SYNCHRO. */
.how-icon {
  position: relative;
  isolation: isolate;
  display: flex;
  width: 68px;
  height: 68px;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border-radius: 14px;
  color: #fff;
  animation:
    how-progressive-bloom 3.2s ease-in-out infinite,
    how-pulse-relay 3.2s ease-in-out infinite;
  animation-delay: var(--step-delay), var(--step-delay);
}
.how-icon::before {
  position: absolute;
  z-index: -1;
  inset: -7px;
  border: 1px dashed rgba(139, 119, 222, .32);
  border-radius: 20px;
  content: "";
  animation: how-orbit-signal 8s linear infinite;
}
/* ECHO MOTION: a quiet expanding ring follows each icon's relay pulse. */
.how-icon::after {
  position: absolute;
  z-index: -2;
  inset: -3px;
  border: 1px solid rgba(139, 119, 222, .3);
  border-radius: 17px;
  content: "";
  opacity: 0;
  animation: how-echo-motion 3.2s ease-out infinite;
  animation-delay: var(--step-delay);
}
.how-icon svg {
  position: relative;
  z-index: 1;
  width: 23px;
  height: 23px;
  stroke-width: 1.8;
  animation: how-synchro 3.2s ease-in-out infinite;
  animation-delay: var(--step-delay);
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

/* DOMINO FLOW: text follows each icon in the same left-to-right sequence. */
.how-step-title {
  margin: 37px 0 0;
  color: #111;
  font-size: clamp(15px, 1.35vw, 18px);
  font-weight: 650;
  letter-spacing: -.035em;
  line-height: 1.25;
  animation: how-domino-flow 3.2s ease-in-out infinite;
  animation-delay: var(--step-delay);
}
.how-step-description {
  max-width: 235px;
  margin: 12px auto 0;
  color: #353535;
  font-size: clamp(11px, .95vw, 13px);
  font-weight: 400;
  letter-spacing: -.012em;
  line-height: 1.55;
  animation: how-domino-flow 3.2s ease-in-out infinite;
  animation-delay: calc(var(--step-delay) + 90ms);
}

@keyframes how-flowline {
  to { background-position: -24px 0; }
}
@keyframes how-living-path {
  0% { transform: scaleX(0); opacity: .15; }
  65% { transform: scaleX(1); opacity: .75; }
  100% { transform: scaleX(1); opacity: .15; }
}
@keyframes how-line-travel {
  0% { left: 0; opacity: 0; }
  8% { opacity: 1; }
  86% { opacity: 1; }
  100% { left: calc(100% - 22px); opacity: 0; }
}
@keyframes how-spark-bridge {
  0% { left: 0; opacity: 0; transform: scale(.6) rotate(-25deg); }
  12% { opacity: 1; }
  75% { opacity: 1; transform: scale(1) rotate(25deg); }
  100% { left: calc(100% - 13px); opacity: 0; transform: scale(.65) rotate(65deg); }
}
@keyframes how-soft-connection {
  0%, 100% { transform: scale(1); opacity: .78; }
  48% { transform: scale(1.65); opacity: 1; }
}
@keyframes how-continuous-journey {
  0% { left: calc(16.666667% + 34px); opacity: 0; }
  5% { opacity: 1; }
  95% { opacity: 1; }
  100% { left: calc(83.333333% - 46px); opacity: 0; }
}
@keyframes how-progressive-bloom {
  0%, 100% { transform: scale(1); }
  42% { transform: scale(1.055); }
  58% { transform: scale(1.015); }
}
@keyframes how-pulse-relay {
  0%, 18%, 100% {
    box-shadow: 0 14px 26px rgba(90, 90, 110, .12);
    filter: saturate(1);
  }
  42% {
    box-shadow: 0 0 0 7px rgba(151, 125, 232, .09), 0 16px 32px rgba(90, 90, 110, .2);
    filter: saturate(1.12);
  }
}
@keyframes how-synchro {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  35% { transform: translateY(-2px) rotate(-5deg); }
  65% { transform: translateY(0) rotate(4deg); }
}
@keyframes how-domino-flow {
  0%, 18%, 100% { transform: translateY(0); opacity: 1; }
  38% { transform: translateY(-3px); opacity: .82; }
  52% { transform: translateY(0); opacity: 1; }
}
@keyframes how-orbit-signal {
  to { transform: rotate(360deg); }
}
@keyframes how-echo-motion {
  0% { transform: scale(.9); opacity: 0; }
  20% { opacity: .55; }
  75% { opacity: 0; }
  100% { transform: scale(1.75); opacity: 0; }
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
  .how-connector,
  .how-journey-runner { display: none; }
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
                <span className="how-connector-flow" />
                <span className="how-connector-runner" />
                <Sparkles className="how-connector-spark" />
                <span className="how-connector-end" />
              </span>
              <span className="how-connector how-connector-two" aria-hidden="true">
                <span className="how-connector-flow" />
                <span className="how-connector-runner" />
                <Sparkles className="how-connector-spark" />
                <span className="how-connector-end" />
              </span>
              <span className="how-journey-runner" aria-hidden="true" />

              {STEPS.map((step, index) => (
                <article className={`how-step how-step-${index + 1}`} key={step.title}>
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
