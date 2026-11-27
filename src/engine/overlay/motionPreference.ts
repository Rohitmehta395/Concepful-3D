const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let mediaQuery: MediaQueryList | null = null;
let cachedReduce = false;
let initialized = false;
const listeners = new Set<(reduce: boolean) => void>();

function handleMediaChange(event: MediaQueryListEvent): void {
  cachedReduce = event.matches;
  for (const listener of listeners) {
    listener(cachedReduce);
  }
}

function ensureInitialized(): void {
  if (initialized) return;
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return;
  }
  initialized = true;
  mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  cachedReduce = !!mediaQuery.matches;
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleMediaChange);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(handleMediaChange);
  }
}

/**
 * Reads `(prefers-reduced-motion: reduce)` once via a single shared MediaQueryList
 * and keeps the cached boolean synchronized on live OS setting changes.
 */
export function isReducedMotion(): boolean {
  ensureInitialized();
  return cachedReduce;
}

/**
 * Subscribes to live `(prefers-reduced-motion: reduce)` changes.
 * Returns an unsubscribe function.
 */
export function subscribeReducedMotion(
  listener: (reduce: boolean) => void
): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Test-only reset to allow unit tests to swap mocked `window.matchMedia` implementations.
 */
export function _resetMotionPreferenceForTest(): void {
  if (mediaQuery) {
    if (typeof mediaQuery.removeEventListener === "function") {
      mediaQuery.removeEventListener("change", handleMediaChange);
    } else if (typeof mediaQuery.removeListener === "function") {
      mediaQuery.removeListener(handleMediaChange);
    }
  }
  mediaQuery = null;
  cachedReduce = false;
  initialized = false;
  listeners.clear();
}
