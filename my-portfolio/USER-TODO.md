# Simeon's to-do list

Tasks only you can do — assets, content and business confirmations. Claude adds items here as work surfaces them; tick or delete items as you complete them.

## 1. Email address on your own domain

Set up hello@dreaminreality.co.uk (forwarding to Gmail is fine), then ask Claude to swap it into the site.

## 2. Confirm service page FAQ claims

Confirm these match how you actually work, or tell Claude how to reword them:

- An NDA is offered in the first reply to every first enquiry.
- Ownership is agreed in writing before each job starts. Once the contract is in use, ask Claude to update the ownership answers.
- Parts are measured by hand; a UK scan is arranged only when needed. Prints come from a partner, at cost. (Confirmed 28 Dec 2026.)
- Every converted file is opened and checked, and every SolidWorks job includes STEP. (Confirmed 28 Dec 2026.)
- The privacy page matches what you do, above all "How long it is kept" and "Who else handles it".
- `/services/solidworks-design`: the FAQ uses an illustrative "a 400 mm version of a 300 mm part is an edit, not a redraw" example — fine if you're happy with hypothetical dimensions.

## 3. Provide Thailand liaison service details

The Thailand factory liaison / prototype coordination page can't be written without your input. Needed: what the service concretely includes (e.g. supplier communication, prototype coordination, inspection photos?), what the client sends, what they receive back, and typical engagement shape. Reminder: described as a dreaminreality sole-trader offering only — no SPP, and the UK–Thailand ETP is an MOU, never an FTA/tariff claim.

## 4. Portfolio content (deferred page)

When ready to build the portfolio page: write-ups and images for the **modular dumbbell system for a UK gym owner** (do not name the client) and the **trading-desk hardware visualisation**.

## 5. Set your git identity (one-off)

Commits are currently attributed to an auto-generated email. Run:

```bash
git config --global user.name "SimSimButDifferent"
git config --global user.email "<your GitHub email>"
```

## 6. Google Maps key

The contact page no longer uses a map. Delete the API key in Google Cloud Console and the `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` secret in GitHub.

## 7. Maybe later: simpler statistics

Switch from Google Analytics to a cookie-free tool (Cloudflare Web Analytics is free; Plausible is paid and can count contact clicks).

## 8. Delete old branches (parked 30 Dec 2026)

Ask Claude to delete the 17 old `claude/dark-*`, scene-model and `cursor/*` branches. All are fully merged into `siteupdate2026`, so no work is lost.
