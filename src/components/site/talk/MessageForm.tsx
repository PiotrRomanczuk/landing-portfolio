"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/data/locale";
import type { TalkCopy } from "@/data/talk";
import { LIMITS, TOPICS } from "@/lib/card-message";

type Status = "idle" | "sending" | "sent" | "invalid" | "failed";
type Props = { copy: TalkCopy["form"]; locale: Locale; whatsapp: string };

/** "Prefer to write here?": one line that opens a form. It posts to /api/card-message, which lands in the owner's inbox. */
export function MessageForm({ copy, locale, whatsapp }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const shownAt = useRef(0);

  // The server drops messages sent within two seconds of the page appearing: only bots are that fast.
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    try {
      const answer = await fetch("/api/card-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, lang: locale, elapsedMs: Date.now() - shownAt.current }),
      });
      setStatus(answer.ok ? "sent" : answer.status === 400 ? "invalid" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <p className="write" role="status">
        <b>{copy.sent}</b>
      </p>
    );
  }

  return (
    <details className="write">
      <summary>
        <span>{copy.open}</span>
      </summary>
      <form onSubmit={send} noValidate>
        <label>
          <span>
            {copy.name} ({copy.optional})
          </span>
          <input name="name" type="text" autoComplete="name" maxLength={LIMITS.name} />
        </label>
        <label>
          {copy.contact}
          <input name="contact" type="text" inputMode="email" autoComplete="email" required maxLength={LIMITS.contact} aria-invalid={status === "invalid"} />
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
          <textarea name="message" rows={5} required maxLength={LIMITS.message} aria-invalid={status === "invalid"} />
        </label>
        {/* People never see this field; bots fill in every one. */}
        <label className="hp" aria-hidden="true">
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
        <div className="wide row">
          <button className="btn solid" type="submit" disabled={status === "sending"}>
            {status === "sending" ? copy.sending : copy.send}
          </button>
          <p role="alert">
            {status === "invalid" ? copy.invalid : null}
            {status === "failed" ? (
              <>
                {copy.failed}{" "}
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </>
            ) : null}
          </p>
          <p className="route">{copy.route}</p>
        </div>
      </form>
    </details>
  );
}
