// Portfolio theme. Light or dark follows the visitor's system in plain CSS (app/(main)/v5d-theme.css), so the
// first paint is right without any script. A choice made with the palette's switch is stored, and written on
// <html data-v5d-theme> before the first paint. React keeps no theme state.

type Theme = "light" | "dark";
const LIGHT_SYSTEM = "(prefers-color-scheme: light)";
const systemTheme = (): Theme => (matchMedia(LIGHT_SYSTEM).matches ? "light" : "dark");

/** Writes a stored choice on <html>. Self-contained on purpose: its source text is also the inline script. */
function applyStoredTheme() {
  try {
    const stored = localStorage.getItem("v5d-theme");
    if (stored === "light" || stored === "dark") document.documentElement.dataset.v5dTheme = stored;
  } catch {}
}

/** Runs in <head> on every full page load. */
export const THEME_SCRIPT = `(${applyStoredTheme.toString()})()`;

/** The theme on show, or about to be: a second switch in quick succession starts from here, not from the DOM. */
let current: Theme = "dark";
/** The visitor picked a theme, now or on an earlier visit. Until then the page follows the system. */
let chosen = false;
let holds = 0;

/**
 * Keeps colour transitions off around a theme change. globals.css eases every colour change: left on, some 1,900
 * elements would each run their own transition, and in Safari text stays unreadable for seconds while they queue
 * up. The returned release waits until the change has been painted, and for overlapping holds until the last one.
 */
function holdTransitions() {
  const root = document.documentElement;
  holds++;
  root.classList.add("theme-switching");
  const release = () => {
    if (--holds === 0) root.classList.remove("theme-switching");
  };
  return () => requestAnimationFrame(() => requestAnimationFrame(release));
}

/**
 * While the portfolio is mounted the theme on show is written on <html>, the system's included. CSS then never
 * changes it by itself: a system that goes light or dark is followed here, with the transitions held off.
 *
 * Also puts a stored choice back when it has gone missing: when hydration fails React renders the document again
 * and strips every attribute it did not write itself from <html>.
 */
export function mountTheme() {
  const root = document.documentElement;
  const missing = !root.dataset.v5dTheme;
  if (missing) applyStoredTheme();
  const choice = root.dataset.v5dTheme as Theme | undefined;
  chosen = !!choice;
  if (missing && choice && choice !== systemTheme()) holdTransitions()();
  current = choice ?? systemTheme();
  root.dataset.v5dTheme = current;

  const system = matchMedia(LIGHT_SYSTEM);
  const follow = () => {
    if (chosen) return;
    const release = holdTransitions();
    current = systemTheme();
    root.dataset.v5dTheme = current;
    release();
  };
  system.addEventListener("change", follow);
  return () => {
    system.removeEventListener("change", follow);
    if (!chosen) delete root.dataset.v5dTheme;
  };
}

/** Flips the theme and remembers it: one cross-fade of the whole page where the browser can do it. */
export function switchTheme() {
  const next: Theme = current === "light" ? "dark" : "light";
  current = next;
  chosen = true;
  try {
    localStorage.setItem("v5d-theme", next);
  } catch {}

  const release = holdTransitions();
  const apply = () => {
    document.documentElement.dataset.v5dTheme = next;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && typeof document.startViewTransition === "function") {
    const fade = document.startViewTransition(apply);
    // `ready` rejects when the browser skips the fade (a hidden tab, a second switch); the theme is applied all the same.
    fade.ready.catch(() => {});
    fade.finished.then(release, release);
  } else {
    apply();
    release();
  }
}
