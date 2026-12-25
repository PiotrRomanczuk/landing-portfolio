"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/data/locale";
import type { TalkCopy } from "@/data/talk";
import { LIMITS, TOPICS, tooShort, type MustField } from "@/lib/card-message";

type Status = "idle" | "sending" | "sent" | "failed";
type Props = { copy: TalkCopy["form"]; locale: Locale; whatsapp: string };

/** "Prefer to write here?": one line that opens a form. It posts to /api/card-message, which lands in the owner's inbox. */
export function MessageForm({ copy, locale, whatsapp }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [wrong, setWrong] = useState<MustField[]>([]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const missing = tooShort(fields);
    setWrong(missing);
    setStatus(missing.length ? "idle" : "sending");
    if (missing.length) return form.querySelector<HTMLElement>(`[name="${missing[0]}"]`)?.focus();
    try {
      const answer = await fetch("/api/card-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The server drops messages sent within two seconds of the visit: only bots are that fast.
        body: JSON.stringify({ ...fields, lang: locale, elapsedMs: Math.round(performance.now()) }),
      });
      setStatus(answer.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  /** A field marked as wrong stays so until somebody types in it. */
  const field = (name: MustField) => ({
    name,
    required: true,
    maxLength: LIMITS[name],
    "aria-invalid": wrong.includes(name),
    "aria-describedby": wrong.includes(name) ? "write-problem" : undefined,
    onInput: () => setWrong(wrong.filter((other) => other !== name)),
  });

  if (status === "sent") {
    return (
      <p className="write" role="status" tabIndex={-1} ref={(text) => text?.focus()}>
        <b>{copy.sent}</b>
      </p>
    );
  }

  return (
    <details className="write">
      <summary>
        <span>{copy.open}</span>
      </summary>
      {/* "post" matters only if the script has not come: then the message must not end up in the address. */}
      <form method="post" onSubmit={send} noValidate>
        <label>
          <span>
            {copy.name} ({copy.optional})
          </span>
          <input name="name" type="text" autoComplete="name" maxLength={LIMITS.name} />
        </label>
        <label>
          {copy.contact}
          <input type="text" inputMode="email" autoComplete="email" {...field("contact")} />
        </label>
        <label>
          {copy.topic}
          <select name="topic">
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {copy.topics[topic]}
              </option>
            ))}
          </select>
        </label>
        <label className="wide">
          {copy.message}
          <textarea rows={5} {...field("message")} />
        </label>
        {/* People never see this field; bots fill in every one. */}
        <label className="hp" aria-hidden="true">
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
        <div className="wide row">
          <button className="btn solid" type="submit" aria-disabled={status === "sending"}>
            {status === "sending" ? copy.sending : copy.send}
          </button>
          <p role="alert" id="write-problem">
            {wrong.length ? copy.invalid : null}
            {status === "failed" ? (
              <>
                {copy.failed}{" "}
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  {copy.instead}
                </a>
                .
              </>
            ) : null}
          </p>
          <p className="route">{copy.route}</p>
        </div>
      </form>
    </details>
  );
}
