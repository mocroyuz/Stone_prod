import type { ComponentType } from "react";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage";
import {
  CanvaIcon,
  ClaudeIcon,
  DropboxIcon,
  GoogleDriveIcon,
  NotionIcon,
  ZapierIcon,
} from "../IntegrationIcons";

type IntegrationIcon = ComponentType<{
  className?: string;
  size?: number;
}>;

const integrations: {
  name: string;
  description: string;
  icon: IntegrationIcon;
}[] = [
  {
    name: "Canva",
    description: "Bring your designs and visual assets into your content workflow.",
    icon: CanvaIcon,
  },
  {
    name: "Notion",
    description: "Keep your ideas and content planning close to your publishing routine.",
    icon: NotionIcon,
  },
  {
    name: "Zapier",
    description: "Connect your publishing workflow with the tools you already use.",
    icon: ZapierIcon,
  },
  {
    name: "Claude",
    description: "Explore new ways to work with your social content and ideas.",
    icon: ClaudeIcon,
  },
  {
    name: "Google Drive",
    description: "Bring the files you need into one organized content workspace.",
    icon: GoogleDriveIcon,
  },
  {
    name: "Dropbox",
    description: "Keep your creative files within reach when preparing new posts.",
    icon: DropboxIcon,
  },
];

export default function IntegrationsShowcase() {
  const isFrench = useLanguage() === "fr";
  const descriptions = isFrench ? [\n    "Retrouvez vos créations et ressources visuelles dans votre flux de contenu.",\n    "Gardez vos idées et votre planification de contenu à portée de main.",\n    "Connectez votre flux de publication aux outils que vous utilisez déjà.",\n    "Explorez de nouvelles façons de travailler avec vos contenus et vos idées.",\n    "Rassemblez les fichiers utiles dans un espace de contenu organisé.",\n    "Accédez facilement à vos fichiers créatifs lors de la préparation de publications.",\n  ] : integrations.map((item) => item.description);\n  return (
    <section
      aria-labelledby="landing-integrations-title"
      className="relative bg-white px-5 pb-24 pt-24 sm:px-6 sm:pb-32 sm:pt-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-[620px] text-center">
          <p
            data-reveal="left"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#858985]"
          >
            {isFrench ? "Intégrations" : "Integrations"}
          </p>
          <h2
            id="landing-integrations-title"
            data-reveal="right"
            className="mt-4 text-balance text-[34px] font-semibold leading-[1.08] tracking-[-0.045em] text-[#111] sm:text-[46px]"
          >
            {isFrench ? "Tous vos outils," : "All your tools,"}
            <span className="block text-[#858985]">{isFrench ? "réunis au même endroit." : "working together."}</span>
          </h2>
          <p
            data-reveal="left"
            className="mx-auto mt-5 max-w-[480px] text-[14px] leading-[1.75] text-[#707570]"
          >
            {isFrench ? "Rapprochez les outils et ressources créatives que vous utilisez au quotidien de votre gestion des réseaux sociaux." : "Bring the tools and creative resources you use every day closer to your social media workflow."}
          </p>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {integrations.map(({ name, description, icon: Logo }, index) => (
            <article
              key={name}
              data-reveal={index % 2 === 0 ? "left" : "right"}
              className="group rounded-[18px] border border-[#e9ebe8] bg-white p-5 shadow-[0_12px_35px_-30px_rgba(20,30,24,.25)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d9ded9] hover:shadow-[0_20px_44px_-30px_rgba(20,30,24,.3)] sm:p-6"
            >
              <div className="flex items-start">
                <span className="flex h-12 w-12 items-center justify-center rounded-[13px] border border-[#eff0ed] bg-[#fafbf9]">
                  <Logo className="h-7 w-7" size={28} />
                </span>
              </div>

              <div className="space-y-2 py-6">
                <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#171a18]">
                  {name}
                </h3>
                <p className="min-h-[44px] max-w-[290px] text-[12px] leading-[1.65] text-[#737a75]">
                  {isFrench ? descriptions[index] : description}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-[#e4e7e2] pt-4">
                <span className="text-[10px] font-medium text-[#929891]">
                  {isFrench ? "Dans votre flux de travail" : "Part of your workflow"}
                </span>
                <a
                  href="/signup"
                  className="inline-flex items-center gap-1 rounded-full bg-[#f4f5f2] px-3 py-2 text-[10px] font-semibold text-[#252a26] transition-colors hover:bg-[#e9ece7]"
                  aria-label={isFrench ? `Commencer avec Stone et découvrir ${name}` : `Get started with Stone and explore ${name}`}
                >
                  {isFrench ? "Découvrir" : "Explore"}
                  <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
