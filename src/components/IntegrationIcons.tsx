import { Icon } from "@iconify/react";
import { SiThreads, SiYoutubeshorts } from "@icons-pack/react-simple-icons";
import { useTheme } from "../hooks/useTheme";

/**
 * Ton des logos monochromes (TikTok, Threads, X, GitHub…).
 * Conservé pour compatibilité API mais les icônes exportées ci‑dessous
 * utilisent désormais leurs couleurs de marque officielles.
 */
export type MonoTone = "auto" | "black" | "white";

type IconProps = {
  className?: string;
  size?: number;
  mono?: MonoTone;
};

type BrandIconProps = IconProps & {
  title?: string;
  /** Controls the inner glyph scale independently from its outer tile. */
  contentScale?: number;
};

const MONO_BLACK = "#0a0a0a";
const MONO_WHITE = "#ffffff";

/**
 * Fabrique d'icônes multicolores.
 * Important : on ne passe PAS la prop `color` à Iconify quand elle n'est pas
 * définie, sinon Iconify interprète `undefined` comme `currentColor` et
 * écrase les couleurs de marque.
 */
function createIcon(
  iconName: string,
  defaultTitle: string,
  fixedColor?: string
) {
  return function BrandIcon({
    className = "h-5 w-5",
    size = 20,
    title = defaultTitle,
  }: BrandIconProps) {
    const common = {
      icon: iconName,
      width: size,
      height: size,
      className,
      "aria-label": title,
      role: "img" as const,
    };
    return fixedColor
      ? <Icon {...common} color={fixedColor} />
      : <Icon {...common} />;
  };
}

/**
 * Conservé pour compatibilité (imports externes potentiels).
 */
export function createMonoIcon(
  iconName: string,
  defaultTitle: string,
  options: { inherit?: boolean } = {}
) {
  return function MonoBrandIcon({
    className = "h-5 w-5",
    size = 20,
    title = defaultTitle,
    mono = "auto",
  }: BrandIconProps) {
    const { theme } = useTheme();
    let color: string;
    if (mono === "black") color = MONO_BLACK;
    else if (mono === "white") color = MONO_WHITE;
    else if (options.inherit) color = "currentColor";
    else color = theme === "dark" ? MONO_WHITE : MONO_BLACK;
    return (
      <Icon
        icon={iconName}
        width={size}
        height={size}
        className={className}
        color={color}
        aria-label={title}
        role="img"
      />
    );
  };
}

/* =========================================================
   AI / PRODUCTIVITY
========================================================= */
export const ZapierIcon = createIcon("logos:zapier-icon", "Zapier");
export const ClaudeIcon = createIcon("logos:claude-icon", "Claude");
export function ChatGPTIcon({
  className = "h-5 w-5",
  size = 20,
  title = "ChatGPT",
}: BrandIconProps) {
  const { theme } = useTheme();
  return (
    <Icon
      icon="simple-icons:openai"
      width={size}
      height={size}
      className={className}
      color={theme === "dark" ? "#ffffff" : "#000000"}
      aria-label={title}
      role="img"
    />
  );
}
export const NotionIcon = createIcon("logos:notion-icon", "Notion");
export const GoogleIcon = createIcon("logos:google-icon", "Google");
export const N8nIcon = createIcon("logos:n8n", "n8n");
export const RaycastIcon = createIcon(
  "simple-icons:raycast",
  "Raycast",
  "#FF6363"
);

/*
 * Canva — Logo officiel avec dégradé (SVG inline).
 * Le tracé est défini une seule fois puis réutilisé pour chaque calque.
 */
const CANVA_PATH =
  "M198.2,43.7c-0.3,0-0.6,0.2-0.8,0.7c-2,5.8-4.8,9.3-7.1,9.3c-1.3,0-1.8-1.5-1.8-3.7c0-5.7,3.4-17.8,5.1-23.4c0.2-0.7,0.3-1.3,0.3-1.8c0-1.6-0.9-2.4-3.1-2.4c-2.3,0-4.9,0.9-7.3,5.2c-0.8-3.8-3.4-5.4-7-5.4c-4.1,0-8.1,2.7-11.4,7c-3.3,4.3-7.2,5.7-10.1,5c2.1-5.1,2.9-9,2.9-11.8c0-4.5-2.2-7.2-5.8-7.2c-5.4,0-8.5,5.2-8.5,10.6c0,4.2,1.9,8.5,6.1,10.6c-3.5,7.9-8.6,15.1-10.6,15.1c-2.5,0-3.3-12.3-3.1-21.1c0.1-5,0.5-5.3,0.5-6.8c0-0.9-0.6-1.5-2.9-1.5c-5.3,0-7,4.5-7.2,9.7c-0.1,2-0.4,3.9-0.9,5.8c-2.2,7.9-6.8,14-9.8,14c-1.4,0-1.8-1.4-1.8-3.2c0-5.7,3.2-12.9,3.2-19c0-4.5-2-7.3-5.7-7.3c-4.4,0-10.1,5.2-15.6,14.9c1.8-7.4,2.5-14.6-2.8-14.6c-1.2,0-2.3,0.3-3.3,0.9c-0.7,0.3-1.1,1-1.1,1.8c0.5,7.9-6.4,28.2-12.9,28.2c-1.2,0-1.8-1.3-1.8-3.4c0-5.7,3.4-17.8,5.1-23.4c0.2-0.7,0.3-1.3,0.3-1.9c0-1.5-0.9-2.3-3.1-2.3c-2.3,0-4.9,0.9-7.3,5.2c-0.9-3.8-3.4-5.4-7-5.4c-5.9,0-12.4,6.2-15.3,14.3c-3.9,10.8-11.6,21.3-22.1,21.3c-9.5,0-14.5-7.9-14.5-20.4c0-18.1,13.3-32.8,23.1-32.8c4.7,0,6.9,3,6.9,7.6c0,5.6-3.1,8.1-3.1,10.3c0,0.6,0.5,1.3,1.6,1.3c4.3,0,9.3-5,9.3-11.9S42.4,0,32.6,0C16.3,0,0,16.3,0,37.3C0,54,8.2,64,22.4,64c9.7,0,18.2-7.5,22.7-16.3c0.5,7.3,3.8,11.1,8.9,11.1c4.5,0,8.1-2.7,10.9-7.4c1.1,4.9,3.9,7.3,7.6,7.3c4.2,0,7.8-2.7,11.1-7.6c0,3.9,0.8,7.6,4.2,7.6c1.6,0,3.5-0.4,3.8-1.8c3.6-14.7,12.4-26.8,15.1-26.8c0.8,0,1,0.8,1,1.7c0,4-2.8,12.2-2.8,17.4c0,5.7,2.4,9.4,7.4,9.4c5.5,0,11.1-6.7,14.8-16.6c1.2,9.2,3.7,16.6,7.6,16.6c4.8,0,13.5-10.2,18.7-21c2,0.3,5.1,0.2,8.1-1.9c-1.3,3.2-2,6.7-2,10.1c0,10,4.8,12.8,8.9,12.8c4.5,0,8.1-2.7,10.9-7.4c0.9,4.2,3.3,7.3,7.6,7.3c6.7,0,12.6-6.9,12.6-12.6C199.6,44.7,198.9,43.7,198.2,43.7z M58.2,53.2c-2.7,0-3.8-2.7-3.8-6.8c0-7.1,4.9-19,10-19c2.2,0,3.1,2.6,3.1,5.9C67.5,40.5,62.9,53.2,58.2,53.2z M151.5,32c-1.6-1.9-2.2-4.6-2.2-6.9c0-2.9,1.1-5.3,2.3-5.3s1.7,1.2,1.7,3C153.2,25.6,152.2,29.9,151.5,32z M172.6,53.2c-2.7,0-3.8-3.2-3.8-6.8c0-6.9,4.9-19,10-19c2.2,0,3,2.6,3,5.9C181.9,40.5,177.4,53.2,172.6,53.2z";

export function CanvaIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 199.6 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Canva"
      role="img"
    >
      <defs>
        <linearGradient
          id="canva-grad-1"
          gradientUnits="userSpaceOnUse"
          x1="197.3912"
          y1="143.9217"
          x2="31.3544"
          y2="183.4353"
          gradientTransform="matrix(1 0 0 -1 0 209.0271)"
        >
          <stop offset="0" stopColor="#7D2AE7" />
          <stop offset="0.7708" stopColor="#7D2AE7" />
          <stop offset="1" stopColor="#7D2AE7" stopOpacity="0" />
        </linearGradient>
        <radialGradient
          id="canva-grad-2"
          cx="-111.5409"
          cy="306.913"
          r="9.978172e-02"
          gradientTransform="matrix(420.0004 -432 -287.1004 -279.1257 135064.25 37552.5781)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#6420FF" />
          <stop offset="1" stopColor="#6420FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="canva-grad-3"
          cx="-111.2152"
          cy="304.8279"
          r="9.978172e-02"
          gradientTransform="matrix(1167.999 103.9999 82.8902 -930.921 104636.7734 295379.6875)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.25" stopColor="#00C4CC" />
          <stop offset="1" stopColor="#00C4CC" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="canva-grad-4"
          cx="-111.5286"
          cy="306.0371"
          r="9.978172e-02"
          gradientTransform="matrix(588.4999 -474.0003 -324.1069 -402.3982 164908.4844 70348.1406)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#6420FF" />
          <stop offset="1" stopColor="#6420FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="canva-grad-5"
          cx="-110.8691"
          cy="305.3029"
          r="9.978172e-02"
          gradientTransform="matrix(728.0006 -495.9998 -339.1491 -497.784 184267.1562 97058.9688)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#6420FF" />
          <stop offset="1" stopColor="#6420FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="canva-grad-6"
          cx="-111.2804"
          cy="304.488"
          r="9.978172e-02"
          gradientTransform="matrix(1699.9954 375.999 461.1489 -2084.9814 48781.0664 676699)"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#00C4CC" stopOpacity="0.7259" />
          <stop offset="0" stopColor="#00C4CC" />
          <stop offset="1" stopColor="#00C4CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g>
        <path fill="url(#canva-grad-1)" d={CANVA_PATH} />
        <path fill="url(#canva-grad-2)" d={CANVA_PATH} />
        <path fill="url(#canva-grad-3)" d={CANVA_PATH} />
        <path fill="url(#canva-grad-4)" d={CANVA_PATH} />
        <path fill="url(#canva-grad-5)" d={CANVA_PATH} />
        <path fill="url(#canva-grad-6)" d={CANVA_PATH} />
      </g>
    </svg>
  );
}

/* =========================================================
   GOOGLE
========================================================= */
export function GoogleDriveIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Drive"
      role="img"
    >
      <path d="M17.2 6.5h13.6L44 30.3H30.4L17.2 6.5Z" fill="#FFC107" />
      <path d="M17.2 6.5 4 30.3l6.8 11.8 13.2-23.8L17.2 6.5Z" fill="#0F9D58" />
      <path d="M10.8 42.1h26.4L44 30.3H17.6l-6.8 11.8Z" fill="#4285F4" />
    </svg>
  );
}

export const GooglePhotosIcon = createIcon("logos:google-photos", "Google Photos");

export const GmailIcon = createIcon("logos:google-gmail", "Gmail");

export function GoogleCalendarIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Calendar"
      role="img"
    >
      <path d="M9 5h30c2.2 0 4 1.8 4 4v30c0 2.2-1.8 4-4 4H9c-2.2 0-4-1.8-4-4V9c0-2.2 1.8-4 4-4Z" fill="#4285F4" />
      <path d="M5 17h38v22c0 2.2-1.8 4-4 4H9c-2.2 0-4-1.8-4-4V17Z" fill="#34A853" />
      <path d="M29 5h10c2.2 0 4 1.8 4 4v8H29V5Z" fill="#FBBC04" />
      <path d="M39 5h-7v12h11V9c0-2.2-1.8-4-4-4Z" fill="#EA4335" />
      <rect x="11" y="19" width="26" height="22" rx="2" fill="#FFFFFF" />
      <text x="24" y="35" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="16" fontWeight="700" fill="#4285F4">
        31
      </text>
    </svg>
  );
}

/* =========================================================
   SOCIAL MEDIA — couleurs officielles garanties
========================================================= */

/**
 * Instagram — SVG inline avec le dégradé officiel.
 * Le glyphe garde TOUJOURS ses couleurs, en thème clair comme sombre.
 * Aucun fond n'est ajouté ici : le parent décide.
 */
export function InstagramIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Instagram"
      role="img"
    >
      <defs>
        <radialGradient
          id="ig-brand-gradient"
          cx="30%"
          cy="107%"
          r="150%"
        >
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <path
        fill="url(#ig-brand-gradient)"
        d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"
      />
    </svg>
  );
}

export const FacebookIcon = createIcon("logos:facebook", "Facebook");

/**
 * TikTok — logo officiel avec décalages cyan / rouge.
 * Les couleurs de marque restent fixes.
 * La note centrale est TOUJOURS blanche par défaut : dans l'app, le logo
 * est rendu sur un badge carré noir (sidebar + Settings), donc une note
 * noire en thème clair serait invisible. `mono="black"` reste disponible
 * pour un usage explicite sur fond clair.
 */
const TIKTOK_PATH =
  "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

export function TikTokIcon({
  className = "h-5 w-5",
  size = 20,
  title = "TikTok",
  mono = "auto",
}: BrandIconProps) {
  // Par défaut, la note est NOIRE pour être visible sur un fond BLANC.
  // Si tu utilises un fond noir à l'avenir, tu pourras passer la prop mono="white".
  const main = mono === "white" ? MONO_WHITE : MONO_BLACK;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-1.5 -1.5 27 27"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={title}
      role="img"
    >
      {/* Décalage cyan (haut-gauche) */}
      <path d={TIKTOK_PATH} fill="#25F4EE" transform="translate(-0.9 -0.9)" />
      {/* Décalage rouge (bas-droite) */}
      <path d={TIKTOK_PATH} fill="#FE2C55" transform="translate(0.9 0.9)" />
      {/* Note principale : noire pour ressortir sur le fond blanc */}
      <path d={TIKTOK_PATH} fill={main} />
    </svg>
  );
}

/**
 * YouTube Shorts — glyphe rouge officiel toujours posé sur un fond blanc,
 * quel que soit le thème. Le rouge (#FF0033) et le triangle blanc restent
 * identiques pour conserver le contraste et l'apparence de marque partout.
 * La taille suit la classe passée par le parent (h-[11px], h-5…).
 */
export function YouTubeIcon({
  className = "h-5 w-5",
  title = "YouTube Shorts",
  contentScale = 0.74,
}: BrandIconProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{
        backgroundColor: MONO_WHITE,
        borderRadius: "24%",
      }}
      role="img"
      aria-label={title}
    >
      <span
        className="relative flex items-center justify-center"
        style={{ width: `${contentScale * 100}%`, height: `${contentScale * 100}%` }}
      >
        <SiYoutubeshorts
          className="h-full w-full"
          size="100%"
          color="#FF0033"
          title={title}
          aria-hidden="true"
        />
        {/* Triangle de lecture blanc centré sur le logo réduit. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            width: "27%",
            height: "32%",
            left: "36.5%",
            top: "34%",
            backgroundColor: "#ffffff",
            clipPath: "polygon(0 0, 100% 50%, 0 100%)",
          }}
        />
      </span>
    </span>
  );
}

/**
 * Logos qui portent leur propre fond (YouTube Shorts : blanc dans tous les thèmes).
 * Les pastilles parentes ne doivent PAS leur ajouter de fond ni
 * d'anneau (sinon on voit un contour autour) : elles laissent le logo
 * remplir tout l'espace via `isFullBleedIcon`.
 */
export function isFullBleedIcon(icon: unknown): boolean {
  return icon === YouTubeIcon;
}

export const PinterestIcon = createIcon("logos:pinterest", "Pinterest");

/**
 * Threads — glyphe local (aucun chargement réseau Iconify) qui HÉRITE de la
 * couleur du parent (`currentColor`).
 *
 * Avant : la couleur dépendait du thème global (blanc en dark, noir en light),
 * alors que la plupart des pastilles (`rounded-full bg-white text-black`)
 * restent blanches dans les deux thèmes → en dark mode le glyphe blanc était
 * invisible sur la pastille blanche et on ne voyait qu'un rond blanc.
 * Chaque pastille définit déjà un `text-*` cohérent avec son fond, donc
 * `currentColor` est toujours lisible. `mono` reste disponible pour forcer.
 */
export function ThreadsIcon({
  className = "h-5 w-5",
  size = 20,
  title = "Threads",
  mono,
}: BrandIconProps) {
  const { theme } = useTheme();
  const color =
    mono === "black"
      ? MONO_BLACK
      : mono === "white"
        ? MONO_WHITE
        : theme === "dark"
          ? MONO_WHITE
          : MONO_BLACK;
  return (
    <SiThreads
      className={className}
      size={size}
      color={color}
      title={title}
      aria-label={title}
      role="img"
    />
  );
}
// X est monochrome : son glyphe suit automatiquement le thème.
export const XIcon = createMonoIcon("simple-icons:x", "X");
export const LinkedInIcon = createIcon("logos:linkedin-icon", "LinkedIn");
export const BlueskyIcon = createIcon("simple-icons:bluesky", "Bluesky", "#0085ff");
export const MastodonIcon = createIcon("simple-icons:mastodon", "Mastodon", "#6364ff");

/**
 * Google Business Profile — icône de vitrine dessinée localement.
 * Pas de dépendance à un identifiant Iconify susceptible de manquer :
 * le SVG est embarqué dans l'application et reste visible hors réseau.
 */
export function GoogleBusinessIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Business Profile"
      role="img"
    >
      <path d="M4 9.2 5.6 4h12.8L20 9.2" stroke="#4285F4" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M4 9.2h16v10.3H4V9.2Z" fill="#FFFFFF" stroke="#4285F4" strokeWidth="1.5" />
      <path d="M4 9.2c0 1.35 1.05 2.35 2.35 2.35S8.7 10.55 8.7 9.2c0 1.35 1.05 2.35 2.35 2.35S13.4 10.55 13.4 9.2c0 1.35 1.05 2.35 2.35 2.35S18.1 10.55 18.1 9.2c0 1.35.85 2.35 1.9 2.35" fill="#FBBC04" stroke="#EA4335" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M8 19.5v-5.7h4.2v5.7" fill="#34A853" />
      <path d="M15 14h2.8v2.8H15z" fill="#4285F4" />
      <path d="M3.5 19.5h17" stroke="#4285F4" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
export const RedditIcon = createIcon("logos:reddit-icon", "Reddit", "#ff4500");

/* =========================================================
   MCP
========================================================= */
export function MCPIcon({
  className = "h-5 w-5",
  size = 20,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MCP"
      role="img"
    >
      <path d="M7 3.5A3.5 3.5 0 0 1 10.5 7v10A3.5 3.5 0 0 1 7 20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 3.5A3.5 3.5 0 0 0 13.5 7v10a3.5 3.5 0 0 0 3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M3.5 7h17M3.5 12h17M3.5 17h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* =========================================================
   OTHER BRANDS
========================================================= */
export const ManusIcon = createIcon("logos:manus-icon", "Manus");
export const GrokIcon = createIcon("simple-icons:x", "Grok", "#000000");
export const CursorIcon = createIcon("simple-icons:cursor", "Cursor", "#000000");
export const AntigravityIcon = createIcon("material-symbols:rocket-launch-rounded", "Antigravity");

/* =========================================================
   ADDITIONAL BRANDS
========================================================= */
export const GitHubIcon = createIcon("logos:github-icon", "GitHub");
export const SlackIcon = createIcon("logos:slack-icon", "Slack");
export const DiscordIcon = createIcon("logos:discord-icon", "Discord");
export const MicrosoftIcon = createIcon("logos:microsoft-icon", "Microsoft");
export const DropboxIcon = createIcon("logos:dropbox", "Dropbox");
export const LinearIcon = createIcon("logos:linear-icon", "Linear");
export const FigmaIcon = createIcon("logos:figma", "Figma");