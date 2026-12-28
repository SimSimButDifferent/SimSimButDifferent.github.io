"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import {
  classifyLinkClick,
  googleAnalyticsInlineScript,
  gtagJsSrc,
  isProductionAnalyticsHost,
  readLinkText,
  GA_MEASUREMENT_ID,
} from "@/lib/analytics.mjs";
import {
  CONSENT_EVENT,
  CONSENT_KEY,
  GRANTED,
  analyticsCookieNames,
  cookieDomains,
  parseChoice,
} from "@/lib/consent.mjs";

// Switch the tag off and remove its cookies when a visitor changes to no.
function stopAnalytics() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  for (const name of analyticsCookieNames(document.cookie)) {
    for (const domain of cookieDomains(window.location.hostname)) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

const Analytics = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Live site only, and only after the visitor has said yes.
    if (!isProductionAnalyticsHost(window.location.hostname)) return undefined;
    const apply = (choice) => {
      const granted = choice === GRANTED;
      if (granted) window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
      else stopAnalytics();
      setEnabled(granted);
    };
    let stored = null;
    try {
      stored = parseChoice(window.localStorage.getItem(CONSENT_KEY));
    } catch {
      // Storage blocked: no stored yes, so nothing loads.
    }
    apply(stored);
    const onChoice = (event) => apply(event.detail);
    window.addEventListener(CONSENT_EVENT, onChoice);
    return () => window.removeEventListener(CONSENT_EVENT, onChoice);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const handleClick = (event) => {
      if (!window.__driGaReady || typeof window.gtag !== "function") return;
      const target = event.target;
      const element =
        target instanceof Element ? target : target?.parentElement;
      if (!element) return;
      const anchor = element.closest("a");
      if (!anchor) return;

      const classified = classifyLinkClick({
        href: anchor.getAttribute("href"),
        linkText: readLinkText(anchor),
        pagePath: window.location.pathname || "/",
        currentHost: window.location.hostname,
      });
      if (!classified) return;
      window.gtag("event", classified.eventName, classified.params);
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <Script id="google-analytics-src" src={gtagJsSrc()} />
      <Script id="google-analytics">{googleAnalyticsInlineScript()}</Script>
    </>
  );
};

export default Analytics;
