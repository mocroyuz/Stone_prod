// src/pages/Privacy.tsx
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
    id: "intro",
    title: "Introduction",
    paragraphs: [
      "This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website, platform, products, and services (collectively, the “Service”).",
      "Important: this notice is incomplete. The controller’s full legal identity and postal address, the complete retention schedule, provider locations and the dedicated privacy contact still need to be verified and published. Use of the Service does not, by itself, constitute consent to optional processing.",
    ],
  },
  {
    id: "data-we-collect",
    title: "Information We Collect",
    paragraphs: [
      "We collect information that you provide directly to us, information collected automatically when you use the Service, and information from third-party sources.",
    ],
    list: [
      "Account data: name, email address, password, company name, and billing details.",
      "Usage data: pages visited, features used, session duration, IP address, browser type, and device information.",
      "Content data: any data you submit, upload, or generate through the Service.",
      "Uploaded media: profile avatars and post media are stored in public Storage buckets and can be retrieved by anyone who has the media URL. Do not upload confidential or sensitive files unless you intend to make them accessible by URL.",
      "Communication data: messages you send to our support team or via in-app chat.",
    ],
  },
  {
    id: "how-we-use",
    title: "How We Use Your Information",
    paragraphs: [
      "We use the information we collect to operate, maintain, and improve the Service, and to communicate with you.",
    ],
    list: [
      "Provide, operate, and maintain the Service.",
      "Process transactions and send related information, including invoices and receipts.",
      "Respond to your comments, questions, and customer support requests.",
      "Send technical notices, updates, security alerts, and administrative messages.",
      "Detect, prevent, and address technical issues, fraud, or abuse.",
      "Comply with legal obligations and enforce our Terms of Service.",
    ],
  },
  {
    id: "legal-basis",
    title: "Legal Basis for Processing (GDPR)",
    paragraphs: [
      "Stone must identify and document a legal basis for each processing purpose. That purpose-by-purpose mapping is still being finalized; the categories below are general examples and are not a completed legal assessment.",
    ],
    list: [
      "Performance of a contract — to provide the Service you have requested.",
      "Legitimate interests — to improve the Service, prevent fraud, and ensure security.",
      "Consent — where you have given explicit consent (for example, for marketing emails).",
      "Legal obligation — to comply with applicable laws and regulations.",
    ],
  },
  {
    id: "sharing",
    title: "How We Share Your Information",
    paragraphs: [
      "Stone may disclose personal data to providers and platforms where this is necessary to deliver features requested by you or to meet legal obligations. The complete provider contract and international-transfer inventory is still being verified:",
    ],
    list: [
      "Service providers — hosting, authentication, database, storage and payment providers. Their precise contractual status, locations and sub-processors must be confirmed before this notice is final.",
      "Business transfers — in connection with a merger, acquisition, or sale of assets, in which case we will notify you.",
      "Legal requirements — when required by law, court order, or to protect our rights, property, or safety.",
      "With your consent — when you explicitly authorize us to share your information.",
    ],
  },
  {
    id: "data-storage",
    title: "Data Storage and Security",
    paragraphs: [
      "Stone encrypts OAuth credentials stored by its backend using AES-256-GCM when the production encryption key is configured. This statement does not mean that every category of data or every provider storage system has been independently verified as encrypted at rest. Hosting regions and provider-side security settings depend on the actual configuration of each provider and must be confirmed before they can be stated.",
      "Profile avatars and post media are stored in public Storage buckets. Anyone with the corresponding URL may retrieve those files. Temporary TikTok media is stored in a private bucket but is served through temporary public API URLs so the publishing platform can fetch it.",
      "We maintain administrative, technical, and physical safeguards designed to protect your information. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security.",
    ],
  },
  {
    id: "retention",
    title: "Data Retention",
    paragraphs: [
      "We retain personal data only for as long as necessary for the relevant purpose and applicable legal obligations. The exact retention periods for each category, including logs, backups and provider-side copies, are still being verified and must be published before this notice is final.",
      "You can initiate account deletion from Settings. Stone cancels active subscriptions, attempts to revoke supported social-platform authorizations, removes the account records and user-owned media stored by Stone, and then deletes the Stone authentication account. Pinterest and Threads may require you to revoke Stone manually in those platform settings. Existing temporary TikTok media is removed by the scheduled cleanup process. Content already published to social platforms and files kept in external services are not deleted from those services by Stone. Stripe invoices and billing records may be retained where required by law; the Stripe customer is unlinked from the deleted Stone account.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Rights",
    paragraphs: [
      "Depending on your jurisdiction, you may have the following rights regarding your personal data:",
    ],
    list: [
      "Access — request a copy of the personal data we hold about you. A JSON export is available in Settings > Danger Zone; it lists any unavailable database tables and excludes binary media and data held directly by external platforms.",
      "Rectification — request correction of inaccurate or incomplete data. A dedicated privacy request contact channel is not yet published.",
      "Erasure — delete your Stone account from Settings > Danger Zone. Pinterest and Threads permissions may require separate revocation; external-platform content and legally retained billing records are not deleted by Stone.",
      "Restriction — request that we limit the processing of your data. A dedicated privacy request contact channel is not yet published.",
      "Portability — receive available Stone-held records in JSON format from Settings > Danger Zone. This export is not a complete export of external services or binary media.",
      "Objection — object to processing based on legitimate interests or for direct marketing.",
      "Withdraw consent — withdraw any consent you have previously given, at any time.",
    ],
  },
  {
    id: "third-party",
    title: "Third-Party Services",
    paragraphs: [
      "Depending on the features used, Stone can connect to Supabase, Render, Vercel, Stripe, Meta services, Google services, TikTok, Pinterest, Threads, Dropbox and Canva. The exact roles, processing locations, contractual terms and international transfers for each provider are still being verified. Each connected platform also processes data under its own privacy terms.",
      "We encourage you to review the privacy policies of any third-party service you connect to or visit.",
    ],
  },
  {
    id: "children",
    title: "Children's Privacy",
    paragraphs: [
      "The Service is not directed to individuals under the age of 18. We do not knowingly collect personal data from children. If you believe we have collected data from a child, please contact us and we will take steps to delete it.",
    ],
  },
  {
    id: "international",
    title: "International Data Transfers",
    paragraphs: [
      "Some providers may process data outside the European Economic Area. The countries, recipients and transfer mechanisms applicable to Stone have not yet been fully verified. We will identify the actual transfers and applicable safeguards before making a compliance statement about them.",
    ],
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    paragraphs: [
      "We may update this notice when the Service or applicable requirements change. We will communicate material changes through an appropriate channel where required by law. Continued use of the Service is not a substitute for consent where consent is legally required.",
      "Your continued use of the Service after the effective date of the revised policy constitutes your acceptance of the changes.",
    ],
  },
  {
    id: "contact",
    title: "Contact Us",
    paragraphs: [
      "A dedicated privacy request contact channel is not currently published. The controller must add a working privacy email address and postal address before this notice can be considered complete. No Data Protection Officer is identified here unless one has formally been appointed.",
    ],
  },
];

const SECTIONS_FR: Section[] = [
  {
    id: "intro",
    title: "Introduction",
    paragraphs: [
      "La présente Politique de confidentialité explique comment nous collectons, utilisons, communiquons et protégeons vos informations lorsque vous utilisez notre site web, notre plateforme, nos produits et nos services (collectivement, le « Service »).",
      "Important : cette notice est incomplète. L’identité juridique complète du responsable du traitement et son adresse postale, le calendrier détaillé de conservation, les lieux de traitement des prestataires et le contact dédié à la confidentialité doivent encore être vérifiés et publiés. L’utilisation du Service ne constitue pas, à elle seule, un consentement aux traitements facultatifs.",
    ],
  },
  {
    id: "data-we-collect",
    title: "Informations que nous collectons",
    paragraphs: [
      "Nous collectons les informations que vous nous fournissez directement, celles recueillies automatiquement lorsque vous utilisez le Service et celles provenant de sources tierces.",
    ],
    list: [
      "Données de compte : nom, adresse e-mail, mot de passe, nom de l’entreprise et informations de facturation.",
      "Données d’utilisation : pages consultées, fonctionnalités utilisées, durée des sessions, adresse IP, type de navigateur et informations sur l’appareil.",
      "Données de contenu : toutes les données que vous envoyez, téléversez ou générez au moyen du Service.",
      "Médias téléversés : les avatars de profil et les médias des publications sont stockés dans des compartiments Storage publics et peuvent être récupérés par toute personne disposant de leur URL. Ne téléversez pas de fichiers confidentiels ou sensibles si vous ne souhaitez pas qu’ils soient accessibles par URL.",
      "Données de communication : messages envoyés à notre équipe d’assistance ou via le chat intégré à l’application.",
    ],
  },
  {
    id: "how-we-use",
    title: "Comment nous utilisons vos informations",
    paragraphs: [
      "Nous utilisons les informations collectées pour exploiter, maintenir et améliorer le Service, ainsi que pour communiquer avec vous.",
    ],
    list: [
      "Fournir, exploiter et maintenir le Service.",
      "Traiter les transactions et envoyer les informations associées, notamment les factures et reçus.",
      "Répondre à vos commentaires, questions et demandes d’assistance.",
      "Envoyer des avis techniques, des mises à jour, des alertes de sécurité et des messages administratifs.",
      "Détecter, prévenir et traiter les problèmes techniques, la fraude et les abus.",
      "Respecter les obligations légales et faire appliquer les Conditions d’utilisation.",
    ],
  },
  {
    id: "legal-basis",
    title: "Bases légales du traitement (RGPD)",
    paragraphs: [
      "Stone doit identifier et documenter une base légale pour chaque finalité de traitement. Cette cartographie finalité par finalité est en cours de finalisation ; les catégories ci-dessous sont des exemples généraux et ne constituent pas une analyse juridique complète.",
    ],
    list: [
      "Exécution d’un contrat — pour fournir le Service que vous avez demandé.",
      "Intérêts légitimes — pour améliorer le Service, prévenir la fraude et assurer la sécurité.",
      "Consentement — lorsque vous avez donné un consentement explicite (par exemple, pour les e-mails marketing).",
      "Obligation légale — pour respecter les lois et réglementations applicables.",
    ],
  },
  {
    id: "sharing",
    title: "Comment nous partageons vos informations",
    paragraphs: [
      "Stone peut communiquer des données personnelles à des prestataires et plateformes lorsque cela est nécessaire pour fournir les fonctionnalités que vous demandez ou respecter des obligations légales. L’inventaire complet des contrats avec les prestataires et des transferts internationaux est encore en cours de vérification :",
    ],
    list: [
      "Prestataires de services — hébergement, authentification, base de données, stockage et paiement. Leur statut contractuel exact, leurs lieux de traitement et leurs sous-traitants doivent être confirmés avant la finalisation de cette notice.",
      "Transferts d’entreprise — dans le cadre d’une fusion, d’une acquisition ou d’une vente d’actifs ; nous vous en informerons alors.",
      "Exigences légales — lorsque la loi, une décision de justice ou la protection de nos droits, biens ou sécurité l’exige.",
      "Avec votre consentement — lorsque vous nous autorisez explicitement à partager vos informations.",
    ],
  },
  {
    id: "data-storage",
    title: "Stockage et sécurité des données",
    paragraphs: [
      "Stone chiffre les identifiants OAuth stockés par son backend à l’aide d’AES-256-GCM lorsque la clé de chiffrement de production est configurée. Cela ne signifie pas que chaque catégorie de données ou chaque système de stockage des prestataires a fait l’objet d’une vérification indépendante du chiffrement au repos. Les régions d’hébergement et les paramètres de sécurité côté prestataire dépendent de la configuration réelle de chaque service et doivent être confirmés avant toute affirmation.",
      "Les avatars de profil et les médias des publications sont stockés dans des compartiments Storage publics. Toute personne disposant de l’URL correspondante peut récupérer ces fichiers. Les médias TikTok temporaires sont stockés dans un compartiment privé, mais sont servis au moyen d’URL d’API publiques temporaires afin que la plateforme de publication puisse les récupérer.",
      "Nous maintenons des mesures de protection administratives, techniques et physiques destinées à protéger vos informations. Toutefois, aucune méthode de transmission sur Internet ni aucun stockage électronique n’est totalement sûr, et nous ne pouvons garantir une sécurité absolue.",
    ],
  },
  {
    id: "retention",
    title: "Durée de conservation des données",
    paragraphs: [
      "Nous conservons les données personnelles uniquement pendant la durée nécessaire à la finalité concernée et au respect des obligations légales applicables. Les durées exactes pour chaque catégorie, notamment les journaux, sauvegardes et copies conservées chez les prestataires, sont encore en cours de vérification et doivent être publiées avant la finalisation de cette notice.",
      "Vous pouvez lancer la suppression de votre compte depuis les Paramètres. Stone résilie les abonnements actifs, tente de révoquer les autorisations prises en charge par les plateformes sociales, supprime les enregistrements du compte et les médias appartenant à l’utilisateur stockés par Stone, puis supprime le compte d’authentification Stone. Pinterest et Threads peuvent vous demander de révoquer manuellement Stone dans leurs paramètres. Les médias TikTok temporaires existants sont supprimés par le processus de nettoyage programmé. Les contenus déjà publiés sur les plateformes sociales et les fichiers conservés dans des services externes ne sont pas supprimés de ces services par Stone. Les factures Stripe et les données de facturation peuvent être conservées lorsque la loi l’exige ; le client Stripe est dissocié du compte Stone supprimé.",
    ],
  },
  {
    id: "your-rights",
    title: "Vos droits",
    paragraphs: [
      "Selon votre juridiction, vous pouvez disposer des droits suivants concernant vos données personnelles :",
    ],
    list: [
      "Accès — demander une copie des données personnelles que nous détenons à votre sujet. Un export JSON est disponible dans Paramètres > Zone de danger ; il signale les tables de base de données indisponibles et n’inclut ni les médias binaires ni les données détenues directement par les plateformes externes.",
      "Rectification — demander la correction de données inexactes ou incomplètes. Aucun canal de contact dédié aux demandes de confidentialité n’est encore publié.",
      "Effacement — supprimer votre compte Stone depuis Paramètres > Zone de danger. Les autorisations Pinterest et Threads peuvent nécessiter une révocation séparée ; les contenus des plateformes externes et les données de facturation conservées légalement ne sont pas supprimés par Stone.",
      "Limitation — demander la limitation du traitement de vos données. Aucun canal de contact dédié aux demandes de confidentialité n’est encore publié.",
      "Portabilité — recevoir les enregistrements disponibles détenus par Stone au format JSON depuis Paramètres > Zone de danger. Cet export ne comprend pas l’intégralité des données des services externes ni les médias binaires.",
      "Opposition — vous opposer à un traitement fondé sur les intérêts légitimes ou réalisé à des fins de prospection directe.",
      "Retrait du consentement — retirer à tout moment un consentement que vous avez précédemment donné.",
    ],
  },
  {
    id: "third-party",
    title: "Services tiers",
    paragraphs: [
      "Selon les fonctionnalités utilisées, Stone peut se connecter à Supabase, Render, Vercel, Stripe, aux services Meta, aux services Google, à TikTok, Pinterest, Threads, Dropbox et Canva. Les rôles exacts, lieux de traitement, conditions contractuelles et transferts internationaux associés à chaque prestataire sont encore en cours de vérification. Chaque plateforme connectée traite également les données selon sa propre politique de confidentialité.",
      "Nous vous encourageons à consulter les politiques de confidentialité de tout service tiers que vous connectez ou consultez.",
    ],
  },
  {
    id: "children",
    title: "Confidentialité des mineurs",
    paragraphs: [
      "Le Service ne s’adresse pas aux personnes de moins de 18 ans. Nous ne collectons pas sciemment de données personnelles concernant des enfants. Si vous pensez que nous avons collecté les données d’un enfant, contactez-nous afin que nous prenions les mesures nécessaires pour les supprimer.",
    ],
  },
  {
    id: "international",
    title: "Transferts internationaux de données",
    paragraphs: [
      "Certains prestataires peuvent traiter des données en dehors de l’Espace économique européen. Les pays, destinataires et mécanismes de transfert applicables à Stone n’ont pas encore été entièrement vérifiés. Nous identifierons les transferts réels et les garanties applicables avant de formuler une déclaration de conformité à ce sujet.",
    ],
  },
  {
    id: "changes",
    title: "Modifications de cette politique",
    paragraphs: [
      "Nous pouvons mettre à jour cette notice lorsque le Service ou les exigences applicables évoluent. Lorsque la loi l’exige, nous communiquerons les modifications importantes par un canal approprié. La poursuite de l’utilisation du Service ne remplace pas un consentement lorsque celui-ci est légalement requis.",
      "La poursuite de l’utilisation du Service après la date d’entrée en vigueur de la politique révisée vaut acceptation des modifications.",
    ],
  },
  {
    id: "contact",
    title: "Nous contacter",
    paragraphs: [
      "Aucun canal dédié aux demandes relatives à la confidentialité n’est actuellement publié. Le responsable du traitement doit ajouter une adresse e-mail et une adresse postale valides avant que cette notice puisse être considérée comme complète. Aucun délégué à la protection des données n’est identifié ici, sauf s’il a été officiellement désigné.",
    ],
  },
];

export default function Privacy() {
  const isFrench = useLanguage() === "fr";
  const sections = isFrench ? SECTIONS_FR : SECTIONS;
  const { user, loading } = useUser();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`privacy-${id}`);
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
            {isFrench ? "Politique de confidentialité" : "Privacy Policy"}
          </h1>

          <p className="mx-auto mt-[clamp(10px,1.4vw,18px)] max-w-[560px] text-center text-[clamp(12px,1.25vw,14.5px)] leading-relaxed text-neutral-500">
            {isFrench ? "Comment nous collectons, utilisons et protégeons vos données personnelles." : "How we collect, use and protect your personal information."}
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
                id={`privacy-${section.id}`}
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
              {isFrench ? "Les coordonnées dédiées à la confidentialité ne sont pas encore publiées. Cette notice est incomplète." : "Privacy contact details are not yet published. This notice is incomplete."}
            </p>
          </div>
        </div>
      </main>
    </>
  );
}