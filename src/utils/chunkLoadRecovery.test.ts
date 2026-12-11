import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installChunkLoadRecovery } from "./chunkLoadRecovery";

// Mirrors what Vite's preload helper dispatches when a chunk fails to load.
function dispatchPreloadError(payload: unknown): Event {
  const event = new Event("vite:preloadError", { cancelable: true });
  (event as Event & { payload?: unknown }).payload = payload;
  window.dispatchEvent(event);
  return event;
}

describe("installChunkLoadRecovery", () => {
  let uninstall: () => void;
  let reload: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    sessionStorage.clear();
    reload = vi.fn();
    uninstall = installChunkLoadRecovery(reload);
  });

  afterEach(() => {
    uninstall();
  });

  it("does not prevent the default so Vite rethrows instead of resolving import() with undefined", () => {
    const event = dispatchPreloadError(
      new Error(
        "Failed to fetch dynamically imported module: https://stone.test/assets/Create-abc123.js"
      )
    );

    // If this were prevented, React.lazy would crash on `undefined.default`.
    expect(event.defaultPrevented).toBe(false);
  });

  it("reloads once for a stale chunk", () => {
    dispatchPreloadError(
      new Error(
        "Failed to fetch dynamically imported module: https://stone.test/assets/Create-abc123.js"
      )
    );

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not reload again for the same asset (no reload loop)", () => {
    const error = new Error(
      "Failed to fetch dynamically imported module: https://stone.test/assets/Create-abc123.js"
    );

    dispatchPreloadError(error);
    dispatchPreloadError(error);

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not let a legacy reload marker block recovery", () => {
    const assetUrl = "https://stone.test/assets/Create-abc123.js";
    sessionStorage.setItem(`stone:chunk-reload:${assetUrl}`, "1");

    dispatchPreloadError(
      new Error(`Failed to fetch dynamically imported module: ${assetUrl}`)
    );

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("allows recovery again when the Vite entrypoint changes", () => {
    const entrypoint = document.createElement("script");
    entrypoint.type = "module";
    entrypoint.src = "/assets/index-old.js";
    document.head.appendChild(entrypoint);

    const error = new Error(
      "Failed to fetch dynamically imported module: https://stone.test/assets/Create-abc123.js"
    );

    dispatchPreloadError(error);
    entrypoint.src = "/assets/index-new.js";
    dispatchPreloadError(error);

    expect(reload).toHaveBeenCalledTimes(2);
    entrypoint.remove();
  });

  it("reloads when a stale stylesheet cannot be preloaded", () => {
    dispatchPreloadError(
      new Error("Unable to preload CSS for /assets/index-abc123.css")
    );

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("ignores unrelated errors", () => {
    const event = dispatchPreloadError(new Error("Something else broke"));

    expect(event.defaultPrevented).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
