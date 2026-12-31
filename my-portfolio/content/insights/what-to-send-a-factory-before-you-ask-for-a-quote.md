---
title: What to send a factory before you ask for a quote
description: Never asked a factory for a price before? What to put in the pack: 3D files, drawings, materials, quantities and checks, with a checklist you can copy.
summary: What a factory needs before it can give you a price you can trust, and what goes wrong when each piece is missing. Checklist included.
date: 2026-12-28
updated: 2026-12-30
category: Working with factories
---

Days before a container of 500 lamps was due to ship, customers reported that the knobs scraped.

Simon Berens tells the story in [his account of making his first product](https://www.informal.com/insights/lessons-learned-shipping-500-units-of-my-first-hardware-product). The drawing sent to the machine shop was missing one label: the spacing between the knobs. The gap came out 0.5 mm wrong, the white coating was thicker than the black, and the knobs rubbed. The factory had to remake 1,000 of them.

One missing label. A thousand new knobs.

A factory can only price and make what you tell it. Wherever you leave a gap, someone has to guess, and they won't always tell you they guessed. This is what to send so they don't have to.

## If you don't have any of this yet

That's normal. If you have an idea and a sketch, you're not ready for a firm quote, and you haven't done anything wrong. Read the list to see where you're heading, then skip to [asking for a rough price](#you-don-t-always-need-the-full-pack).

## Why it's worth the effort

Factories call this pack an RFQ, short for request for quotation. A complete one gets you:

- **Prices you can compare.** If three factories each guess a different material, their prices tell you nothing.
- **Fewer emails.** Every gap becomes a question, and every question costs days. One supplier came back to a prototype pack of mine overnight with nine of them.
- **Fewer surprises.** Most bad samples start with something nobody wrote down.

Expect some silence whatever you send. About half of my supplier enquiries never got a reply.

Language matters less than you might think. Engineering drawings follow international standards, so a properly marked tolerance or steel grade means the same in Shenzhen as it does in Sheffield.

## The checklist

### 1. A 3D file for every part

Send a STEP file. It's a 3D format that almost any CAD system can open and measure. Name it with the part number and revision, for example `BRACKET-001_RevB.step`.

Don't rely on an STL, the format used for 3D printing. It turns the shape into a mesh of small triangles, so exact sizes are lost. A rendered image is worse: it shows what the part looks like, not what it measures.

![The same round part saved two ways. The STL version is made of flat triangles, so its edges only roughly follow the true circle. The STEP version keeps true circles, so the hole and outside diameter can be measured exactly.](/images/insights/what-to-send-a-factory-before-you-ask-for-a-quote/step-vs-stl.svg "An STL turns curves into flat triangles. A STEP file keeps the true shape.")

> **If you skip it:** the factory rebuilds your part from a picture, and small errors creep in before anyone has quoted.

### 2. A drawing for every part

The 3D file gives the shape. The drawing, sent as a PDF, says what matters: the key dimensions, the material, the revision, and the tolerances. A tolerance is how far a size can be out before the part stops working.

> **If you skip it:** the factory uses its own standard tolerances, which may be too loose where it counts.

Even a detailed drawing can be read two ways. A steel supplier pointed out that mine gave the depth of a drilled hole, but not how deep the thread went. The hole was right, the thread was too short, and the bolt stood proud. They had a point. I changed the drawing to show both.

![Two cross-sections of a bolt in a threaded hole. With only the hole depth on the drawing, the thread stops short and the bolt head sticks up above the surface. With both depths given, the bolt head sits flat.](/images/insights/what-to-send-a-factory-before-you-ask-for-a-quote/thread-depth.svg "Give the hole depth and the thread depth, or someone has to guess one of them.")

### 3. Material and finish

Name the grade, not the family. "Stainless steel" leaves the choice to the supplier. Countries also use different names for closely matching grades, so give them all: 1.4301, AISI 304 and SUS304, for example.

Do the same for colour, texture and coating, and mark the surfaces people will see. If the order of work matters, say so. On one prototype, my parts were blackened before they were machined. I had to ask for it the other way round.

> **If you skip it:** you may get a cheaper substitute and only find out when the parts arrive. One company read several of my stainless parts as cast iron.

### 4. How many you want

Give three numbers: prototypes, the first production run, and what you hope to order in a year. Ask for the unit price at each. On one set of laser-cut parts, I asked for prices at 50, 150 and 400, split into material, cutting, machining and finishing.

> **If you skip it:** a price for 10 looks alarming beside a price for 1,000, and you can't tell which factory is cheaper.

### 5. How you expect it to be made

Say if you expect machining, injection moulding, laser cutting or something else. If you don't know, ask what they'd recommend. Ask too if any change would make the part cheaper without affecting how it works. It costs far less to change a drawing than a mould.

A factory may say no because the part doesn't suit its machines. That's useful. One foundry turned down my drawings because the sections were too thin for its line, which is better to hear before paying than after.

> **If you skip it:** the factory picks the process that suits its machines, not always your part or your budget.

### 6. A parts list

If your product has more than one part, send a list of every part, how many go in each product, what it's made of, and anything bought in, such as screws. You may see this called a bill of materials, or BOM.

> **If you skip it:** screws get forgotten, swapped, or added to the bill later.

### 7. What will be checked, and how

Point out the few features that make or break the part, and ask how the factory will measure them. For a first production run, ask for a first article inspection report: one finished part, measured against every dimension on the drawing.

Even then, measuring can go wrong, and sometimes the mistake is yours. I ordered a sample steel bar at 604 mm, +0 -2. I checked it with a tape measure, got 606 and raised it with the supplier. They measured it again with a proper instrument and it was within tolerance. I was wrong, but I wasn't going to have it shipped to the UK without knowing it was good. Agree how a part will be measured before it's made.

> **If you skip it:** nobody agrees what "good" means until the samples are on the table.

### 8. Dates, delivery and target price

Say when you need samples and production parts, where they're going, and how they should be packed. If you have a target price, share it. The factory may be able to suggest a way to reach it.

> **If you skip it:** the quote may assume a delivery date or packaging that doesn't work for you.

### 9. Which version counts

Put the revision and date on everything, and check that the drawing and the 3D file match. If you send an update, say that it replaces the last one.

![Two pairs of files for the same bracket. In the first, the 3D file is revision A with one hole and the drawing is revision B with two. In the second, both are revision B with two holes.](/images/insights/what-to-send-a-factory-before-you-ask-for-a-quote/matching-revisions.svg "If the revisions don't match, the factory has to guess which one you want.")

I learned this by getting it wrong. I re-sent one supplier the files for every part, and they wrote back confused, asking if this was the final version. I had to tell them which set to quote from and which to delete.

## You don't always need the full pack

The full pack is for a firm quote. If you only want to know roughly what something might cost, send the 3D file or a dimensioned sketch, the material, a rough quantity, and a note saying you want a ballpark price.

Two cautions:

- **Don't compare a ballpark with a firm quote.** One foundry gave me early prices, then asked me not to rely on them, because finishing and inspection still had to be added.
- **Share only what's needed.** Until you've chosen a supplier, they don't all need every detail. If the idea is new, get advice on protecting it before you send it out.

## Two mistakes that cost money

- **Tight tolerances everywhere.** They push the price up and hide the few that matter. Be strict where the part needs it and relaxed everywhere else.
- **Not saying what the part does.** One sentence on how it's used helps a good factory spot a problem you've missed.

## Copy this checklist

```
BEFORE YOU ASK FOR A QUOTE
[ ] STEP file for each part, named with part number and revision
[ ] PDF drawing for each part: key dimensions, tolerances, material, revision
[ ] Drawing and 3D file are the same revision
[ ] Material grade, with its names in other countries
[ ] Finish: colour, texture, coating, visible surfaces, order of work
[ ] Quantities: prototypes, first run, yearly, with a price for each
[ ] Expected process, or ask for a recommendation
[ ] Parts list, including screws and other bought-in parts
[ ] Features to check, and how they will be measured
[ ] Dates, delivery address, packaging, target price if you have one
[ ] One sentence on what the part does
[ ] Ask: "Would any change make this cheaper to make?"

ONLY WANT A ROUGH PRICE?
[ ] 3D file or dimensioned sketch, material, rough quantity
[ ] "Ballpark price only, please"
```

## Missing some of it?

Most first-time makers are. Dream InReality turns a sketch, a sample or a model you already have into the [3D files](/services/solidworks-design), [drawings](/services/construction-drawings) and parts list on this page. On your first day, you pay for half and get the full day. If it's not right, walk away.

A photo and a rough sketch are enough to [start](/contact).
