"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

/** `what` tells screen readers which value it copies: there are two such buttons side by side. */
export function CopyButton({ value, what, label, done }: { value: string; what: string; label: string; done: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    const shown = currentTarget.closest("dd")?.previousElementSibling;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // No access to the clipboard: the value beside the button is selected, ready to be copied by hand.
      if (shown) window.getSelection()?.selectAllChildren(shown);
      return;
    }
    setIsCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsCopied(false), 2200);
  }

  return (
    <>
      <button type="button" onClick={copy}>
        {isCopied ? done : label}
        <span className="for-readers"> {what}</span>
      </button>
      <span className="for-readers" role="status">
        {isCopied ? done : null}
      </span>
    </>
  );
}
