import { useEffect, type RefObject } from "react";

/** Ferme un menu au clic en dehors de `ref` ou avec Échap. */
export function useDismiss(open: boolean, ref: RefObject<HTMLElement | null>, onDismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      // Le voile gère lui-même son clic (évite un clic « à travers » sur tactile).
      if (ref.current?.contains(target) || target.closest("[data-bb-scrim]")) return;
      onDismiss();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, onDismiss]);
}
