"use client";

import { useEffect, useRef, useState } from "react";

// The forest trail behind the Projects cards: one faint dotted moss path that winds
// down the section, with a small landmark at each project. It's built from the real
// card positions: each row is marked with `data-trail-row` and `data-side`:
// - "left": the card sits left of the path (path runs in the gutter on its right)
// - "right": the card sits right of the path (gutter on its left)
// - "split": two cards side by side (path runs down the gap between them)
// The path runs alongside each card and only crosses sides in the empty gap
// between rows, so it passes behind the layout and never over text.
//
// It draws itself in as the section scrolls into view (a mask on a solid copy of
// the path), and is fully drawn and static under prefers-reduced-motion. Hidden on
// phones.

const WIGGLE = 6; // px of sideways sway along a card
const LANDMARK_R = 4.5;

function buildTrail(container) {
  const box = container.getBoundingClientRect();
  const rows = [...container.querySelectorAll("[data-trail-row]")];
  const legs = rows
    .map((row) => {
      const side = row.dataset.side;
      const r = row.getBoundingClientRect();
      let x;
      let top = r.top - box.top;
      let bottom = r.bottom - box.top;
      if (side === "split") {
        const [a, b] = [...row.children].map((c) => c.getBoundingClientRect());
        if (!a || !b) return null;
        x = (a.right + b.left) / 2 - box.left;
        top = Math.min(a.top, b.top) - box.top;
        bottom = Math.max(a.bottom, b.bottom) - box.top;
      } else if (side === "left") {
        x = (r.right + box.right) / 2 - box.left;
      } else {
        x = (box.left + r.left) / 2 - box.left;
      }
      return { x, top, bottom, mid: (top + bottom) / 2 };
    })
    .filter(Boolean);
  if (!legs.length) return null;

  const first = legs[0];
  let d = `M ${first.x} ${Math.max(0, first.top - 24)} L ${first.x} ${first.top}`;
  legs.forEach((leg, i) => {
    const h = leg.bottom - leg.top;
    // Along the card: a gentle S-sway, back on the gutter line at the landmark.
    d += ` C ${leg.x + WIGGLE} ${leg.top + h / 4} ${leg.x + WIGGLE} ${leg.mid - h / 8} ${leg.x} ${leg.mid}`;
    d += ` C ${leg.x - WIGGLE} ${leg.mid + h / 8} ${leg.x - WIGGLE} ${leg.bottom - h / 4} ${leg.x} ${leg.bottom}`;
    const next = legs[i + 1];
    if (next) {
      // Cross to the next gutter inside the gap between rows (y stays between the two).
      const gapMid = (leg.bottom + next.top) / 2;
      d += ` C ${leg.x} ${gapMid} ${next.x} ${gapMid} ${next.x} ${next.top}`;
    }
  });
  const last = legs[legs.length - 1];
  d += ` L ${last.x} ${last.bottom + 24}`;
  return { d, landmarks: legs.map((l) => ({ x: l.x, y: l.mid })), width: box.width, height: box.height };
}

export default function ProjectTrail({ containerRef }) {
  const [trail, setTrail] = useState(null);
  const maskPathRef = useRef(null);

  // Measure (and re-measure on any size change: fonts, filter chip, resizing).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let frame = null;
    const measure = () => {
      frame = null;
      setTrail(buildTrail(container));
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    container.querySelectorAll("[data-trail-row]").forEach((row) => ro.observe(row));
    schedule();
    return () => {
      ro.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [containerRef]);

  // Draw-in on scroll: the share of the path revealed follows how far the section
  // has scrolled past 85% of the viewport height. Static (fully drawn) under
  // reduced motion.
  useEffect(() => {
    const container = containerRef.current;
    const path = maskPathRef.current;
    if (!container || !path) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = null;
    const update = () => {
      frame = null;
      if (reduced.matches) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const r = container.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / r.height));
      path.style.strokeDashoffset = String(1 - progress);
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [containerRef, trail]);

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full overflow-visible md:block"
      width={trail?.width}
      height={trail?.height}
      aria-hidden="true"
      focusable="false"
    >
      {trail && (
        <>
          <defs>
            <mask id="projects-trail-reveal" maskUnits="userSpaceOnUse" x="-50" y="-50" width={trail.width + 100} height={trail.height + 100}>
              <path
                ref={maskPathRef}
                d={trail.d}
                fill="none"
                stroke="white"
                strokeWidth="14"
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            </mask>
          </defs>
          <g mask="url(#projects-trail-reveal)">
            <path
              d={trail.d}
              fill="none"
              stroke="color-mix(in srgb, var(--color-moss) 40%, var(--color-border))"
              strokeOpacity="0.75"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeDasharray="0.1 9"
            />
            {trail.landmarks.map((m, i) => (
              <circle
                key={i}
                cx={m.x}
                cy={m.y}
                r={LANDMARK_R}
                fill="var(--color-bg)"
                stroke="color-mix(in srgb, var(--color-moss) 60%, var(--color-border))"
                strokeWidth="1.5"
              />
            ))}
          </g>
        </>
      )}
    </svg>
  );
}
