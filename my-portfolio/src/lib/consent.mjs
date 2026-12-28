// Cookie choice for the visitor statistics. Pure helpers, tested with
// `node --test`. Nothing from Google loads until the choice is "granted".

export const CONSENT_KEY = "dri-cookie-choice";
export const CONSENT_EVENT = "dri-cookie-choice";
export const OPEN_EVENT = "dri-cookie-settings";

// Ask again after six months, whichever way the visitor chose.
export const CONSENT_DAYS = 180;
const DAY = 24 * 60 * 60 * 1000;

export const GRANTED = "granted";
export const DENIED = "denied";

export const serialiseChoice = (choice, now = Date.now()) =>
  JSON.stringify({ choice, at: now });

// The stored choice, or null if there is none, it is unreadable or it is old.
export const parseChoice = (raw, now = Date.now()) => {
  if (typeof raw !== "string") return null;
  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!stored || (stored.choice !== GRANTED && stored.choice !== DENIED)) {
    return null;
  }
  if (!Number.isFinite(stored.at)) return null;
  const age = now - stored.at;
  if (age < 0 || age > CONSENT_DAYS * DAY) return null;
  return stored.choice;
};

// Names of the Google Analytics cookies in a document.cookie string.
export const analyticsCookieNames = (cookieString) =>
  String(cookieString ?? "")
    .split(";")
    .map((part) => part.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));

// Every domain a cookie could have been set on: the host and its parents.
export const cookieDomains = (hostname) => {
  const parts = String(hostname ?? "").split(".").filter(Boolean);
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) {
    domains.push(`.${parts.slice(i).join(".")}`);
  }
  return domains;
};
