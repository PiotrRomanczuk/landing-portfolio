// Portfolio theme. The choice lives on <html data-v5d-theme>, set by an inline script in <head> before the
// first paint, so the page never starts dark and flips after hydration. React keeps no theme state.

/**
 * Writes the theme on <html>: the stored choice, else the system's preference.
 * Self-contained on purpose (no imports, no outer names): its source text is also the inline script.
 */
function applyTheme() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("v5d-theme");
  } catch {}
  const system = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.documentElement.dataset.v5dTheme = stored === "light" || stored === "dark" ? stored : system;
}

/** Runs in <head> on every full page load. */
export const THEME_SCRIPT = `(${applyTheme.toString()})()`;

/**
 * Puts the theme back when it is missing. When hydration fails React renders the document again and
 * strips every attribute it did not write itself from <html>, this one included.
 */
export function ensureTheme() {
  if (!document.documentElement.dataset.v5dTheme) applyTheme();
}

/** Flips the theme and remembers it. One cross-fade of the page instead of a colour transition per element. */
export function switchTheme() {
  ensureTheme();
  const html = document.documentElement;
  const next = html.dataset.v5dTheme === "light" ? "dark" : "light";
  try {
    localStorage.setItem("v5d-theme", next);
  } catch {}

  // globals.css eases every colour change; left on, each element would run its own transition here.
  html.classList.add("theme-switching");
  const done = () => html.classList.remove("theme-switching");
  const apply = () => {
    html.dataset.v5dTheme = next;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && typeof document.startViewTransition === "function") {
    const fade = document.startViewTransition(apply);
    // `ready` rejects when the browser skips the fade (a hidden tab, a second switch); the theme is applied all the same.
    fade.ready.catch(() => {});
    fade.finished.then(done, done);
  } else {
    apply();
    requestAnimationFrame(() => requestAnimationFrame(done));
  }
}
