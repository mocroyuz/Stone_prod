import type { CSSProperties } from "react";
import {
  SiFacebook,
  SiInstagram,
  SiPinterest,
  SiThreads,
  SiTiktok,
  SiYoutubeshorts,
} from "@icons-pack/react-simple-icons";

/**
 * Arcs concentriques centrés sur le coin bas-droit du hero, avec les réseaux
 * réellement disponibles posés dessus. Purement décoratif (les réseaux sont
 * détaillés plus bas dans la page).
 *
 * Deux couches, pour passer de part et d'autre de la maquette :
 *  - "arcs"  : les cercles, derrière l'image du hero ;
 *  - "tiles" : les pastilles, par-dessus, avec un léger flottement
 *    (coupé avec prefers-reduced-motion, voir index.css).
 * Les deux utilisent la même géométrie, donc les pastilles restent sur les arcs.
 */

type OrbitTile = { Logo: typeof SiInstagram; angle: number; delay: number };
type Ring = {
  /** Rayon, en unités de la largeur du conteneur (cqw). */
  radius: number;
  tiles: OrbitTile[];
};

const RINGS: Ring[] = [
  { radius: 24, tiles: [{ Logo: SiInstagram, angle: 108, delay: 0 }] },
  { radius: 38, tiles: [{ Logo: SiPinterest, angle: 168, delay: -2.5 }] },
  { radius: 52, tiles: [{ Logo: SiTiktok, angle: 168, delay: -1.5 }] },
  {
    radius: 66,
    tiles: [
      { Logo: SiFacebook, angle: 146, delay: -3 },
      { Logo: SiThreads, angle: 156, delay: -4.5 },
      { Logo: SiYoutubeshorts, angle: 166, delay: -6 },
    ],
  },
  { radius: 82, tiles: [] },
];

export default function HeroOrbit({ layer }: { layer: "arcs" | "tiles" }) {
  return (
    <div
      aria-hidden="true"
      className={[
        "pointer-events-none absolute inset-y-0 right-0 -left-[45%] overflow-hidden [container-type:inline-size] lg:-left-[55%]",
        layer === "tiles" ? "z-20" : "z-0",
      ].join(" ")}
    >
      {RINGS.map((ring) => {
        /* Au moins 14 px de diamètre par unité de rayon : arcs amples sur mobile. */
        const size = `max(${ring.radius * 2}cqw, ${ring.radius * 14}px)`;
        const style: CSSProperties = {
          width: size,
          height: size,
          right: `calc(${size} / -2)`,
          bottom: `calc(${size} / -2)`,
        };

        return (
          <div
            key={ring.radius}
            className={[
              "absolute rounded-full",
              layer === "arcs" ? "border border-black/[0.13]" : "",
            ].join(" ")}
            style={style}
          >
            {layer === "tiles" &&
              ring.tiles.map(({ Logo, angle, delay }) => {
                const rad = (angle * Math.PI) / 180;
                return (
                  <div
                    key={angle}
                    className="absolute"
                    style={{
                      left: `${50 + 50 * Math.cos(rad)}%`,
                      top: `${50 - 50 * Math.sin(rad)}%`,
                    }}
                  >
                    <div className="-translate-x-1/2 -translate-y-1/2">
                      <div className="mock-bob" style={{ animationDelay: `${delay}s` }}>
                        <span
                          className="flex items-center justify-center rounded-[22%] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_2px_4px_rgba(0,0,0,0.05),0_14px_26px_-10px_rgba(0,0,0,0.22)]"
                          style={{
                            width: "max(40px, 5.4cqw)",
                            height: "max(40px, 5.4cqw)",
                          }}
                        >
                          <Logo color="#0c0c0d" className="h-[46%] w-[46%]" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}
