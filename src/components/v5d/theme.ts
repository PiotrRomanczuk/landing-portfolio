// Portfolio theme. Light or dark follows the visitor's system in plain CSS (app/(main)/v5d-theme.css), so the
// first paint is right without any script. Script is only for a choice made with the palette's switch: it is
// stored, and written on <html data-v5d-theme> before the first paint. React keeps no theme state.

/** Writes a stored choice on <html>. Self-contained on purpose: its source text is also the inline script. */
function applyStoredTheme() {
  try {
    const stored = localStorage.getItem("v5d-theme");
    if (stored === "light" || stored === "dark") document.documentElement.dataset.v5dTheme = stored;
  } catch {}
}

/** Runs in <head> on every full page load. */
export const THEME_SCRIPT = `(${applyStoredTheme.toString()})()`;

/**
 * Keeps colour transitions off until the coming theme change has been painted. globals.css eases every colour
 * change: left on, some 1,900 elements would each run their own transition, and in Safari text stays unreadable
 * for seconds while they queue up.
 */
function holdTransitions() {
  const html = document.documentElement;
  html.classList.add("theme-switching");
  return () => html.classList.remove("theme-switching");
}
const afterPaint = (run: () => void) => requestAnimationFrame(() => requestAnimationFrame(run));

/**
 * Puts a stored choice back when it has gone missing. When hydration fails React renders the document again
 * and strips every attribute it did not write itself from <html>, this one included.
 */
export function restoreTheme() {
  const html = document.documentElement;
  if (html.dataset.v5dTheme) return;
  applyStoredTheme();
  if (html.dataset.v5dTheme) afterPaint(holdTransitions());
}

/** The system going light or dark while the page is open changes it in CSS; this only keeps the change clean. */
export function watchSystemTheme() {
  const system = matchMedia("(prefers-color-scheme: light)");
  const onChange = () => afterPaint(holdTransitions());
  system.addEventListener("change", onChange);
  return () => system.removeEventListener("change", onChange);
}

/** Flips the theme and remembers it: one cross-fade of the whole page where the browser can do it. */
export function switchTheme() {
  const html = document.documentElement;
  const shown = html.dataset.v5dTheme ?? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const next = shown === "light" ? "dark" : "light";
  try {
    localStorage.setItem("v5d-theme", next);
  } catch {}

  const release = holdTransitions();
  const apply = () => {
    html.dataset.v5dTheme = next;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && typeof document.startViewTransition === "function") {
    const fade = document.startViewTransition(apply);
    // `ready` rejects when the browser skips the fade (a hidden tab, a second switch); the theme is applied all the same.
    fade.ready.catch(() => {});
    fade.finished.then(release, release);
  } else {
    apply();
    afterPaint(release);
  }
}
