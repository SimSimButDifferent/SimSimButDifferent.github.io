"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { END } from "@/lib/contactBrief.mjs";

// The brief scene at the top of the contact page: a sketch, a sample and a
// STEP file arrive, become one shaded part, and a card lists what comes back.
// From lg up it is a three.js scene (src/scenes/contact.js) that plays once,
// from 0 to END (src/lib/contactBrief.mjs) in real time, when it first comes
// into view, then holds its last frame. It draws only while playing or while
// the view is moving.
//
// The middle (scroll-wheel) button moves the view, as in SolidWorks: drag to
// rotate, Ctrl + drag to pan, Shift + drag to zoom, double-click to return
// to the default view. The wheel itself is left to scroll the page.
//
// The canvas is an enhancement. The still frame underneath (the END frame) is
// what the reader sees while three.js loads, under prefers-reduced-motion,
// without WebGL, and below lg. Below sm a 4:3 still of the part alone stands
// in, since the banner is too short there for the card's text.
// Two middle-button presses this close together, and this near each other,
// count as a double-click.
const DOUBLE_MS = 350;
const DOUBLE_PX = 6;
const MIDDLE = 1;

const CURSORS = {
  orbit: "cursor-grabbing",
  pan: "cursor-move",
  zoom: "cursor-ns-resize",
};

const STILL_SMALL = {
  src: "/images/scenes/contact-01-sm.webp",
  alt: "A slotted steel bracket modelled in SolidWorks, shaded on a blueprint floor",
};

const STILL = {
  src: "/images/scenes/contact-01.webp",
  alt: "A pencil sketch, a cast sample and a STEP wireframe of a slotted bracket on a blueprint floor, joined into one shaded part beside a card listing native SolidWorks models, a DFM review, STEP and DXF exports, and PDF drawings",
};

export default function ContactScene() {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const handleRef = useRef(null);
  const [live, setLive] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [mode, setMode] = useState(null); // orbit | pan | zoom while dragging
  const dragRef = useRef(null); // { id, x, y }
  const lastPressRef = useRef({ t: 0, x: 0, y: 0 });
  const playRef = useRef(null); // requestAnimationFrame id while playing
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return undefined;

    const desktop = window.matchMedia("(min-width: 1024px)");
    let cancelled = false;
    let starting = false;
    let sizeObserver = null;
    let viewObserver = null;

    // Play 0 -> END once, in real time, then hold the last frame.
    const play = (handle) => {
      let begin = null;
      const frame = (now) => {
        if (begin === null) begin = now;
        const t = (now - begin) / 1000;
        if (t >= END) {
          handle.seek(END);
          playRef.current = null;
          return;
        }
        handle.seek(t);
        playRef.current = requestAnimationFrame(frame);
      };
      playRef.current = requestAnimationFrame(frame);
    };

    const stop = () => {
      sizeObserver?.disconnect();
      sizeObserver = null;
      viewObserver?.disconnect();
      viewObserver = null;
      if (playRef.current !== null) {
        cancelAnimationFrame(playRef.current);
        playRef.current = null;
      }
      if (handleRef.current) {
        handleRef.current.dispose();
        handleRef.current = null;
        // A canvas cannot be reused once its context is released.
        setCanvasKey((key) => key + 1);
      }
      setLive(false);
    };

    const start = async () => {
      if (starting || handleRef.current || !desktop.matches) return;
      starting = true;
      try {
        const { mountScene } = await import("@/scenes/stage");
        if (cancelled || !desktop.matches || !canvasRef.current) return;
        const handle = await mountScene(canvasRef.current, "contact");
        if (cancelled || !desktop.matches) {
          handle.dispose();
          return;
        }
        handleRef.current = handle;
        const fit = () => {
          const box = boxRef.current;
          if (box) handle.resize(box.clientWidth, box.clientHeight);
        };
        sizeObserver = new ResizeObserver(fit);
        sizeObserver.observe(boxRef.current);
        fit();
        handle.seek(0);
        setLive(true);
        // Start the play once at least half the scene is on screen.
        viewObserver = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            viewObserver?.disconnect();
            viewObserver = null;
            play(handle);
          },
          { threshold: 0.5 },
        );
        viewObserver.observe(boxRef.current);
      } catch {
        // No WebGL, or the scene chunk failed to load: stay on the still.
        stop();
      } finally {
        starting = false;
      }
    };

    start();
    const onBreakpoint = () => (desktop.matches ? start() : stop());
    desktop.addEventListener("change", onBreakpoint);

    return () => {
      cancelled = true;
      desktop.removeEventListener("change", onBreakpoint);
      stop();
    };
  }, [reduceMotion]);

  const onPointerDown = (event) => {
    const handle = handleRef.current;
    if (!handle || event.button !== MIDDLE) return;
    // Stop the browser's middle-click autoscroll.
    event.preventDefault();

    const now = event.timeStamp;
    const last = lastPressRef.current;
    const double =
      now - last.t < DOUBLE_MS &&
      Math.hypot(event.clientX - last.x, event.clientY - last.y) < DOUBLE_PX;
    lastPressRef.current = double
      ? { t: 0, x: 0, y: 0 }
      : { t: now, x: event.clientX, y: event.clientY };
    if (double) {
      handle.resetView();
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    setMode(null);
  };

  const onPointerMove = (event) => {
    const handle = handleRef.current;
    if (!handle) return;

    const drag = dragRef.current;
    if (drag && drag.id === event.pointerId) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      // Modifiers are read on every move, so Ctrl or Shift can be pressed
      // or released mid-drag.
      const next = event.ctrlKey ? "pan" : event.shiftKey ? "zoom" : "orbit";
      if (next === "pan") handle.pan(dx, dy);
      else if (next === "zoom") handle.zoom(dy);
      else handle.orbit(dx, dy);
      if (next !== mode) setMode(next);
    }
  };

  const onPointerCancel = (event) => endDrag(event);

  // Middle-click autoscroll starts on mousedown in some browsers.
  const onMouseDown = (event) => {
    if (live && event.button === MIDDLE) event.preventDefault();
  };

  return (
    <div>
      <div
        ref={boxRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={onPointerCancel}
        onMouseDown={onMouseDown}
        onAuxClick={(event) => event.preventDefault()}
        className={`relative aspect-[4/3] w-full sm:aspect-[21/9] ${mode ? CURSORS[mode] : ""}`}
      >
        {/* Below sm the banner is too short for the card's text, so phones
            get a 4:3 still of the finished part alone. */}
        <Image
          src={STILL_SMALL.src}
          alt={STILL_SMALL.alt}
          width={1200}
          height={900}
          sizes="100vw"
          priority
          className="absolute inset-0 h-full w-full object-cover sm:hidden"
        />
        <Image
          src={STILL.src}
          alt={live ? "" : STILL.alt}
          aria-hidden={live ? "true" : undefined}
          width={1920}
          height={824}
          sizes="(min-width: 1088px) 1024px, 100vw"
          priority
          className={`absolute inset-0 hidden h-full w-full object-cover transition-opacity duration-200 ease-out-soft sm:block ${
            live ? "opacity-0" : "opacity-100"
          }`}
        />
        <canvas
          key={canvasKey}
          ref={canvasRef}
          role="img"
          aria-label={STILL.alt}
          aria-hidden={live ? undefined : "true"}
          className={`absolute inset-0 h-full w-full transition-opacity duration-200 ease-out-soft ${
            live ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
      <p hidden={!live} className="mt-2 text-right text-sm text-muted-inverse">
        Middle-click and drag to rotate. Hold Ctrl to pan or Shift to zoom;
        double middle-click to reset.
      </p>
    </div>
  );
}
