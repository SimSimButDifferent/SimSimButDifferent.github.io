# Metal finish, sitewide

**Status (9 Dec 2026): built** on `claude/metal-finish` (off `siteupdate2026` after the pump merge), one commit per phase, awaiting Sim's review before merge. Decisions taken with Sim: the SolidWorks dumbbell was built first, straight in the finish; the smoke alarm is light grey plastic with the PCB kept green; everything else as written below. Departures from the text: the CAD conversion bracket went `silver`, not `steel` (steel read dull on a single part); the homepage plate's mobile still moved to its own file, `intro-plate.webp`; the liaison globe dots keep their colours as local constants; `stage.js` `tokens.render` became `tokens.glass` for the contact letters only. The CAD conversion five-bend chassis (model upgrade) is still to do, separately.

**Goal:** every 3D model on the site in the house finish: shaded with edges (near-black lines on sharp edges), cool metal greys from light to dark by what each part is made of. Cyan stays for construction geometry only (dimensions, centrelines, scan planes, point clouds, section faces).

**Source of truth:** `DESIGN_SYSTEM.md` §0 "3D model finish", and `src/scenes/finish.js` (grades, `metal()`, `edgeInk()`).

**Branching:** one branch and one commit per page, as before (`claude/metal-<slug>`), merged into `siteupdate2026` after Sim has looked at it. All paths below are inside `my-portfolio/`.

## Done (branch `claude/pump-metal-greys`)

- `src/scenes/finish.js`: `METAL` grades, `EDGE_INK`, `EDGE_ANGLE`, `metal(THREE, colour, options)`, `edgeInk(THREE, options)`.
- Pump: `PUMP_FINISH.parts` (one grade per part) and `pumpMaterials()` in `parts/pump.js`; used by both the reverse engineering and construction drawings scenes.
- Stills re-rendered: `construction-drawings-01..03`, `reverse-engineering-01, 03`, `about-reel-03, 05` (05 was still ice-blue).

## Grades

| Grade | Hex | Use |
|---|---|---|
| `bright` | `0xd5d9de` | machined stainless: impellers, turned and ground faces |
| `silver` | `0xc9ced4` | machined bodies and plates, sheet aluminium |
| `cast` | `0xa9afb7` | cast housings and casings |
| `satin` | `0x9ca2aa` | covers, secondary castings, bead-blasted parts |
| `steel` | `0x878d95` | seals, bushes, sheet steel |
| `dark` | `0x6b7179` | shafts, pins, studs, bolts |
| `black` | `0x4f545b` | nuts, small fasteners, black-oxide parts |
| `iron` | `0x7b8088` | a physical part before it is modelled (matt) |

Rule of thumb: a single-part model takes one of the light grades (`bright`, `silver`); an assembly spreads across at least three grades **in the view the still shows**, not just in the part list (the construction drawings iso view only shows the casing, which is why it looked plain).

## Phase 1 — shared helpers (one commit, no visible change)

1. **Edges for any mesh.** Move the edge builder out of `pumpAssembly()` into `finish.js`:
   `withEdges(THREE, mesh, material, { angle = EDGE_ANGLE, cache })` — builds `EdgesGeometry`, appends `geometry.userData.seams` if present, adds the `LineSegments` as a child. `pumpAssembly()` calls it. Move `seamSegments()` / `mergeWithSeams()` from `pump.js` to `finish.js` (re-export from `pump.js` so nothing breaks).
2. **Story transition.** Several scenes lerp `tokens.found → tokens.render` as the part is "finished". Add `finishAt(material, grade, t)` to `finish.js`: lerps colour **and** emissive from `iron` to the grade, roughness 0.75 → 0.38, metalness 0.1 → 0.3. Edge lines fade in with `t` (edge opacity = `t`), so "finished" reads as: matt raw grey → metal with edges.
3. **Plastic variant.** `plastic(THREE, colour, options)`: same greys, roughness 0.6, metalness 0, emissive 0.08. For moulded parts (see Phase 4 decision).
4. `npm test`, `npm run build`. Re-render one pump still and diff it against the committed one: expected identical.

## Phase 2 — homepage intro plate + SolidWorks bracket

`parametric-plate.js` (homepage `IntroFigure`) and `solidworks-design.js` share `parts/bracket.js`.

- `parametric-plate.js`: skin `tokens.render` → `metal(THREE, METAL.silver)`; add `withEdges` to the plate. The plate is rebuilt every W change, so rebuild its edge geometry with it (dispose the old one).
- `solidworks-design.js`: the three brackets go `iron` → `silver` via `finishAt` (replaces `skin.color.copy(found).lerp(render, finish)`, line 272). Feature edges are currently white (`tokens.ink`): change to `edgeInk`. Keep the cyan W dimension.
- Stills: `solidworks-design-01..03`, `about-reel-01`; the `IntroFigure` mobile still is `solidworks-design-01` (check its navy label tiles still cover the baked-in labels).
- Alt text: "ice-blue" → "silver". Update the `IntroFigure` bullet in DESIGN_SYSTEM.md ("one ice-blue plate").
- **Note:** the SolidWorks page is due its own model upgrade (generic dumbbell). If that thread happens first, skip `solidworks-design.js` here and build the dumbbell straight in the finish (bar `dark`, plates `steel`/`satin`, collars `bright`). The homepage plate is done either way.

## Phase 3 — CAD file conversion

`cad-file-conversion.js`: a folded sheet-metal bracket.

- Skin `tokens.render` → `metal(THREE, METAL.steel, { emissiveIntensity: 0.14 })` (keep the higher self-light: flanges swing towards the floor in the unfold).
- Solid edges white → `edgeInk`. The **flat pattern line-work** (cut edges white, bend lines) is a drawing, not a model: leave it white/cyan.
- The missing-face flag and patch stay cyan (construction).
- Check: the bends overlap one thickness with coplanar faces (comment at line ~228). Edges in near-black will show any flicker more than white did; if they do, end one face where the other begins (DESIGN_SYSTEM §0 rule).
- Stills `cad-file-conversion-01..03`, `about-reel-04`.

## Phase 4 — DFM smoke alarm

`dfm-consultancy.js`. **Decision for Sim:** a smoke alarm is a plastic moulding. Recommended: same grey scale, plastic finish (`plastic()`), so it matches the site without pretending to be metal. Mapping:

- top shell / body (`skin`, `mBody`): `silver`, plastic; story goes `iron` (matt) → `silver` with edges as the fixes land (`p.finish`, line ~740, via `finishAt`).
- `mDark` (base, chamber): `satin`, plastic. `mLight`: `steel`. `mMetal` (battery contacts, screws): `dark`, metal. `mBoard` (PCB, `0x1f3d52`): `black`, plastic — or keep a muted green if Sim wants one non-grey accent; it is the only part that would carry one.
- Section cap faces (`tokens.cut`) stay cyan.
- Edges on every part via `withEdges`; the quarter section's cut edges should get lines too.
- Stills `dfm-consultancy-01..03`, `about-reel-02`.

## Phase 5 — Manufacturing liaison sample

`manufacturing-liaison.js`: the turned bush (line ~445) arrives slate and "turns ice-blue" after inspection.

- `iron` → `bright` (machined) via `finishAt`, with edges (the lathe profile gives clean edge rings).
- The globe, arcs and dots are not models: leave them. The Thailand dot's `found → render` lerp (line ~549) is a status light, not a finish: switch it to cyan or leave as is; do not make it grey.
- Stills `manufacturing-liaison-01..03`. Copy: the header comment and any alt/pane text saying "ice-blue".

## Phase 6 — clean-up

- `stage.js` `tokens`: remove `found` and `render` once nothing imports them (`grep -rn "tokens\.\(found\|render\)" src`). Keep `cut`, `cyan`, `line`, `navy`.
- Sweep comments, alt text, captions and plan docs for "ice-blue" / "slate" describing models: `grep -rni "ice-blue\|slate finish" src`. The homepage logo render and the contact glass letters are not models in this sense: leave them (logo render is a photo-real asset; the contact scene is glass by design).
- DESIGN_SYSTEM.md §0: remove "the other scenes still use the older slate / ice-blue tokens".
- Run style-auditor, design-reviewer on one page as a spot check.

## Stills (every phase)

Render on a scratch route (`src/app/scratch-render/page.js`, delete before commit) at 1280×960 on navy, `stage.pose(t, spin, showcase)`; 01 at the showcase pose with the scene's `showcaseSpin`, 02 and 03 at each beat's end (from `sceneConfig.js` `beats`). About reel: `stage.select(i)`, then `pose(0, -1, 1)`. Export WebP quality 82 with `sharp`, each under 120 KB. Compare against the committed still before overwriting.

## Order and size

Phase 1 first (helpers). Then one page per thread: 2 → 3 → 5 → 4 (DFM last, as it waits on the plastic decision). Each page phase is roughly: materials 30 min, edge fixes 30–60 min, stills 20 min.

## Not in this plan

- New models (the SolidWorks dumbbell, any GLB exports from SolidWorks).
- The photorealistic rendering page: no scene yet, and its dark branch is unmerged.
- Lighting changes in `stage.js`. If a page still reads flat after the grades, adjust that scene's showcase pose first, not the shared lights.
