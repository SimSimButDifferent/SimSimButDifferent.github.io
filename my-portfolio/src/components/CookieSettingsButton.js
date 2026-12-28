"use client";

import { OPEN_EVENT } from "@/lib/consent.mjs";

export default function CookieSettingsButton({ className = "" }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}
