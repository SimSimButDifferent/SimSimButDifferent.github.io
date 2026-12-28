"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CONSENT_EVENT,
  CONSENT_KEY,
  DENIED,
  GRANTED,
  OPEN_EVENT,
  parseChoice,
  serialiseChoice,
} from "@/lib/consent.mjs";

// Asks once whether visitor statistics may run. Both answers look the same
// and take one press. The footer's "Cookie settings" button opens it again.
const button =
  "focus-ring min-h-[44px] flex-1 rounded-lg border border-ink-inverse px-5 py-2 font-semibold text-ink-inverse transition-colors duration-150 hover:bg-navy sm:flex-none";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => {
    let stored = null;
    try {
      stored = parseChoice(window.localStorage.getItem(CONSENT_KEY));
    } catch {
      // Storage blocked: ask on each visit, and nothing loads until a yes.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!stored) setOpen(true);

    const reopen = () => {
      setOpen(true);
      window.requestAnimationFrame(() => headingRef.current?.focus());
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = (choice) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, serialiseChoice(choice));
    } catch {
      // The choice still applies to this page view.
    }
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <section
      aria-labelledby="cookie-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface px-4 py-4 text-sm font-light text-ink-inverse sm:px-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-[60ch]">
          <h2
            id="cookie-title"
            ref={headingRef}
            tabIndex={-1}
            className="font-semibold outline-none"
          >
            Can this site count your visit?
          </h2>
          <p>
            Google Analytics cookies show which pages get read. They stay off
            unless you say yes.{" "}
            <Link href="/privacy" className="link-inverse">
              Privacy
            </Link>
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" className={button} onClick={() => choose(DENIED)}>
            No thanks
          </button>
          <button type="button" className={button} onClick={() => choose(GRANTED)}>
            Yes, that&apos;s fine
          </button>
        </div>
      </div>
    </section>
  );
}
