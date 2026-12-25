"use client";

import { useEffect, useRef, useState } from "react";

/** `what` tells screen readers which value it copies: there are two such buttons side by side. */
export function CopyButton({ value, what, label, done }: { value: string; what: string; label: string; done: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // No access to the clipboard: the value stands right beside the button.
    }
    setIsCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsCopied(false), 2200);
  }

  return (
    <button type="button" onClick={copy}>
      <span role="status">{isCopied ? done : label}</span>
      <span className="for-readers">: {what}</span>
    </button>
  );
}
