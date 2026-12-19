import { Building2, HandHelping, Search } from "lucide-react";
import { Nav } from "./Landing";
import { useLanguage } from "../hooks/useLanguage";

/*
  Animation (cycle de 4 s) :
  - 0 s → 3 s   : le point traverse la ligne de gauche à droite
  - 1,5 s (37,5 %) : le point arrive sur "Plan your content"  → popup 1
  - 3 s   (75 %)   : le point arrive sur "Publish and improve" → popup 2
  - 3 s → 4 s   : pause, puis le cycle recommence
*/

const PAGE_STYLES = `
.how-page {
  min-height: 100svh;
  box-sizing: border-box;
  padding: 76px 0 0;
  background: #fff;
  color: #111;
  font-family: 'Urbanist', 'Inter', ui-sans-serif, system-ui, sans-serif;
}
.how-canvas {
  position: relative;
  width: 100%;
  height: calc(100svh - 76px);
  min-height: 620px;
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
.how-track {
  position: absolute;
  z-index: 0;
  top: 33px;
  left: 16.666667%;
  width: 66.666666%;
  height: 2px;
  border-radius: 999px;
  background: #e6e6eb;
  pointer-events: none;
}

/* ---------- Le point ---------- */
.how-dot {
  position: absolute;
  z-index: 4;
  top: 27px;
  left: 16.666667%;
  width: 14px;
  height: 14px;
  box-sizing: border-box;
  border: 3px solid #fff;
  border-radius: 50%;
  background: #8d78e4;
  box-shadow: 0 0 0 1px rgba(141,120,228,.22);
  transform: translateX(-50%);
  pointer-events: none;
  animation: how-dot-move 4s linear infinite;
}
@keyframes how-dot-move {
  0%        { left: 16.666667%; }
  75%, 100% { left: 83.333333%; }
}

/* ---------- Étapes ---------- */
.how-step {
  position: relative;
  z-index: 2;
  min-width: 0;
  padding: 0 14px;
  text-align: center;
}
.how-icon {
  display: flex;
  width: 68px;
  height: 68px;
  margin: 0 auto;
  align-items: center;
  justify-content: center;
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

/* ---------- Popups (étapes 2 et 3) ---------- */
.how-step-2 .how-step-description,
.how-step-3 .how-step-description {
  position: absolute;
  z-index: 5;
  top: 137px;
  left: 50%;
  width: min(245px, calc(100% - 28px));
  max-width: none;
  margin: 0;
  padding: 12px 14px;
  box-sizing: border-box;
  border: 1px solid #eeeef2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 10px 28px rgba(20,20,35,.09);
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, 8px) scale(.98);
  pointer-events: none;
}
.how-step-2 .how-step-description {
  animation: how-popup-plan 4s linear infinite;
}
.how-step-3 .how-step-description {
  animation: how-popup-publish 4s linear infinite;
}

/* Popup 1 : apparaît quand le point arrive au milieu (37,5 %) */
@keyframes how-popup-plan {
  0%, 37.5% { opacity: 0; visibility: hidden;  transform: translate(-50%, 8px) scale(.98); }
  41%, 58%  { opacity: 1; visibility: visible; transform: translate(-50%, 0) scale(1); }
  62%, 100% { opacity: 0; visibility: hidden;  transform: translate(-50%, 8px) scale(.98); }
}

/* Popup 2 : apparaît quand le point arrive au bout (75 %) */
@keyframes how-popup-publish {
  0%, 75%   { opacity: 0; visibility: hidden;  transform: translate(-50%, 8px) scale(.98); }
  79%, 96%  { opacity: 1; visibility: visible; transform: translate(-50%, 0) scale(1); }
  99%, 100% { opacity: 0; visibility: hidden;  transform: translate(-50%, 8px) scale(.98); }
}

@media (min-width: 1500px) {
  .how-process { max-width: 1160px; }
}
@media (max-width: 900px) {
  .how-content { top: 27%; }
  .how-process { width: 94%; }
  .how-title { margin-bottom: 48px; }
  .how-step { padding: 0 8px; }
}
@media (max-width: 640px) {
  .how-page {
    min-height: 100svh;
    padding: 76px 0 0;
  }
  .how-canvas {
    height: auto;
    min-height: calc(100svh - 76px);
    overflow: visible;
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
  .how-track,
  .how-dot { display: none; }
  .how-step { padding: 0 8px; }
  .how-step-title {
    margin-top: 19px;
    font-size: 17px;
  }
  /* Sur mobile : pas d'animation, les descriptions restent visibles */
  .how-step-description,
  .how-step-2 .how-step-description,
  .how-step-3 .how-step-description {
    animation: none;
    position: static;
    display: block;
    width: auto;
    max-width: 270px;
    margin: 8px auto 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    color: #353535;
    font-size: 13px;
    opacity: 1;
    visibility: visible;
    transform: none;
    transition: none;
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
  const isFrench = useLanguage() === "fr";
  const steps = isFrench
    ? [
        {
          title: "Connectez vos réseaux",
          description: "Rassemblez tous vos comptes sociaux dans un espace partagé.",
          icon: <Search aria-hidden="true" />,
          iconClass: "how-icon-research",
        },
        {
          title: "Planifiez vos contenus",
          description: "Organisez vos idées, préparez vos publications et coordonnez votre calendrier.",
          icon: <HandHelping aria-hidden="true" />,
          iconClass: "how-icon-plan",
        },
        {
          title: "Publiez et progressez",
          description: "Planifiez vos publications et utilisez les statistiques pour comprendre ce qui fonctionne.",
          icon: <Building2 aria-hidden="true" />,
          iconClass: "how-icon-publish",
        },
      ]
    : STEPS;
  return (
    <>
      <Nav />
      <style>{PAGE_STYLES}</style>
      <main className="how-page">
        <section className="how-canvas" aria-labelledby="how-we-work-title">
          <div className="how-content">
            <h1 className="how-title" id="how-we-work-title">{isFrench ? "Comment ça marche ?" : "How it works?"}</h1>
            <div className="how-process">
              <span className="how-track" aria-hidden="true" />
              <span className="how-dot" aria-hidden="true" />
              {steps.map((step, index) => (
                <article className={`how-step how-step-${index + 1}`} key={step.title}>
                  <div className={`how-icon ${step.iconClass}`}>{step.icon}</div>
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
