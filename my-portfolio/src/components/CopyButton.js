"use client";

import { useState } from "react";

// Copies a code block's text, e.g. the RFQ checklist in an article.
export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="focus-ring absolute right-2 top-2 inline-flex min-h-[44px] items-center rounded-lg border border-line bg-navy px-3 text-xs font-semibold uppercase tracking-wide text-ink-inverse transition-colors duration-150 hover:bg-surface"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
