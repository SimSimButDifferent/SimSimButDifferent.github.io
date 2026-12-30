---
title: Why your 3D print works but the moulded part won't
description: A 3D print can work perfectly and still be impossible to mould. The two rules to design in first, what each prototype proves, and a checklist to copy.
summary: Straight walls print well and get stuck in a mould. Two rules to design in first, and what each kind of prototype can and can't tell you.
date: 2026-12-30
category: Design for manufacture
---

Your 3D print fits together, the buttons press and the lid closes. Then a moulding company looks at the same file and says it can't be made like that.

Nothing is wrong with the print. A printer and a mould make parts in completely different ways, and the printer will forgive almost anything.

I learned this on plastic enclosures, from my Sifu (or my ninja CAD mentor). He drilled two rules into me from the start: draft and nominal wall thickness. If you're taking a plastic part from print to production, start with those.

## What the printer lets you get away with

A common type of 3D printing, FDM, lays down melted plastic one layer at a time. Straight, upright walls suit it well. They come out flat and consistent, so that's how we built our first prototypes.

Injection moulding fills a metal mould with molten plastic. The plastic cools, the mould opens, and the part is pushed out. That last step is where straight walls cause trouble.

## Rule 1: give the walls draft

Draft is a slight taper on the walls. Think of a stack of plastic cups. They slide apart because the sides lean.

Without draft, the wall drags against the mould all the way out. The part can scrape, bend or stick. With it, the wall comes away from the metal as soon as the part moves.

![Two cross-sections of a box being pushed up out of a mould. With straight walls, both sides scrape against the mould. With 1 degree of draft, a gap opens on both sides as soon as the box moves.](/images/insights/why-your-3d-print-works-but-the-moulded-part-wont/draft.svg "Straight walls drag. Drafted walls come away as soon as the part moves.")

On those enclosures we used **1 degree**, with smooth finishes. A textured surface needs more, because the texture grips the mould. Your moulder will tell you how much.

One degree sounds like nothing, but it adds up. On a wall 50 mm tall, the top and bottom end up almost 0.9 mm out of line. Do that on two opposite sides and the box is about 1.7 mm narrower at one end. If something fits snugly inside your straight-walled print, check that it still fits.

## Rule 2: pick one wall thickness and stick to it

The nominal wall is the standard thickness for the whole part, kept consistent all the way round. Ours was usually **2 mm**.

The exact figure depends on the plastic and the size of the part. What matters most is keeping it even. Thick areas cool more slowly than thin ones and shrink more as they do. That leaves dents on the surface, called sink marks, or pulls the part out of shape.

So, **no thick sections**. If part of the design is a solid lump, hollow it out until it matches the rest of the wall.

A print won't warn you. You can print a solid 8 mm corner and it will look fine. The printer never complains, which is not the same as agreeing with you.

## Other rules to design in

My Sifu drilled the first two of these into me as well.

- **No sharp corners.** Round them, inside and out. My Sifu's reason was bubbles: molten plastic should flow round a corner, not clatter into it and trap air. A rounded corner is also less likely to crack. On a 2 mm wall, try a 1 mm radius inside and 3 mm outside, which keeps the wall even around the bend.

![Two cross-sections of molten plastic flowing round a corner. At a sharp corner, the flow runs into the corner and leaves bubbles of trapped air. At a rounded corner, with a 3 mm radius outside and 1 mm inside, the flow follows the curve.](/images/insights/why-your-3d-print-works-but-the-moulded-part-wont/corners.svg "A sharp corner can trap air. A rounded one lets the plastic flow round.")

- **No undercuts.** An undercut is anything that hooks behind the mould and stops the part sliding out, such as a clip or a hole in a side wall. They can be made, but the mould often needs moving parts, and those cost more.

![Two cross-sections of a box with a hook on its side, sitting in a mould. In the first, the hook is caught under the mould, so the box can't lift out. In the second, a section of the mould slides sideways first, then the box lifts out.](/images/insights/why-your-3d-print-works-but-the-moulded-part-wont/undercut.svg "The hook traps the part, unless a section of the mould can slide out of the way first.")

- **Ribs, not thicker walls.** If a wall needs to be stiffer, add ribs. Protolabs suggests making them [40 to 60% of the wall they support](https://protolabs.com/en-gb/resources/design-tips/design-essentials-for-injection-moulding). For a 2 mm wall, that's 0.8 to 1.2 mm.
- **Thin screw posts.** Keep their walls thinner than the main wall, and tie them to the side with a rib. A fat one can leave a dent on the outside.

## Then the rules start to overlap

The first job I remember was an IP67-rated electronics enclosure. IP67 means no dust gets in, and it survives being under a metre of water for half an hour.

My Sifu gave me an almost identical one to model myself, as training. The confusing part was the seal. There was a groove for the gasket, and a rubber seal that sat in it, between the two halves. Each had to fit the other, on a part that also needed draft and an even wall.

I worked it out in the end. The lesson was that these rules don't come one at a time. Change the taper and the groove moves. Cut a groove and the wall gets thinner. It's much easier to plan for them together than to add them to a finished design.

## What each prototype can tell you

Prints are still worth making. Just ask each one the right question.

### FDM print: does it work?

Use it for the first stage. Check the size, the layout, and whether everything fits and moves. Expect visible layers, and don't judge the finish.

### SLA print: does it look right?

SLA printing hardens liquid resin with light, and gives a much smoother surface. It's the better choice for seeing what the finished part will look like. Print the version with draft, so you're looking at the real shape.

### Moulded sample: is it right?

Even a good SLA print isn't as accurate a guide as a moulded part. It's a different material, made in a different way. Sink marks, warping and the final fit only show up for certain when the part comes out of the mould.

So measure and test the first moulded samples properly before you approve a full run.

## When to make the change

Straight walls are fine while you're still working out whether the idea works. Once it does, add the draft and even out the walls **before** you pay for a mould. Changing a CAD model takes hours. Changing a steel mould costs real money, and some changes can't be made at all.

## Copy this checklist

```
BEFORE YOU PAY FOR A MOULD
[ ] The FDM print works: everything fits and moves
[ ] Draft on every wall that slides out of the mould, inside and out
[ ] More draft on textured surfaces (ask the moulder how much)
[ ] One nominal wall thickness, kept consistent
[ ] No thick sections: solid lumps hollowed out
[ ] Corners rounded, inside and out
[ ] No undercuts, or the moulder has priced for them
[ ] Ribs instead of thicker walls, and thin screw posts
[ ] Fits checked again after adding draft
[ ] Seals and grooves checked again after adding draft
[ ] SLA print of the drafted version, to check how it looks
[ ] Moulder has reviewed the file
[ ] Plan for measuring and testing the first moulded samples
```

## Got a print that works?

That's a good place to start. A [DFM review](/services/dfm-consultancy) checks your part against the way it will be made. You get a written report, a revised model and updated drawings. On your first day, you pay for half and get the full day. If it's not right, walk away.

Send a photo of the print, or the file if you have it, to [get started](/contact).
