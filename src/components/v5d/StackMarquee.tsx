const WORDS = [
  "TypeScript", "Next.js", "React", "Supabase", "Postgres", "Playwright", "Jest",
  "Docker", "systemd", "Tailscale", "Cloudflare Tunnel", "GitHub Actions", "Python", ".NET",
];

/** Decorative strip of tools; usePortfolioMotion loops it and speeds it up with the scroll. The list is doubled for a seamless loop. */
export function StackMarquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-inner">
        {[...WORDS, ...WORDS].map((w, i) => (
          <span className={i < WORDS.length ? "marquee-word" : "marquee-word is-loop"} key={i}>
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}
