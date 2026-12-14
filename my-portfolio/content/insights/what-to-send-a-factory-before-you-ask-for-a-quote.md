---
title: What to send a factory before you ask for a quote
description: What to send a factory before you ask for a quote: an RFQ checklist for founders, covering STEP files, drawings, materials, quantities and inspection.
summary: STEP files, drawings, material grades, quantities, process and inspection: what to put in an RFQ pack, and what goes wrong when each one is missing.
date: 2026-12-14
category: Sourcing
---

When you send a design to a factory in Asia for pricing, the quote you get back is only as good as the information you sent. Leave any ambiguity, and the factory will do what it wants, which isn't always what you need.

A good example comes from [Simon Berens, writing about shipping the first 500 units of his lamp, Brighter](https://www.informal.com/insights/lessons-learned-shipping-500-units-of-my-first-hardware-product). Days before the container was due to load, customers reported that the knobs scraped. The drawings the CNC sub-supplier received were missing the label for the spacing between the knobs, so the gap was 0.5 mm larger than intended, and with a thicker white powder coat, some knobs rubbed. The factory remade and recoated 1,000 knobs in the few days left before shipment.

One missing label. A thousand replacement parts.

His own lesson from it: anything you don't specify will fail to meet the implicit specification.

## Why a complete pack matters

An RFQ (request for quotation) is the first time the factory sees your design, and how they read it shapes everything that follows.

- **Quotes you can compare.** If three factories each guess a different material, finish or quantity, their prices tell you nothing. The same pack gives like-for-like numbers.
- **Fewer rounds of questions.** Every gap turns into an email, and every email costs days. One supplier replied to a prototype pack of mine overnight with nine questions, covering material, tolerances, finish, quantities, delivery and assembly.
- **Faster turnaround.** A supplier who has what they need can price the job straight away instead of waiting on you. Expect some silence whatever you send, though: about half of my supplier enquiries never got a reply.
- **Fewer surprises at sampling.** Most sampling surprises start with something never written down.

There's often a language barrier too, but any decent manufacturer is well versed in ISO specifications and drawing standards. A tolerance like H7, an Ra surface finish, a geometric tolerance, a material grade to an EN or ISO standard: these mean the same thing in Bangkok, Ho Chi Minh City or Shenzhen as they do in the UK. A clear, standards-based drawing does most of the talking for you.

That said, it helps to have someone in your corner who understands how the factory works, and ideally speaks the language.

## The checklist

### 1. A STEP file for every part

Send a neutral 3D model (STEP) for each part, named with the part number and revision, for example `BRACKET-001_RevB.step`. Don't send an STL or a render as the main file: an STL is a mesh of triangles that hole sizes can't reliably be taken from, and a render shows what a part looks like, not what it measures.

> **If you skip it:** the factory remodels the part from a picture or PDF, and small errors creep in before anyone has quoted.

### 2. A PDF drawing for every part

The model gives the geometry; the drawing says what matters. Include critical dimensions, tolerances only where they matter, and a title block with part number, revision, material and units.

> **If you skip it:** the factory applies its own default tolerances, which may be nowhere near good enough for some features.

Even a detailed drawing can leave room for interpretation. A steel supplier pointed out that my drawing gave the depth of a drilled hole but not the thread depth separately. The hole was right, but the usable thread was shorter, and the bolt stood proud. I agreed it wasn't clear and revised the drawing to show both.

### 3. Material and finish

Name the grade, not just the family. "Stainless steel" leaves the choice to the supplier. When I sourced stainless laser-cut parts, I specified the grade with its equivalents in the different naming systems (1.4301 / AISI 304 / SUS304), because different countries use different designations for the same material. Do the same with colour, texture, coating and cosmetic surfaces. If the order of operations matters, say so. On one prototype, parts were blackened before machining, and I had to ask for them to be machined first.

> **If you skip it:** you may get a cheaper or more available substitute, and won't find out until the parts arrive. Or a supplier assumes one for you: one trading company took several of my stainless parts to be cast iron.

### 4. Quantities

Give the prototype quantity, the pilot run and the expected volume, and say which price breaks you want quoted. For the laser-cut parts, I asked for unit prices at 50, 150 and 400 pieces per part, plus a cost breakdown into material, cutting, secondary machining and finishing.

> **If you skip it:** a price for 10 pieces looks alarming next to a price for 1,000, and you can't tell which factory is actually cheaper.

### 5. The process you expect

Say whether you expect CNC machining, injection moulding, sheet metal or laser cutting, or ask the factory to recommend one. In my laser-cut RFQ I also asked for design-for-manufacture comments: if a change would cut cost without affecting function, I wanted to hear about it. I'd rather change the drawing than pay for it.

Some suppliers decline because the part doesn't suit their process. One supplier told me its die-casting machines only run aluminium alloys, and a foundry declined after reviewing my drawings because the thin sections and tolerances didn't suit its line.

> **If you skip it:** the factory picks the process that suits its machines, not necessarily your part or budget.

### 6. A bill of materials for assemblies

For anything with more than one part, send a bill of materials (BOM) listing every part, quantity per assembly, material, and any bought-in parts and fasteners.

> **If you skip it:** fasteners get forgotten, substituted or quoted separately later. Make sure the BOM and the drawing title blocks agree.

### 7. Critical features and how they'll be checked

Point out the features that make or break the part, and ask how the factory will inspect them. For those laser-cut parts, thickness was functional, so I asked which thicknesses the supplier held and what mill tolerance they worked to, and to tell me if a thickness wasn't standard rather than substituting. I also asked how they would inspect the geometric tolerances, and said a first article inspection report would be needed on the first production run.

Even then, inspection can slip. A sample steel bar I ordered at 604 mm, with tolerance only on the short side, arrived about 1.5 to 2 mm too long. The supplier explained that the technician had used a measuring tape instead of a linear measuring instrument.

> **If you skip it:** nobody agrees on what "good" means until the samples are on the bench.

### 8. Timeline, delivery location, packaging and target price

Tell the factory when you need samples and production parts, where they need to go, and how they should be packed. If you have a target price, sharing it helps the factory suggest changes to reach it.

> **If you skip it:** you may get a quote that assumes a lead time or packing standard that doesn't work for you.

### One more habit: say which revision is current

When I sent a turned-parts RFQ, I asked suppliers to quote against the attached drawings and stated the issue date, noting that it superseded any earlier copies. If a factory has seen an older version, say clearly which one counts.

On an earlier prototype I kept sending updated files until the supplier asked whether this was the final version, because the re-sent files had confused them. I had to admit I'd overcomplicated things and ask them to quote the last set.

## You don't always need the full pack

The full pack is for firm, comparable quotes. If you only want a rough idea of fair value, or you're researching the market before committing to a design, send less: a STEP file, the material, a rough quantity and a clear note that you want a ballpark price only. I've done something similar, sending foundries a technical query with part descriptions and quantities while the drawings were still being finalised. One came back with rough blank prices.

There are two cautions:

- **Don't compare ballpark prices with firm quotes.** A ballpark price rests on assumptions. One foundry gave me indicative prices, then later asked me not to treat them as a firm quotation for the released specification, since finishing, lettering and inspection still had to be costed.
- **Sharing less keeps your design closer.** Until you've chosen a supplier, you don't need to send every detail to everyone who might quote.

## Common mistakes

- **Sending only an STL or a render.** Neither gives a factory what it needs to quote accurately.
- **Over-tolerancing.** Tight tolerances on every dimension push the price up and hide the few that matter. Tolerance what matters and let the general tolerance cover the rest.
- **Drawings and models out of sync.** If the drawing says Rev B and the STEP file is Rev A, the factory has to guess which one is right, or quietly picks one.
- **Not explaining what the part does.** A sentence on how it's used and what it fits with helps the factory spot problems and suggest better options.

## Copy-paste checklist

```
RFQ CHECKLIST
[ ] STEP file for each part, named with part number and revision
[ ] PDF drawing for each part: critical dimensions, tolerances where they matter, title block with revision
[ ] Drawing and model revisions match; current issue stated
[ ] Material grade (with equivalents), condition/heat treatment if relevant
[ ] Finish: colour, texture, coating, cosmetic surfaces marked, order of operations if it matters
[ ] Quantities: prototype, pilot, annual volume, price breaks requested
[ ] Expected process, or request for recommendation
[ ] Bill of materials for assemblies, including bought-in parts and fasteners
[ ] Critical features identified, with inspection requirements (e.g. first article inspection)
[ ] Timeline, delivery location, packaging requirements, target price (optional)
[ ] Short description of what the part does and what it fits with
[ ] Request for DFM comments

BALLPARK ONLY? STEP file + material + rough quantity + "ballpark price only" note
```

## Need a quote-ready pack?

If you need something a factory can quote from properly, that's what I do. Dream InReality turns early ideas into production-ready CAD, drawing packs and RFQ documentation, and helps manage conversations with factories in Asia. See the [construction drawings](/services/construction-drawings) and [manufacturing liaison](/services/manufacturing-liaison-thailand-vietnam) services, or [send your brief](/contact).
