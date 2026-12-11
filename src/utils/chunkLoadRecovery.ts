/**
 * Recover from stale HTML that points to a hashed Vite chunk no longer
 * present in the active deployment. Reload once per failed asset to avoid
 * an infinite reload loop if the deployment itself is incomplete.
 *
 * IMPORTANT: never call `event.preventDefault()` on `vite:preloadError`.
 * Vite's preload helper only rethrows the error when the event is NOT
 * default-prevented. Otherwise the failed `import()` resolves with
 * `undefined`, and `React.lazy` then crashes with
 * "Cannot read properties of undefined (reading 'default')".
 */
const CHUNK_ERROR_PATTERN =
  /failed to fetch dynamically imported module|loading chunk|failed to load module script|error loading dynamically imported module|unable to preload|cannot read properties of undefined.*default|reading ['"]default['"]/i;

function getEntrypointSignature(): string {
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]')
  );
  const signature = scripts
    .map((script) => {
      try {
        const url = new URL(script.src, window.location.href);
        return `${url.pathname}${url.search}`;
      } catch {
        return script.src;
      }
    })
    .sort()
    .join("|");

  return signature || window.location.pathname;
}

export function installChunkLoadRecovery(
  reload: () => void = () => window.location.reload()
): () => void {
  if (typeof window === "undefined") return () => {};

  const recover = (reason: unknown) => {
    const message =
      reason instanceof Error ? reason.message : String(reason ?? "");
    if (!CHUNK_ERROR_PATTERN.test(message)) return;

    const assetUrl =
      message.match(/https?:\/\/[^\s"'<>]+|\/assets\/[^\s"'<>]+/)?.[0] ??
      window.location.pathname;
    // Include the current Vite entrypoint so a deployment with a new
    // main bundle can recover even when this tab already recorded an older
    // failed chunk under the previous key format.
    const key = `stone:chunk-reload:v2:${getEntrypointSignature()}:${assetUrl}`;

    try {
      if (sessionStorage.getItem(key) === "1") return;
      sessionStorage.setItem(key, "1");
    } catch {
      // If storage is unavailable, avoid an uncontrolled reload loop.
      return;
    }

    reload();
  };

  const onPreloadError = (event: Event) => {
    // Do not call event.preventDefault(): see the note at the top of the file.
    const viteEvent = event as CustomEvent & { payload?: unknown };
    recover(viteEvent.payload ?? viteEvent.detail);
  };
  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    recover(event.reason);
  };

  window.addEventListener("vite:preloadError", onPreloadError);
  window.addEventListener("unhandledrejection", onUnhandledRejection);

  return () => {
    window.removeEventListener("vite:preloadError", onPreloadError);
    window.removeEventListener("unhandledrejection", onUnhandledRejection);
  };
}
