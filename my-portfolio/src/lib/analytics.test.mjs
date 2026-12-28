import test from "node:test";
import assert from "node:assert/strict";
import {
  GA_MEASUREMENT_ID,
  classifyLinkClick,
  googleAnalyticsInlineScript,
  gtagJsSrc,
  isProductionAnalyticsHost,
  readLinkText,
} from "./analytics.mjs";

const EMAIL = "dreaminrealitycad@gmail.com";
const WHATSAPP = "447428422450";
const PHONE = "441233234583";

const paramBlob = (result) => JSON.stringify(result?.params ?? {});

test("GA loads only on the production hosts", () => {
  assert.equal(isProductionAnalyticsHost("www.dreaminreality.co.uk"), true);
  assert.equal(isProductionAnalyticsHost("dreaminreality.co.uk"), true);
  assert.equal(isProductionAnalyticsHost("WWW.DreamInReality.co.uk."), true);
  assert.equal(isProductionAnalyticsHost("localhost"), false);
  assert.equal(isProductionAnalyticsHost("127.0.0.1"), false);
  assert.equal(isProductionAnalyticsHost("0.0.0.0"), false);
  assert.equal(isProductionAnalyticsHost("preview.dreaminreality.co.uk"), false);
  assert.equal(isProductionAnalyticsHost("dreaminreality.co.uk.evil.test"), false);
  assert.equal(isProductionAnalyticsHost(""), false);
  assert.equal(isProductionAnalyticsHost(undefined), false);
});

test("mailto clicks are contact_email and omit the address", () => {
  const labelled = classifyLinkClick({
    href: `mailto:${EMAIL}`,
    linkText: "Email your brief",
    pagePath: "/contact",
    currentHost: "www.dreaminreality.co.uk",
  });
  assert.equal(labelled.eventName, "contact_email");
  assert.deepEqual(labelled.params, {
    page_path: "/contact",
    link_text: "Email your brief",
  });

  const raw = classifyLinkClick({
    href: `MAILTO:${EMAIL}?subject=Hello`,
    linkText: EMAIL,
    pagePath: "/",
    currentHost: "dreaminreality.co.uk",
  });
  assert.equal(raw.eventName, "contact_email");
  assert.equal(paramBlob(raw).includes(EMAIL), false);
  assert.equal(paramBlob(raw).includes("@"), false);
  assert.equal("link_url" in raw.params, false);
});

test("tel clicks are contact_phone and omit the number", () => {
  const result = classifyLinkClick({
    href: "tel:+441233234583",
    linkText: "+44 (0)1233 234583",
    pagePath: "/contact",
    currentHost: "www.dreaminreality.co.uk",
  });
  assert.equal(result.eventName, "contact_phone");
  assert.deepEqual(result.params, { page_path: "/contact" });
  assert.equal(paramBlob(result).includes(PHONE), false);
  assert.equal(paramBlob(result).includes("234583"), false);
});

test("WhatsApp clicks are contact_whatsapp and omit the number", () => {
  for (const href of [
    `https://wa.me/${WHATSAPP}`,
    `https://api.whatsapp.com/send?phone=${WHATSAPP}`,
    "https://www.wa.me/447428422450",
  ]) {
    const result = classifyLinkClick({
      href,
      linkText: "WhatsApp +44 7428 422 450",
      pagePath: "/",
      currentHost: "www.dreaminreality.co.uk",
    });
    assert.equal(result.eventName, "contact_whatsapp", href);
    assert.deepEqual(result.params, { page_path: "/" });
    assert.equal(paramBlob(result).includes(WHATSAPP), false, href);
    assert.equal("link_url" in result.params, false, href);
    assert.equal("link_domain" in result.params, false, href);
  }

  const labelled = classifyLinkClick({
    href: "https://wa.me/447428422450",
    linkText: "WhatsApp",
    pagePath: "/contact",
    currentHost: "dreaminreality.co.uk",
  });
  assert.equal(labelled.params.link_text, "WhatsApp");
});

test("other external links are outbound_click with url and domain", () => {
  const linkedin = classifyLinkClick({
    href: "https://www.linkedin.com/in/simeon-campbell-cad/",
    linkText: "LinkedIn",
    pagePath: "/",
    currentHost: "www.dreaminreality.co.uk",
  });
  assert.deepEqual(linkedin, {
    eventName: "outbound_click",
    params: {
      page_path: "/",
      link_text: "LinkedIn",
      link_url: "https://www.linkedin.com/in/simeon-campbell-cad/",
      link_domain: "www.linkedin.com",
    },
  });

  const maps = classifyLinkClick({
    href: "https://www.google.com/maps/search/?api=1&query=51.107477,1.015212",
    linkText: "Open Swan Lane, Sellindge in Google Maps",
    pagePath: "/contact",
    currentHost: "dreaminreality.co.uk",
  });
  assert.equal(maps.eventName, "outbound_click");
  assert.equal(maps.params.link_domain, "www.google.com");
  assert.equal(
    maps.params.link_url,
    "https://www.google.com/maps/search/?api=1&query=51.107477,1.015212",
  );
  assert.equal(maps.params.page_path, "/contact");
});

test("on-site and non-navigating links are not tracked", () => {
  const cases = [
    { href: "/contact", currentHost: "localhost" },
    { href: "/services/dfm-consultancy", currentHost: "www.dreaminreality.co.uk" },
    { href: "https://dreaminreality.co.uk/about", currentHost: "www.dreaminreality.co.uk" },
    { href: "https://www.dreaminreality.co.uk/", currentHost: "dreaminreality.co.uk" },
    { href: "#timeline", currentHost: "www.dreaminreality.co.uk" },
    { href: "javascript:void(0)", currentHost: "www.dreaminreality.co.uk" },
    { href: "", currentHost: "www.dreaminreality.co.uk" },
  ];
  for (const item of cases) {
    assert.equal(
      classifyLinkClick({ ...item, linkText: "Home", pagePath: "/" }),
      null,
      item.href,
    );
  }
});

test("outbound urls that contain an email or phone omit link_url", () => {
  const result = classifyLinkClick({
    href: "https://example.com/start?email=person@example.com&phone=447428422450",
    linkText: "Client site",
    pagePath: "/about",
    currentHost: "www.dreaminreality.co.uk",
  });
  assert.equal(result.eventName, "outbound_click");
  assert.equal(result.params.link_domain, "example.com");
  assert.equal(result.params.link_text, "Client site");
  assert.equal("link_url" in result.params, false);
  assert.equal(paramBlob(result).includes("person@example.com"), false);
  assert.equal(paramBlob(result).includes("447428422450"), false);
});

test("link text falls back to aria-label or image alt", () => {
  assert.equal(
    readLinkText({ textContent: "  LinkedIn  " }),
    "LinkedIn",
  );
  assert.equal(
    readLinkText({
      textContent: "  ",
      getAttribute: (name) => (name === "aria-label" ? "Microworkshops" : null),
    }),
    "Microworkshops",
  );
  assert.equal(
    readLinkText({
      textContent: "",
      getAttribute: () => null,
      querySelector: () => ({ getAttribute: () => "Bambrella" }),
    }),
    "Bambrella",
  );
});

test("the gtag snippet still sends the default page_view", () => {
  const snippet = googleAnalyticsInlineScript();
  assert.equal(snippet.includes(`gtag('config', '${GA_MEASUREMENT_ID}', {`), true);
  assert.equal(snippet.includes("send_page_view"), false);
  assert.equal(gtagJsSrc(), `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`);
  assert.equal(GA_MEASUREMENT_ID, "G-FTY7N2QF09");
});

test("the gtag snippet keeps every advertising use off", () => {
  const snippet = googleAnalyticsInlineScript();
  for (const part of [
    "ad_storage: 'denied'",
    "ad_user_data: 'denied'",
    "ad_personalization: 'denied'",
    "allow_google_signals: false",
  ]) {
    assert.equal(snippet.includes(part), true);
  }
  // The consent defaults must come before the tag is configured.
  assert.ok(snippet.indexOf("'consent'") < snippet.indexOf("'config'"));
});
