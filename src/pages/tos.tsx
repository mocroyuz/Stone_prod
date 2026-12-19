// src/pages/Tos.tsx
import { useUser } from "../contexts/UserContext";
import { navigate } from "../hooks/useHashRoute";
import { useLanguage } from "../hooks/useLanguage";

type Section = {
  id: string;
  title: string;
  paragraphs: string[];
  list?: string[];
};

const LAST_UPDATED = "November 17, 2026";

const SECTIONS: Section[] = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    paragraphs: [
      "These Terms of Service (“Terms”) describe the rules for accessing and using Stone. Important: the operator’s full legal identity, postal address and legal contact details have not yet been added. These Terms are incomplete and require review before they can serve as final contractual terms.",
      "If you do not agree to these Terms, you must not access or use the Service. If you are entering into these Terms on behalf of a company or other legal entity, you represent that you have the authority to bind that entity.",
    ],
  },
  {
    id: "service",
    title: "Description of Service",
    paragraphs: [
      "Stone is a social media management platform. Depending on the connected networks and enabled features, it allows users to connect social accounts, prepare and schedule content, manage a publication calendar and access available performance information.",
      "We may modify, suspend, or discontinue any part of the Service at any time, with or without notice. We will use reasonable efforts to notify you of material changes that affect your use of the Service.",
    ],
  },
  {
    id: "accounts",
    title: "Eligibility and Accounts",
    paragraphs: [
      "You must be at least 18 years old and capable of entering into a binding contract to use the Service.",
      "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use.",
    ],
  },
  {
    id: "billing",
    title: "Subscriptions and Billing",
    paragraphs: [
      "Paid plans are billed in advance on a monthly or annual basis, depending on the plan you select. By subscribing, you authorize us to charge your selected payment method on a recurring basis until you cancel.",
      "Fees are non-refundable except as described in Section 5. We may change our prices with at least 30 days' notice; continued use of the Service after a price change constitutes your acceptance of the new pricing.",
    ],
  },
  {
    id: "trials",
    title: "Free Trials and Refunds",
    paragraphs: [
      "Any trial, promotional offer or introductory price is available only when expressly displayed during the relevant signup or checkout flow, together with its applicable conditions.",
      "Refunds and withdrawal rights are governed by the applicable mandatory consumer laws and the specific terms displayed when you subscribe. No additional money-back guarantee is promised by this document.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    paragraphs: [
      "You agree not to misuse the Service. In particular, you agree not to:",
    ],
    list: [
      "Violate any applicable law, regulation, or third-party right.",
      "Infringe or misappropriate any intellectual property or privacy right.",
      "Upload or transmit malware, spam, or any harmful code.",
      "Reverse engineer, decompile, or attempt to extract the source code of the Service.",
      "Resell, sublicense, or provide the Service to third parties without our prior written consent.",
      "Scrape, overload, or interfere with the integrity or performance of the Service.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual Property",
    paragraphs: [
      "All rights, title, and interest in the Service — including software, design, text, graphics, logos, and trademarks — are owned by us or our licensors and are protected by applicable intellectual property laws.",
      "Subject to your compliance with these Terms, we grant you a limited, non-exclusive, non-transferable, revocable license to access and use the Service for your internal business purposes.",
    ],
  },
  {
    id: "data",
    title: "Customer Data and Privacy",
    paragraphs: [
      "You retain the rights you hold in the content and data you submit to Stone (“Customer Data”). You authorize Stone to host, process, transmit and publish that data only as needed to provide the features you request, operate and secure the Service, and comply with legal obligations.",
      "Our collection and use of personal data is described in the Privacy Policy. Data may be processed by the hosting, database, payment and social-network providers used by the features you enable. Provider locations and contractual safeguards must be checked in the Privacy Policy; Stone does not make a blanket claim here that all data is hosted in the EU or that it is SOC 2 certified.",
    ],
  },
  {
    id: "third-party",
    title: "Third-Party Services",
    paragraphs: [
      "Stone may connect to social and content services including Instagram, Facebook, TikTok, YouTube, Pinterest, Threads, Google Drive, Google Photos, Dropbox and Canva, depending on availability. Your use of those services is also governed by their own terms and privacy policies.",
      "We are not responsible for the acts, omissions, or content of any third-party service, and we do not warrant their availability or reliability.",
    ],
  },
  {
    id: "warranties",
    title: "Disclaimer of Warranties",
    paragraphs: [
      "THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE,” WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.",
      "We do not warrant that the Service will be uninterrupted, error-free, or completely secure, or that any content or results obtained through the Service will be accurate or reliable.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of Liability",
    paragraphs: [
      "To the maximum extent permitted by applicable law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, revenue, data, or goodwill.",
      "Our aggregate liability arising out of or relating to these Terms or the Service shall not exceed the total amount you paid us in the twelve (12) months preceding the event giving rise to the claim.",
    ],
  },
  {
    id: "indemnification",
    title: "Indemnification",
    paragraphs: [
      "You agree to indemnify, defend, and hold harmless us and our officers, directors, employees, and agents from and against any claims, liabilities, damages, losses, and expenses arising out of or related to your use of the Service or your violation of these Terms.",
    ],
  },
  {
    id: "termination",
    title: "Termination",
    paragraphs: [
      "You may cancel your subscription at any time directly from your dashboard. Cancellation takes effect at the end of the current billing period.",
      "We may suspend or terminate your access to the Service immediately if you materially breach these Terms or use the Service in a way that may cause harm to us, other users, or third parties.",
    ],
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    paragraphs: [
      "We may update these Terms from time to time. Material changes will be notified by email or in-app at least 14 days before they take effect.",
      "Your continued use of the Service after the effective date of the revised Terms constitutes your acceptance of the changes.",
    ],
  },
  {
    id: "law",
    title: "Governing Law",
    paragraphs: [
      "The applicable law is determined by the mandatory rules that apply to the operator and the customer. This clause must be finalized after the operator’s legal identity and customer categories have been confirmed.",
      "Any dispute will be handled by the competent courts determined under the applicable mandatory rules. No exclusive venue is designated by this draft.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "The operator’s legal contact email and postal address have not yet been published. They must be added before these Terms are used as the final contractual notice.",
    ],
  },
];

const SECTIONS_FR: Section[] = [
  {
    id: "acceptance",
    title: "Acceptation des conditions",
    paragraphs: [
      "Les présentes conditions d’utilisation (« Conditions ») décrivent les règles d’accès à Stone et d’utilisation du service. Important : l’identité juridique complète de l’exploitant, son adresse postale et ses coordonnées légales n’ont pas encore été ajoutées. Ce document est incomplet et doit être vérifié avant de pouvoir servir de conditions contractuelles définitives.",
      "Si vous n’acceptez pas ces Conditions, vous ne devez pas accéder au Service ni l’utiliser. Si vous acceptez ces Conditions au nom d’une entreprise ou d’une autre entité juridique, vous déclarez être habilité à engager cette entité.",
    ],
  },
  {
    id: "service",
    title: "Description du service",
    paragraphs: [
      "Stone est une plateforme de gestion des réseaux sociaux. Selon les réseaux connectés et les fonctionnalités activées, elle permet de connecter des comptes sociaux, de préparer et programmer des contenus, de gérer un calendrier de publication et d’accéder aux données de performance disponibles.",
      "Nous pouvons modifier, suspendre ou interrompre tout ou partie du Service à tout moment, avec ou sans préavis. Nous ferons des efforts raisonnables pour vous informer des changements importants ayant une incidence sur votre utilisation du Service.",
    ],
  },
  {
    id: "accounts",
    title: "Conditions d’éligibilité et comptes",
    paragraphs: [
      "Vous devez avoir au moins 18 ans et être en mesure de conclure un contrat juridiquement contraignant pour utiliser le Service.",
      "Vous êtes responsable de la confidentialité de vos identifiants et de toutes les activités réalisées depuis votre compte. Vous vous engagez à nous signaler immédiatement toute utilisation non autorisée.",
    ],
  },
  {
    id: "billing",
    title: "Abonnements et facturation",
    paragraphs: [
      "Les formules payantes sont facturées à l’avance, au mois ou à l’année, selon la formule choisie. En souscrivant, vous nous autorisez à débiter de manière récurrente le moyen de paiement sélectionné jusqu’à la résiliation.",
      "Les frais ne sont pas remboursables, sauf dans les cas décrits à la section 5. Nous pouvons modifier nos tarifs moyennant un préavis d’au moins 30 jours ; la poursuite de l’utilisation du Service après l’entrée en vigueur du nouveau tarif vaut acceptation de celui-ci.",
    ],
  },
  {
    id: "trials",
    title: "Essais gratuits et remboursements",
    paragraphs: [
      "Un essai, une offre promotionnelle ou un tarif de lancement n’est disponible que s’il est expressément présenté lors de l’inscription ou du paiement concerné, avec ses conditions applicables.",
      "Les remboursements et les droits de rétractation sont régis par les dispositions impératives du droit de la consommation applicable et par les conditions spécifiques affichées lors de la souscription. Le présent document ne promet aucune garantie de remboursement supplémentaire.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Utilisation acceptable",
    paragraphs: [
      "Vous vous engagez à ne pas détourner le Service de son usage. Vous vous engagez notamment à ne pas :",
    ],
    list: [
      "Enfreindre une loi, une réglementation ou un droit de tiers applicable.",
      "Porter atteinte à des droits de propriété intellectuelle ou à la vie privée.",
      "Téléverser ou transmettre des logiciels malveillants, des messages indésirables ou tout code nuisible.",
      "Procéder à de l’ingénierie inverse, décompiler le Service ou tenter d’en extraire le code source.",
      "Revendre, concéder en sous-licence ou fournir le Service à des tiers sans notre accord écrit préalable.",
      "Extraire des données de manière automatisée, surcharger le Service ou perturber son intégrité ou ses performances.",
    ],
  },
  {
    id: "ip",
    title: "Propriété intellectuelle",
    paragraphs: [
      "Tous les droits, titres et intérêts relatifs au Service — notamment les logiciels, la conception, les textes, les graphismes, les logos et les marques — appartiennent à notre société ou à nos concédants de licence et sont protégés par les lois applicables en matière de propriété intellectuelle.",
      "Sous réserve du respect de ces Conditions, nous vous accordons une licence limitée, non exclusive, non transférable et révocable vous autorisant à accéder au Service et à l’utiliser pour les besoins internes de votre activité.",
    ],
  },
  {
    id: "data",
    title: "Données client et confidentialité",
    paragraphs: [
      "Vous conservez les droits dont vous disposez sur les contenus et données que vous transmettez à Stone (« Données client »). Vous autorisez Stone à héberger, traiter, transmettre et publier ces données uniquement dans la mesure nécessaire à la fourniture des fonctionnalités que vous demandez, au fonctionnement et à la sécurisation du Service et au respect des obligations légales.",
      "La collecte et l’utilisation des données personnelles sont décrites dans la Politique de confidentialité. Les données peuvent être traitées par les prestataires d’hébergement, de base de données, de paiement et les réseaux sociaux utilisés par les fonctionnalités que vous activez. Les lieux de traitement et garanties contractuelles doivent être vérifiés dans la Politique de confidentialité ; Stone n’affirme pas ici que toutes les données sont hébergées dans l’UE ni que le service est certifié SOC 2.",
    ],
  },
  {
    id: "third-party",
    title: "Services tiers",
    paragraphs: [
      "Selon leur disponibilité, Stone peut se connecter à des services sociaux et de contenu, notamment Instagram, Facebook, TikTok, YouTube, Pinterest, Threads, Google Drive, Google Photos, Dropbox et Canva. Votre utilisation de ces services est également régie par leurs propres conditions et politiques de confidentialité.",
      "Nous ne sommes pas responsables des actes, omissions ou contenus d’un service tiers et ne garantissons ni sa disponibilité ni sa fiabilité.",
    ],
  },
  {
    id: "warranties",
    title: "Exclusion de garanties",
    paragraphs: [
      "LE SERVICE EST FOURNI « EN L’ÉTAT » ET « SELON SA DISPONIBILITÉ », SANS GARANTIE D’AUCUNE SORTE, EXPRESSE, IMPLICITE OU LÉGALE, Y COMPRIS LES GARANTIES DE QUALITÉ MARCHANDE, D’ADÉQUATION À UN USAGE PARTICULIER ET D’ABSENCE DE CONTREFAÇON.",
      "Nous ne garantissons pas que le Service fonctionnera sans interruption, sans erreur ou avec une sécurité absolue, ni que les contenus ou résultats obtenus au moyen du Service seront exacts ou fiables.",
    ],
  },
  {
    id: "liability",
    title: "Limitation de responsabilité",
    paragraphs: [
      "Dans toute la mesure permise par le droit applicable, nous ne pouvons être tenus responsables des dommages indirects, accessoires, spéciaux, consécutifs ou punitifs, ni de toute perte de bénéfices, de revenus, de données ou de clientèle.",
      "Notre responsabilité totale découlant des présentes Conditions ou du Service, ou s’y rapportant, ne dépassera pas le montant total que vous nous avez payé au cours des douze (12) mois précédant l’événement à l’origine de la réclamation.",
    ],
  },
  {
    id: "indemnification",
    title: "Indemnisation",
    paragraphs: [
      "Vous acceptez de nous indemniser, de nous défendre et de nous garantir, ainsi que nos dirigeants, administrateurs, employés et mandataires, contre toute réclamation, responsabilité, tout dommage, toute perte et toute dépense découlant de votre utilisation du Service ou de la violation des présentes Conditions, ou s’y rapportant.",
    ],
  },
  {
    id: "termination",
    title: "Résiliation",
    paragraphs: [
      "Vous pouvez résilier votre abonnement à tout moment directement depuis votre tableau de bord. La résiliation prend effet à la fin de la période de facturation en cours.",
      "Nous pouvons suspendre ou résilier immédiatement votre accès au Service si vous commettez un manquement important aux présentes Conditions ou utilisez le Service d’une manière susceptible de nuire à notre société, à d’autres utilisateurs ou à des tiers.",
    ],
  },
  {
    id: "changes",
    title: "Modifications des présentes conditions",
    paragraphs: [
      "Nous pouvons mettre à jour ces Conditions de temps à autre. Les modifications importantes seront notifiées par e-mail ou dans l’application au moins 14 jours avant leur entrée en vigueur.",
      "La poursuite de l’utilisation du Service après la date d’entrée en vigueur des Conditions révisées vaut acceptation des modifications.",
    ],
  },
  {
    id: "law",
    title: "Droit applicable",
    paragraphs: [
      "Le droit applicable est déterminé par les règles impératives applicables à l’exploitant et au client. Cette clause doit être finalisée après confirmation de l’identité juridique de l’exploitant et des catégories de clients.",
      "Tout litige sera traité par les juridictions compétentes désignées conformément aux règles impératives applicables. Le présent projet ne désigne aucun tribunal exclusivement compétent.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "L’adresse e-mail de contact juridique et l’adresse postale de l’exploitant n’ont pas encore été publiées. Elles doivent être ajoutées avant que ces Conditions puissent être utilisées comme document contractuel définitif.",
    ],
  },
];

export default function Tos() {
  const isFrench = useLanguage() === "fr";
  const sections = isFrench ? SECTIONS_FR : SECTIONS;
  const { user, loading } = useUser();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`tos-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* Connecté → flèche retour vers /home. Non connecté → navbar.
          Pendant le chargement de la session, on n'affiche rien
          pour éviter un flash de la navbar. */}

      {!loading && user && (
        <button
          type="button"
          onClick={() => navigate("home")}
          aria-label={isFrench ? "Retour au tableau de bord" : "Back to dashboard"}
          className="group fixed left-[clamp(12px,2vw,28px)] top-[clamp(12px,2vw,28px)] z-50 inline-flex h-[clamp(34px,3.2vw,42px)] w-[clamp(34px,3.2vw,42px)] items-center justify-center rounded-full border border-black/[0.08] bg-[#f2f0ec] text-neutral-900 transition hover:bg-[#ebe9e4]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[clamp(14px,1.4vw,18px)] w-[clamp(14px,1.4vw,18px)] transition-transform duration-300 group-hover:-translate-x-[2px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="M11 6l-6 6 6 6" />
          </svg>
        </button>
      )}

      <main className="relative min-h-screen w-full bg-white text-neutral-900">
        <div className="mx-auto w-full max-w-[900px] px-[clamp(16px,4vw,40px)] py-[clamp(48px,7vw,110px)]">
          {/* titre */}
          <h1 className="text-center text-[clamp(28px,4.6vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em] text-neutral-900">
            {isFrench ? "Conditions d’utilisation" : "Terms of Service"}
          </h1>

          <p className="mx-auto mt-[clamp(10px,1.4vw,18px)] max-w-[560px] text-center text-[clamp(12px,1.25vw,14.5px)] leading-relaxed text-neutral-500">
            {isFrench ? "Les règles qui encadrent l’utilisation de Stone. Merci de les lire attentivement." : "The rules governing access to Stone and use of the Service. Please read them carefully."}
          </p>

          <p className="mt-[clamp(10px,1.2vw,16px)] text-center text-[clamp(10.5px,1.05vw,12px)] font-medium uppercase tracking-[0.16em] text-neutral-400">
            {isFrench ? "Dernière mise à jour" : "Last updated"} — {isFrench ? "17 novembre 2026" : LAST_UPDATED}
          </p>

          {/* sommaire */}
          <nav
            aria-label={isFrench ? "Sur cette page" : "On this page"}
            className="mt-[clamp(22px,2.8vw,36px)] rounded-[clamp(14px,1.6vw,20px)] border border-black/[0.06] bg-[#f2f0ec] p-[clamp(14px,1.8vw,22px)]"
          >
            <p className="mb-[clamp(10px,1.2vw,14px)] text-[clamp(10.5px,1.05vw,12px)] font-semibold uppercase tracking-[0.16em] text-neutral-400">
              {isFrench ? "Sur cette page" : "On this page"}
            </p>
            <div className="grid grid-cols-1 gap-x-[clamp(14px,1.8vw,24px)] gap-y-[clamp(4px,0.6vw,8px)] sm:grid-cols-2">
              {sections.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  className="group flex items-baseline gap-[clamp(8px,1vw,12px)] text-left text-[clamp(11.5px,1.2vw,13px)] text-neutral-600 transition hover:text-neutral-900"
                >
                  <span className="tabular-nums text-[clamp(10.5px,1.05vw,12px)] font-medium text-neutral-400 transition-colors group-hover:text-[#6b8cff]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate">{s.title}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* contenu */}
          <div className="mt-[clamp(32px,4.4vw,56px)] flex flex-col gap-[clamp(28px,3.6vw,46px)]">
            {sections.map((section, i) => (
              <section
                key={section.id}
                id={`tos-${section.id}`}
                className="scroll-mt-24"
              >
                {/* en-tête section */}
                <div className="mb-[clamp(10px,1.3vw,16px)] flex items-center gap-[clamp(10px,1.4vw,16px)]">
                  <span className="text-[clamp(11px,1.15vw,13px)] font-semibold tabular-nums text-[#6b8cff]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[clamp(14px,1.55vw,17.5px)] font-semibold tracking-[-0.01em] text-neutral-900">
                    {section.title}
                  </h2>
                  <span className="h-[1px] flex-1 bg-black/[0.08]" />
                </div>

                <div className="flex flex-col gap-[clamp(10px,1.2vw,14px)]">
                  {section.paragraphs.map((p, j) => (
                    <p
                      key={j}
                      className="text-[clamp(11.5px,1.2vw,13px)] leading-relaxed text-neutral-500"
                    >
                      {p}
                    </p>
                  ))}

                  {section.list && (
                    <ul className="mt-[2px] flex flex-col gap-[clamp(6px,0.7vw,10px)]">
                      {section.list.map((li, k) => (
                        <li
                          key={k}
                          className="flex items-start gap-[clamp(8px,1vw,12px)] text-[clamp(11.5px,1.2vw,13px)] leading-relaxed text-neutral-500"
                        >
                          <span className="mt-[clamp(6px,0.7vw,8px)] h-[4px] w-[4px] shrink-0 rounded-full bg-neutral-300" />
                          <span>{li}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          {/* footer */}
          <div className="mt-[clamp(40px,5vw,72px)] flex flex-col items-center gap-[clamp(4px,0.6vw,8px)]">
            <p className="text-center text-[clamp(11.5px,1.2vw,13.5px)] text-neutral-500">
              {isFrench ? "Les coordonnées juridiques ne sont pas encore publiées. Ces Conditions sont incomplètes." : "Legal contact details are not yet published. These Terms are incomplete."}
            </p>
          </div>
        </div>
      </main>
    </>
  );
}