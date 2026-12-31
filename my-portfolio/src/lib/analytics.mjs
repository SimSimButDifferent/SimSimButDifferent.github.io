// GA4 for dreaminreality.co.uk. Pure helpers so the host gate and click
// events can be tested without a browser. The tag itself stays a normal
// gtag config so the default page_view (including app-router history
// changes) is unchanged.

import { SITE_URL } from "./siteUrl.mjs";

export const GA_MEASUREMENT_ID = "G-FTY7N2QF09";

const SITE_HOSTS = new Set([
  "www.dreaminreality.co.uk",
  "dreaminreality.co.uk",
]);

const GA_PARAM_MAX = 100;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
// Spaced or punctuated numbers, e.g. "+44 (0)1233 234583".
const PHONE_TEXT_RE = /(?:\+\d|\(\d|\b\d)[\d\s().-]{6,}\d/;
const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

const clip = (value) => {
  const text = String(value);
  if (text.length <= GA_PARAM_MAX) return text;
  return text.slice(0, GA_PARAM_MAX);
};

const normaliseHost = (hostname) =>
  String(hostname ?? "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");

const digitCount = (value) => value.replace(/\D/g, "").length;

const textHasPersonalData = (value) => {
  if (EMAIL_RE.test(value)) return true;
  const match = value.match(PHONE_TEXT_RE);
  if (!match) return false;
  return digitCount(match[0]) >= 8;
};

export const safeLinkText = (text) => {
  const cleaned = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned || textHasPersonalData(cleaned)) return "";
  return clip(cleaned);
};

export const isProductionAnalyticsHost = (hostname) =>
  SITE_HOSTS.has(normaliseHost(hostname));

export const gtagJsSrc = () =>
  `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

// Same commands as the previous layout snippet. send_page_view stays at
// the gtag default so the first page_view, and later history-based
// page_views from the app router, are still collected by the library.
export const googleAnalyticsInlineScript = () => `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
if (!window.__driGaReady) {
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', '${GA_MEASUREMENT_ID}', { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 15552000, cookie_update: false });
  window.__driGaReady = true;
}
`;

export const readLinkText = (anchor) => {
  if (!anchor) return "";
  const text = String(anchor.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (text) return text;
  const aria =
    typeof anchor.getAttribute === "function"
      ? anchor.getAttribute("aria-label")
      : "";
  if (aria && String(aria).trim()) return String(aria).trim();
  const image =
    typeof anchor.querySelector === "function"
      ? anchor.querySelector("img")
      : null;
  const alt =
    image && typeof image.getAttribute === "function"
      ? image.getAttribute("alt")
      : "";
  return alt ? String(alt).trim() : "";
};

const isRelativeHref = (href) => {
  if (href.startsWith("//")) return false;
  return !SCHEME_RE.test(href);
};

const isWhatsAppHost = (host) =>
  host === "wa.me" || host.endsWith(".wa.me") || host === "api.whatsapp.com";

const isInternalHost = (host, currentHost) => {
  if (!host) return true;
  if (host === currentHost) return true;
  return SITE_HOSTS.has(host) && SITE_HOSTS.has(currentHost);
};

const sharedParams = (pagePath, linkText) => {
  const params = {};
  const path = typeof pagePath === "string" ? pagePath.trim() : "";
  if (path) params.page_path = clip(path);
  const safe = safeLinkText(linkText);
  if (safe) params.link_text = safe;
  return params;
};

const urlHasPersonalData = (url) => {
  if (EMAIL_RE.test(url.toString())) return true;
  return /\d{8,}/.test(`${url.pathname}${url.search}`);
};

export const classifyLinkClick = ({
  href,
  linkText = "",
  pagePath = "",
  currentHost = "",
} = {}) => {
  if (typeof href !== "string") return null;
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;
  if (trimmed.toLowerCase().startsWith("javascript:")) return null;

  const params = sharedParams(pagePath, linkText);
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("mailto:")) {
    return { eventName: "contact_email", params };
  }
  if (lower.startsWith("tel:")) {
    return { eventName: "contact_phone", params };
  }
  if (isRelativeHref(trimmed)) return null;

  let url;
  try {
    url = new URL(trimmed, SITE_URL);
  } catch {
    return null;
  }

  const host = normaliseHost(url.hostname);
  if (isWhatsAppHost(host)) {
    return { eventName: "contact_whatsapp", params };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const current = normaliseHost(currentHost);
  if (isInternalHost(host, current)) return null;

  url.username = "";
  url.password = "";
  url.hash = "";
  const outbound = { ...params, link_domain: clip(host) };
  if (!urlHasPersonalData(url)) outbound.link_url = clip(url.toString());
  return { eventName: "outbound_click", params: outbound };
};
