const NUMBERS: Array<{ to: number; shown: string; label: string }> = [
  { to: 2147, shown: "2,147", label: "commits" },
  { to: 541, shown: "541", label: "test files" },
  { to: 102, shown: "102", label: "migrations" },
  { to: 301, shown: "301", label: "mapped features" },
  { to: 80, shown: "80", label: "screens" },
  { to: 12, shown: "12", label: "product domains" },
];

const SHEET: Array<[string, string]> = [
  ["role", "Solo: product, design, code, operations"],
  ["app", "Next.js, TypeScript, Tailwind"],
  ["data", "Postgres on self-hosted Supabase, row-level security"],
  ["runs on", "Vercel, my own server behind a Cloudflare Tunnel"],
  ["tests", "Unit, integration and Playwright end-to-end in CI"],
  ["status", "Live at strummy.online"],
];

const HARD: Array<{ title: string; body: string }> = [
  {
    title: "Data isolation",
    body: "Row-level security on the tables that hold teachers' data, and tests that sign in as each role and try to read what they shouldn't. A teacher sees only their own students.",
  },
  {
    title: "My own production",
    body: "A self-hosted Supabase stack on my own hardware behind a Cloudflare Tunnel. Separate dev, test and production databases, the test one an anonymised copy of production, with off-site backups.",
  },
  {
    title: "LLM agents in the product",
    body: "Lesson planning and content generation are drafted by agents through OpenRouter and a self-hosted Ollama.",
  },
];

const STATUS: Array<Array<[string, string]>> = [
  [
    ["built", "Students, lessons and calendar"],
    ["built", "Song library and repertoire"],
    ["built", "Assignments and practice tracking"],
    ["built", "Chords, theory and the AI assistant"],
  ],
  [
    ["in flight", "Running a whole lesson from inside the app"],
    ["not built", "Payments: designed, not built yet"],
    ["small", "One teacher in production today. That is the truth of an early product."],
  ],
];

/**
 * Strummy case study. On wide screens usePortfolioMotion pins it and moves the four panels sideways;
 * without that (phones, reduced motion, no JS) the panels simply stack.
 */
export function StrummyCase() {
  return (
    <section className="case" id="strummy" aria-label="Strummy case study">
      <div className="case-head" aria-hidden="true">
        <span>case study · strummy</span>
        <span>
          <span className="case-idx">01</span> / 04
        </span>
        <span className="case-progress">
          <i />
        </span>
      </div>
      <div className="case-track">
        <article className="case-panel">
          <div className="case-grid">
            <div>
              <div className="case-eye case-in">Featured · live SaaS</div>
              <h2 className="case-big case-in">
                <span className="case-name">Strummy</span>
              </h2>
              <p className="case-lead case-in">
                A CRM for guitar teachers: students, lessons, a shared song library, assignments and practice
                tracking. It started as a tool for my own teaching and became the largest thing I build and run.
              </p>
              <div className="case-in case-link">
                <a className="btn ghost" href="https://strummy.online" target="_blank" rel="noopener noreferrer">
                  strummy.online ↗
                </a>
              </div>
            </div>
            <div className="case-card case-spec case-in">
              <div className="case-cn">strummy · project sheet</div>
              {SHEET.map(([tag, text]) => (
                <div className="case-li" key={tag}>
                  <span className="mono">{tag}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="case-panel">
          <div className="case-grid">
            <div>
              <div className="case-eye case-in">02 · The scale</div>
              <h3 className="case-h case-in">One person, a whole product.</h3>
              <p className="case-lead case-in">
                Every number here is counted from the repository and the project tracker, December 2026.
              </p>
            </div>
            <div className="case-nums case-in">
              {NUMBERS.map((n) => (
                <div className="case-num" key={n.label}>
                  <div className="case-nv">
                    <span className="case-count" data-to={n.to}>
                      {n.shown}
                    </span>
                  </div>
                  <div className="case-nl">{n.label}</div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="case-panel">
          <div className="case-wide">
            <div className="case-eye case-in">03 · Three hard things</div>
            <h3 className="case-h case-in">Where the real work went.</h3>
            <div className="case-hard">
              {HARD.map((h, i) => (
                <div className="case-card case-in" key={h.title}>
                  <div className="case-cn">{"abc"[i]}</div>
                  <h4>{h.title}</h4>
                  <p>{h.body}</p>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="case-panel">
          <div className="case-wide">
            <div className="case-eye case-in">04 · Honest status</div>
            <h3 className="case-h case-in">What is there, and what isn’t.</h3>
            <div className="case-two">
              {STATUS.map((col, i) => (
                <div className="case-in" key={i}>
                  {col.map(([tag, text]) => (
                    <div className="case-li" key={text}>
                      <span className="mono">{tag}</span>
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
