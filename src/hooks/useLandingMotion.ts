import { useEffect, type RefObject } from "react";

/**
 * Reveals landing-page elements when they enter the viewport.
 *
 * The page marks each target with data-reveal="left" or data-reveal="right".
 * CSS handles the motion; this hook only observes visibility and staggers
 * nearby elements. Browsers without IntersectionObserver receive fully visible
 * content immediately; reduced-motion users get a shorter slide (see index.css).
 */
export function useLandingMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(
        '[data-reveal="left"], [data-reveal="right"]',
      ),
    );
    if (!targets.length) return;

    const showAll = () => {
      targets.forEach((element) => element.setAttribute("data-revealed", ""));
    };

    // Reduced-motion users still get the reveal (a shorter, blur-free slide
    // defined in index.css); only browsers without IntersectionObserver skip it.
    if (!("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    const orderBySection = new Map<Element, number>();
    for (const element of targets) {
      const section = element.closest("section, footer") ?? root;
      const order = orderBySection.get(section) ?? 0;
      orderBySection.set(section, order + 1);
      element.style.setProperty(
        "--reveal-delay",
        `${Math.min(order, 4) * 110}ms`,
      );
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          currentObserver.unobserve(entry.target);
        }
      },
      {
        // Wait until a slice of the element is actually on screen so the
        // slide-in is seen, not finished below the fold.
        threshold: 0.12,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    targets.forEach((element) => {
      if (!element.hasAttribute("data-revealed")) observer.observe(element);
    });

    return () => {
      observer.disconnect();
      targets.forEach((element) => {
        element.removeAttribute("data-revealed");
        element.style.removeProperty("--reveal-delay");
      });
    };
  }, [rootRef]);
}
