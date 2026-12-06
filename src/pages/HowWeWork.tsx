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
  isolation: isolate;
  width: 100%;
  max-width: none;
  height: calc(100svh - 76px);
  min-height: 620px;
  max-height: none;
  overflow: hidden;
  background: #fff;
}
.how-canvas::before {
  position: absolute;
  z-index: 0;
  inset: -35%;
  background:
    radial-gradient(ellipse at 30% 45%, rgba(153,112,237,.055), transparent 34%),
    radial-gradient(ellipse at 70% 48%, rgba(85,213,232,.055), transparent 34%),
    radial-gradient(ellipse at 50% 70%, rgba(230,165,220,.045), transparent 32%);
  filter: blur(40px);
  content: "";
  pointer-events: none;
  animation: how-ambient-drift 18s ease-in-out infinite alternate;
}
.how-content {
  position: absolute;
  z-index: 1;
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
  animation: how-title-arrive .9s cubic-bezier(.2,.8,.2,1) both, how-title-glow 6s ease-in-out 1s infinite;
}
.how-process {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: 88%;
  max-width: 1100px;
  margin: 0 auto;
}

/* FLOWLINE, LIVING PATH, LIGHT RUNNER, SPARK BRIDGE. */
.how-connector {
  position: absolute;
  z-index: 0;
  top: 34px;
  height: 2px;
  width: calc(33.333333% - 68px);
  background: repeating-linear-gradient(90deg, #e2def5 0 5px, transparent 5px 12px);
  background-size: 24px 2px;
  animation: how-flowline 1.6s linear infinite, how-track-breathe 3.2s ease-in-out infinite;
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
  z-index: 4;
  width: 8px;
  height: 8px;
  background: var(--dot-start);
  animation: how-soft-connection 3.2s ease-in-out infinite;
}
.how-connector::after {
  top: -4px;
  right: 0;
  z-index: 4;
  width: 10px;
  height: 10px;
  background: var(--dot-end);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--dot-end) 16%, transparent);
  animation: how-end-ping 3.2s ease-out infinite;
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
.how-connector-particle {
  position: absolute;
  z-index: 3;
  top: -2px;
  left: 0;
  width: 5px;
  height: 5px;
  border: 1px solid #fff;
  border-radius: 50%;
  background: var(--dot-end);
  box-shadow: 0 0 7px var(--dot-end), 0 0 14px color-mix(in srgb, var(--dot-end) 70%, transparent);
  animation: how-particle-travel 2.2s linear infinite;
}
.how-connector-spark {
  position: absolute;
  z-index: 5;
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
.how-connector-two .how-connector-spark,
.how-connector-two .how-connector-particle {
  animation-delay: -1.6s;
}
.how-connector-two::before,
.how-connector-two::after,
.how-connector-two .how-connector-end {
  animation-delay: -1.6s;
}

/* CONTINUOUS JOURNEY: one comet crosses the entire 3-step process. */
.how-journey-trail {
  position: absolute;
  z-index: 1;
  top: 34px;
  left: calc(16.666667% + 30px);
  width: 78px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(141,120,228,.55), rgba(91,212,230,.9));
  filter: blur(1px);
  pointer-events: none;
  animation: how-continuous-journey 3.2s linear infinite;
}
.how-journey-runner {
  position: absolute;
  z-index: 2;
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
  z-index: 3;
  min-width: 0;
  padding: 0 14px;
  text-align: center;
  --step-delay: 0s;
  animation: how-step-arrive .85s cubic-bezier(.2,.8,.2,1) both;
  animation-delay: calc(var(--step-delay) * .35);
}
.how-step-2 { --step-delay: 1.0667s; }
.how-step-3 { --step-delay: 2.1333s; }

/* FLOAT, SWAY, ORBIT, ECHO, SHIMMER, ROTATE AND 3D HOVER. */
.how-icon-shell {
  position: relative;
  width: 68px;
  height: 68px;
  margin: 0 auto;
  transform-style: preserve-3d;
  animation: how-icon-float 4.2s ease-in-out infinite;
  animation-delay: var(--step-delay);
  transition: filter .35s ease, transform .35s ease;
}
.how-icon-shell::before {
  position: absolute;
  z-index: -2;
  inset: -10px;
  border: 1px solid rgba(139,119,222,.2);
  border-radius: 20px;
  content: "";
  animation: how-orbit-signal 9s linear infinite;
}
.how-icon-shell::after {
  position: absolute;
  z-index: -3;
  inset: -5px;
  border: 1px solid rgba(90,190,220,.28);
  border-radius: 18px;
  content: "";
  animation: how-echo-motion 3.2s ease-out infinite;
  animation-delay: var(--step-delay);
}
.how-icon {
  position: relative;
  isolation: isolate;
  display: flex;
  width: 68px;
  height: 68px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  color: #fff;
  animation: how-progressive-bloom 3.2s ease-in-out infinite, how-pulse-relay 3.2s ease-in-out infinite;
  animation-delay: var(--step-delay), var(--step-delay);
  transition: border-radius .35s ease;
}
.how-icon::before {
  position: absolute;
  z-index: -1;
  inset: -7px;
  border: 1px dashed rgba(139,119,222,.32);
  border-radius: 20px;
  content: "";
  animation: how-orbit-signal 8s linear infinite reverse;
}
.how-icon::after {
  position: absolute;
  z-index: -2;
  inset: -3px;
  border: 1px solid rgba(139,119,222,.3);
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
.how-icon-glint {
  position: absolute;
  z-index: 4;
  top: -15%;
  bottom: -15%;
  left: -45%;
  width: 32%;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.72), transparent);
  filter: blur(2px);
  pointer-events: none;
  animation: how-icon-shimmer 4.8s ease-in-out infinite;
  animation-delay: var(--step-delay);
}
.how-icon-spark {
  position: absolute;
  z-index: 5;
  top: -7px;
  right: -7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(255,255,255,.28), 0 0 10px rgba(255,255,255,.9);
  animation: how-icon-spark 3.2s ease-in-out infinite;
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
.how-step:hover .how-icon-shell {
  animation-play-state: paused;
  transform: translateY(-7px) rotateY(12deg) rotateZ(-4deg) scale(1.08);
  filter: drop-shadow(0 16px 15px rgba(70,70,100,.14));
}
.how-step:hover .how-icon {
  animation: how-hover-pop .7s cubic-bezier(.2,.8,.2,1) both;
  border-radius: 19px;
}
.how-step:hover .how-icon svg {
  animation: how-hover-wiggle .7s ease-in-out both;
}

/* STAGGERED WORD REVEAL, DOMINO FLOW AND GENTLE TYPOGRAPHIC WAVE. */
.how-step-title {
  margin: 37px 0 0;
  color: #111;
  font-size: clamp(15px, 1.35vw, 18px);
  font-weight: 650;
  letter-spacing: -.035em;
  line-height: 1.25;
  animation: how-domino-flow 3.2s ease-in-out infinite, how-title-focus 5.2s ease-in-out infinite;
  animation-delay: var(--step-delay), calc(var(--step-delay) + 1s);
}
.how-step-description {
  max-width: 235px;
  margin: 12px auto 0;
  color: #353535;
  font-size: clamp(11px, .95vw, 13px);
  font-weight: 400;
  letter-spacing: -.012em;
  line-height: 1.55;
  animation: how-domino-flow 3.2s ease-in-out infinite, how-description-focus 5.2s ease-in-out infinite;
  animation-delay: calc(var(--step-delay) + 90ms), calc(var(--step-delay) + 1.1s);
}

@keyframes how-ambient-drift {
  0% { transform: translate3d(-2%, -1%, 0) scale(.96) rotate(0deg); }
  100% { transform: translate3d(2%, 1.5%, 0) scale(1.05) rotate(3deg); }
}
@keyframes how-title-arrive {
  0% { opacity: 0; filter: blur(10px); transform: translateY(18px) scale(.98); }
  100% { opacity: 1; filter: blur(0); transform: translateY(0) scale(1); }
}
@keyframes how-title-glow {
  0%, 100% { text-shadow: 0 0 0 rgba(150,120,220,0); }
  50% { text-shadow: 0 4px 26px rgba(150,120,220,.12); }
}
@keyframes how-step-arrive {
  0% { opacity: 0; filter: blur(8px); transform: translateY(28px) scale(.94) rotateX(10deg); }
  75% { opacity: 1; filter: blur(0); transform: translateY(-3px) scale(1.01) rotateX(0); }
  100% { opacity: 1; filter: blur(0); transform: translateY(0) scale(1) rotateX(0); }
}
@keyframes how-flowline {
  to { background-position: -24px 0; }
}
@keyframes how-track-breathe {
  0%, 100% { opacity: .75; }
  50% { opacity: 1; }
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
@keyframes how-particle-travel {
  0% { left: 0; opacity: 0; transform: scale(.4); }
  10% { opacity: 1; }
  90% { opacity: 1; transform: scale(1.25); }
  100% { left: calc(100% - 5px); opacity: 0; transform: scale(.5); }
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
@keyframes how-end-ping {
  0%, 100% { transform: scale(.8); box-shadow: 0 0 0 0 color-mix(in srgb, var(--dot-end) 28%, transparent); }
  55% { transform: scale(1.1); box-shadow: 0 0 0 8px transparent; }
}
@keyframes how-continuous-journey {
  0% { left: calc(16.666667% + 30px); opacity: 0; }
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
  0%, 18%, 100% { box-shadow: 0 14px 26px rgba(90,90,110,.12); filter: saturate(1); }
  42% { box-shadow: 0 0 0 7px rgba(151,125,232,.09), 0 16px 32px rgba(90,90,110,.2); filter: saturate(1.12); }
}
@keyframes how-icon-float {
  0%, 100% { transform: translateY(0) rotateZ(0deg); }
  25% { transform: translateY(-5px) rotateZ(-2deg); }
  50% { transform: translateY(-2px) rotateZ(1.5deg); }
  75% { transform: translateY(-6px) rotateZ(-1deg); }
}
@keyframes how-synchro {
  0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
  35% { transform: translateY(-2px) rotate(-5deg) scale(1.05); }
  65% { transform: translateY(0) rotate(4deg) scale(.98); }
}
@keyframes how-icon-shimmer {
  0%, 22% { left: -45%; opacity: 0; transform: skewX(-15deg); }
  30% { opacity: .85; }
  55% { left: 125%; opacity: 0; transform: skewX(-15deg); }
  100% { left: 125%; opacity: 0; }
}
@keyframes how-icon-spark {
  0%, 100% { transform: scale(.5); opacity: .3; }
  45% { transform: scale(1.35); opacity: 1; }
  65% { transform: scale(.8); opacity: .65; }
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
@keyframes how-domino-flow {
  0%, 18%, 100% { transform: translateY(0); opacity: 1; }
  38% { transform: translateY(-3px); opacity: .82; }
  52% { transform: translateY(0); opacity: 1; }
}
@keyframes how-title-focus {
  0%, 100% { text-shadow: 0 0 0 transparent; }
  50% { text-shadow: 0 2px 14px rgba(141,120,228,.16); }
}
@keyframes how-description-focus {
  0%, 100% { filter: blur(0); opacity: .9; }
  50% { filter: blur(.15px); opacity: 1; }
}
@keyframes how-hover-pop {
  0% { transform: scale(1) rotate(0deg); }
  45% { transform: scale(1.16) rotate(-6deg); }
  75% { transform: scale(.97) rotate(3deg); }
  100% { transform: scale(1.06) rotate(0deg); }
}
@keyframes how-hover-wiggle {
  0%, 100% { transform: rotate(0) scale(1); }
  25% { transform: rotate(-12deg) scale(1.12); }
  50% { transform: rotate(9deg) scale(1.08); }
  75% { transform: rotate(-5deg) scale(1.04); }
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
  .how-journey-trail,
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
@media (prefers-reduced-motion: reduce) {
  .how-canvas::before,
  .how-title,
  .how-step,
  .how-connector,
  .how-connector::before,
  .how-connector::after,
  .how-connector-flow,
  .how-connector-runner,
  .how-connector-particle,
  .how-connector-spark,
  .how-connector-end,
  .how-journey-trail,
  .how-journey-runner,
  .how-icon-shell,
  .how-icon-shell::before,
  .how-icon-shell::after,
  .how-icon,
  .how-icon::before,
  .how-icon::after,
  .how-icon svg,
  .how-icon-glint,
  .how-icon-spark,
  .how-step-title,
  .how-step-description {
    animation: none !important;
    transition: none !important;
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
                <span className="how-connector-particle" />
                <Sparkles className="how-connector-spark" />
                <span className="how-connector-end" />
              </span>
              <span className="how-connector how-connector-two" aria-hidden="true">
                <span className="how-connector-flow" />
                <span className="how-connector-runner" />
                <span className="how-connector-particle" />
                <Sparkles className="how-connector-spark" />
                <span className="how-connector-end" />
              </span>
              <span className="how-journey-trail" aria-hidden="true" />
              <span className="how-journey-runner" aria-hidden="true" />

              {STEPS.map((step, index) => (
                <article className={`how-step how-step-${index + 1}`} key={step.title}>
                  <div className="how-icon-shell">
                    <div className={`how-icon ${step.iconClass}`}>
                      {step.icon}
                    </div>
                    <span className="how-icon-glint" aria-hidden="true" />
                    <span className="how-icon-spark" aria-hidden="true" />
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
