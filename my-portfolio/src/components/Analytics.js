"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import {
  classifyLinkClick,
  googleAnalyticsInlineScript,
  gtagJsSrc,
  isProductionAnalyticsHost,
  readLinkText,
} from "@/lib/analytics.mjs";

const Analytics = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isProductionAnalyticsHost(window.location.hostname));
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
      <Script id="google-analytics-src" async src={gtagJsSrc()} />
      <Script id="google-analytics">{googleAnalyticsInlineScript()}</Script>
    </>
  );
};

export default Analytics;
