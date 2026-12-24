// Portfolio theme. The choice lives on <html data-v5d-theme>, set by an inline script in <head> before the
// first paint, so the page never starts dark and flips after hydration. React keeps no theme state.

const KEY = "v5d-theme";

/** Runs in <head> on every full page load: the stored choice, else the system's preference. */
export const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("${KEY}");document.documentElement.dataset.v5dTheme=s==="light"||s==="dark"?s:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}catch(e){}})()`;

/** Flips the theme and remembers it. One cross-fade of the page instead of a colour transition per element. */
export function switchTheme() {
  const html = document.documentElement;
  const next = html.dataset.v5dTheme === "light" ? "dark" : "light";
  try {
    localStorage.setItem(KEY, next);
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
