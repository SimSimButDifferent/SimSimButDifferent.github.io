# DFM Page: Smoke Alarm Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the moulded cup on `/services/dfm-consultancy` with the smoke alarm scene Sim approved on 8 Dec 2026, split across the page's three existing panes, with no change to the page's copy.

**Architecture:** The approved test scene (`dfm-smoke-alarm-spike.js`, built outside the repo on the copied stage) is ported into `src/scenes/dfm-consultancy.js` in place of the cup, so the slug, the `stage.js` loader and the About reel import stay the same. `ScrollScene` keeps working as it is. `planBeat` gains one optional per-beat `pace`, because two of the beats are about 10 scene-seconds long and the default 5 s playback would run them at double speed.

**Tech Stack:** Next.js 16 App Router (static export), Tailwind 3.3, framer-motion 12, three.js 0.187, `node --test`, `sharp` for stills.

**Spec:** this document, plus the approved test video `dfm-smoke-alarm-spike-web.mp4` and its source `dfm-smoke-alarm-spike.js`. Both were sent to Sim in the chat of 5 Dec 2026. Also read `CLAUDE.md`, `.ux-profile.md`, `DESIGN_SYSTEM.md` section 0 and `docs/superpowers/plans/2026-11-19-dark-about.md` Task 2 (the still-frame method).

**Written against:** `siteupdate2026` at `231cfed` (2 Dec 2026).

## Design spec

### Scene timeline (scene seconds, as in the approved video)

| t | What happens |
|---|---|
| 0.0 | Assembled alarm, slate |
| 2.0–3.4 | Explodes into eight parts; part labels arrive 3.0–3.4, leave 5.4–5.8 |
| 5.6–7.5 | Other parts fade; top shell turns over and lands open side up |
| 7.5–8.7 | Quarter section opens |
| 8.7–10.5 | Five callouts arrive: wall, draft, corner, rib, boss |
| 10.5–16.3 | Fixes, one per 1.2 s: wall 4.0 → 2.5 mm, draft 0° → 3°, corner sharp → R3.0, ribs 3.0 → 1.5 mm, bosses solid → cored and gusseted |
| 16.6–17.4 | Finish turns ice-blue |
| 17.2–19.0 | Report page slides in; five rows tick |
| 19.5 | `END`: everything settled |

### Panes (copy unchanged)

| Pane | Copy | Beat | Plays |
|---|---|---|---|
| 01 · DFM consultancy | h1, intro, CTA | `{ start: 19.5, end: 19.5, showcase: true }` | Finished, sectioned ice-blue shell turning beside the report, callouts hidden |
| 02 · The review | How it works | `{ start: 0, end: 10.45, pace: 8 }` | Assembly → explode → shell → section → five callouts |
| 03 · The files | What is delivered, chips | `{ start: 10.45, end: 19.5, pace: 8 }` | Five fixes → ice-blue → report |

**Landing loop decision (Claude's call, Sim to confirm):** pane 01 shows the finished section, not the exploded assembly. The reverse engineering landing loop is already an exploded part turning, so an exploded DFM loop would fail the poster test. The explode stays inside pane 02 as a lead-in, and the section cut stays DFM's signature.

**Pacing decision (Claude's call, Sim to confirm):** 8 s per story pane plays the scene at about 1.3× speed. The 5 s default would play it at about 2×, which leaves each fix on screen for about 0.6 s. `pace` lives in `sceneConfig.js`, so it can be retuned without touching code.

### Page framing (differs from the video)

- The canvas is 4:3, about 665 × 500 CSS px at a 1280 px viewport and about 520 × 390 at 1024. The subject is centred, so the video's `layout.offset` goes.
- **Readability rule:** canvas text is never below 12 CSS px at a 1024 px viewport. This means part labels, callouts and the report's row values. The video sizes are too small at page scale: the part labels come out about 9 px and the callouts about 10 px. Starting values to tune from:

| Value | Video | Page |
|---|---|---|
| Exploded camera distance | 690 | 500 |
| Part-label size | 13 | 16 |
| Part-label x | ±80 | ±66 |
| Review callout size | 6.8 | 8 |
| Shell camera distance | 300 | 270 |

- Nothing clips at the canvas edge at any time from 0 to 19.5.

## Global Constraints

- Every file goes inside `my-portfolio/`. Branch `claude/dfm-smoke-alarm` from `siteupdate2026`. npm, not yarn. One commit per task, and `npm test` and `npm run build` pass before each. Push to the branch; no pull request unless asked.
- Do not change the DFM page's `description`, `faqs`, `metadata`, either `JsonLd` call, or any copy or link in `page.js`.
- Do not change `ScrollScene.js`, `ScrollPane.js`, `SnapScroll.js`, `stage.js` or any other page's scene.
- British English. Banned words: passionate, cutting-edge, solutions, unlock, elevate, seamless, world-class, leverage (verb).
- Scene colours come only from `tokens` in `stage.js`: slate `found` = starting point, `render` ice-blue = delivered, `cut` = section faces, `cyan` = construction geometry only. Labels are `ink`.
- Never mention Siam Precision Partners.

## Review Focus

1. **The About reel shows the DFM subject at `END = 12.5`.** For the new scene that is mid-fix. Expected: the reel shows the finished ice-blue section, matching pane 01. Pinned in Task 2, step 6.
2. **Canvas text too small at 1024–1280 px.** Expected: every label is at least 12 CSS px tall. Pinned in Task 2, step 5.
3. **Scrolling up from pane 03 to 02 mid-play.** Expected: a 0.8 s rewind to the end of beat 02 (section open, callouts at "before" values, slate), with no leftover ice-blue or report. Pinned in Task 3, step 5.
4. **Rebuilding the shell every frame stalls the playback.** Expected: `update(t)` averages under 6 ms on a desktop Chrome during the fixes beat, and does not rebuild at all while the shell's parameters are unchanged (0–7.5 s). Pinned in Task 2, step 4.
5. **Stills out of step with the canvas.** Below 1024 px, under reduced motion and without WebGL, readers only see stills. Expected: the three stills show the new scene, not the cup. Pinned in Task 3, step 3.

---

### Task 1: Per-beat pace in `planBeat`

**Files:**
- Modify: `src/lib/scrollTimeline.mjs`
- Test: `src/lib/scrollTimeline.test.mjs`

**Interfaces:**
- Produces: a beat may carry `pace` (seconds to play the whole beat forward). Forward moves inside a paced beat take `pace × (distance / (end − start))` seconds. Without `pace`, behaviour is unchanged. Rewinds stay at `REWIND` (0.8 s) either way.

- [ ] **Step 1: Write the failing tests**

```js
const paced = { start: 0, end: 10.45, pace: 8 };

test("planBeat plays a paced beat over its pace", () => {
  assert.deepEqual(planBeat(0, paced, "none"), [
    { to: 0, duration: 0 },
    { to: 10.45, duration: 8 },
  ]);
});

test("planBeat scales a paced beat's remainder", () => {
  const [move] = planBeat(5.225, paced, "earlier");
  assert.equal(move.to, 10.45);
  assert.ok(Math.abs(move.duration - 4) < 1e-9);
});

test("planBeat rewinds a paced beat at the normal rewind speed", () => {
  assert.deepEqual(planBeat(19.5, paced, "later"), [{ to: 10.45, duration: 0.8 }]);
  assert.deepEqual(planBeat(19.5, paced, "earlier")[0], { to: 0, duration: 0.8 });
});
```

- [ ] **Step 2:** Run `npm test`. Expected: the three new tests fail and every existing test passes.
- [ ] **Step 3:** In `planBeat`, use the paced duration when `beat.pace` is a positive finite number, and `pace(distance)` otherwise. Update the file's header comment.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit: `feat: let a scroll beat set its own playback pace`.

---

### Task 2: Port the smoke alarm into `dfm-consultancy.js`

**Files:**
- Modify (replace contents): `src/scenes/dfm-consultancy.js`, starting from `dfm-smoke-alarm-spike.js`
- Modify: `src/scenes/about-reel.js` (the line `sub.update(END)` and its comment)
- Scratch, deleted before commit: `src/app/scene-test/page.js`

**Interfaces:**
- Consumes: `stroke`, `setSegments` from `./lines` (the spike already imports these). The scene contract from `stage.js`: `create({ THREE, tokens, fontFamily })` returns `{ object, update(t), view({ spin, showcase }), camera, dispose() }`.
- Produces: `export const END = 19.5`, `export function paramsAt(t)` (as in the spike), and `end: END` on the object `create` returns. `about-reel.js` reads `sub.end ?? END`.

Changes to the spike while porting:
- Delete `export const layout` and `export const duration`. In `at(t)`, the target x becomes 0.
- Apply the page framing values from the design spec, then tune them by eye in step 5.
- Memoise `buildShell(p)` on `open`, `wall`, `draft`, `corner`, `rib` and `boss`, rounded to 4 decimals. When the key is unchanged, reuse the last result and do not rebuild the geometry.
- Header comment: replace "(spike)" with the scene's place on the page, and list `END`.
- `camera.showcaseSpin`: choose the angle at which the section's cut faces point at the camera. The pane 01 still is rendered at that angle, so the hand-over from still to canvas does not jump.

- [ ] **Step 1:** Replace the file's contents and make the changes above. `npm run build` passes.
- [ ] **Step 2:** In `about-reel.js`, call `sub.update(sub.end ?? END)` and update the comment that says every scene ends at 12.5.
- [ ] **Step 3:** Create the scratch route. It renders a 4:3 box at 665 × 500 CSS px, mounts `mountScene(canvas, "dfm-consultancy")`, and exposes `window.handle`. Run `npm run dev`.
- [ ] **Step 4: Cost check.** In the console, time `handle.seek(t)` for t from 0 to 19.5 in steps of 1/60. Expected: the mean over 10.5–16.3 is under 6 ms. Over 0–7.5 the shell is never rebuilt (count the rebuilds with a temporary counter, then remove it).
- [ ] **Step 5: Framing and text check.** Screenshot `handle.pose(t, 0, 0)` at t = 3.6, 5.0, 9.0, 10.45, 13.0 and 19.5, and `handle.pose(19.5, showcaseSpin, 1)`, at 665 × 500 and again at 520 × 390. Expected:
  - nothing clips at an edge;
  - the smallest label is at least 12 CSS px at 520 × 390 (measure the cap height plus descender in the screenshot);
  - the report does not overlap the shell;
  - the showcase pose shows no callouts or part labels.

  Tune the framing values until all four hold.
- [ ] **Step 6: Reel check.** Mount `about-reel` on the scratch route and pose slot 1: `handle.pose(0, 1.5 * TURN / 5, 1)`. Expected: the ice-blue sectioned shell beside its report, at a similar size to the other four subjects. Then delete the scratch route.
- [ ] **Step 7:** Commit: `feat: replace the DFM cup with the smoke alarm scene`.

---

### Task 3: Panes, stills and page check

**Files:**
- Modify: `src/app/services/dfm-consultancy/sceneConfig.js`
- Replace: `public/images/scenes/dfm-consultancy-01.webp`, `-02.webp`, `-03.webp`
- Scratch, deleted before commit: `src/app/scene-test/page.js`

**Interfaces:**
- Consumes: the `pace` field (Task 1) and `END = 19.5` (Task 2).

`sceneConfig.js`:
- `beats`: as in the design spec's pane table.
- Update the header comment.
- `stills` alts:
  1. "Smoke alarm top shell in section, ice-blue, turning beside a DFM report listing five fixes"
  2. "Smoke alarm top shell opened in section with wall, draft, corner, rib and boss issues called out"
  3. "Revised smoke alarm top shell in section beside the written DFM report"
- `label`: "Animated DFM review of a smoke alarm: the assembly comes apart, the moulded top shell is opened in section, five moulding issues are called out and fixed, and the report is delivered".

- [ ] **Step 1:** Write `sceneConfig.js`.
- [ ] **Step 2: Stills.** On the scratch route at 1280 × 960, render:
  - 01: `pose(19.5, showcaseSpin, 1)`
  - 02: `pose(10.45, 0, 0)`
  - 03: `pose(19.5, 0, 0)`

  Export each as WebP at quality 82 with `sharp`, over the three existing files. Expected: each file is under 120 KB.
- [ ] **Step 3: Still check.** Open all three. Expected: none shows the cup, 02 shows all five callouts at their "before" values, and 03 shows all five report rows ticked. Delete the scratch route.
- [ ] **Step 4: Playback check** at 1280 × 800 in Chrome:
  - pane 01 loops the turning shell;
  - one wheel step cuts to pane 02, which plays from the assembly to five callouts in about 8 s;
  - the next step plays the fixes and report in about 8 s;
  - no console errors.
- [ ] **Step 5: Reverse check.** Scroll from pane 03 back to 02 while the fixes are mid-play. Expected: a quick rewind to the beat 02 end frame, slate, with no report showing. Back up to 01: a fade cut to the turning shell.
- [ ] **Step 6: Fallback check.**
  - At 375 px: no canvas, the three new stills inline, and `scrollWidth === 375`.
  - Under emulated reduced motion: no three.js chunk requested, and the stills swap per pane.
- [ ] **Step 7: Regression check.**
  - `/about` reel slot 1 shows the new subject.
  - `/services/reverse-engineering` and `/services/solidworks-design` still play: the `planBeat` default is unchanged.
  - `git diff siteupdate2026 -- src/app/services/dfm-consultancy/page.js` is empty.
- [ ] **Step 8:** Run the copy-reviewer, seo-auditor and design-reviewer agents on the DFM page. Fix their findings.
- [ ] **Step 9:** Commit: `feat: split the smoke alarm scene across the DFM panes`.

## Not in this plan

- No mp4. The site no longer embeds the service videos. If one is wanted for social posts, the spike's render harness makes it from this same scene file.
- No SolidWorks parts. If the internals need to look real later, a GLB of the PCB, battery and chamber can replace the code-built parts in the `others` group without changing the timeline.
