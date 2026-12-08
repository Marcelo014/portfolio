"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { logoSkills } from "../data/skills";
import { tokenRgba } from "../lib/tokens";
import SkillIcon from "./SkillIcon";

// The signature constellation: one node per skill that has a logo (skills.js),
// joined by faint moss lines. Used twice:
// - variant "hero": interactive. Each logo is a button with an accessible name and
//   a tooltip on hover/focus. Arrow keys move between logos (one Tab stop for the
//   whole group); click/Enter calls onSelect(skillId).
// - variant "mini": decorative copy for the Projects column (aria-hidden). It lights
//   up `highlightIds` (the hovered project's stack, or the active filter skill).
//
// Logos are DOM nodes positioned with transforms; a canvas behind them draws only
// the lines. Motion is time-based (px/s) so it's the same on 60/120/144 Hz screens.
// The loop pauses when the constellation is off-screen or the tab is hidden, and
// while a logo is hovered/focused (so tooltips and targets hold still). `paused`
// (the hero's pause/play button; on by default under prefers-reduced-motion) holds
// a still frame; selecting and highlighting still work.
//
// Logos are monochrome sage by default and turn full color on hover/focus or when
// highlighted; highlighted logos also get a faint lantern-amber halo.

// Per variant: node size (px), link radius (px), drift speed range (px/s), whether
// nodes lean toward the cursor, layout candidates per node (more = more even
// spacing), minimum gap between node centers (× node size), repulsion (px/s²), and
// an optional cap on lines per node (nearest neighbours first) to avoid clutter.
const VARIANTS = {
  hero: { node: 36, nodeSmall: 28, link: 150, linkSmall: 105, drift: [3, 8], lean: true, candidates: 24, gap: 1.4, repel: 6, maxLinks: Infinity },
  mini: { node: 40, nodeSmall: 32, link: 125, linkSmall: 105, drift: [2, 5], lean: false, candidates: 80, gap: 2.2, repel: 14, maxLinks: 3 },
};
const SMALL_WIDTH = 520; // below this container width, use the smaller node size (mini: the 416px xl size)
const MAX_SPEED = 18; // px/s
const RETURN_RATE = 1.5; // 1/s
const ATTRACT_RADIUS = 120; // px
const ATTRACT_STRENGTH = 0.08; // px/s² per px of distance
const MAX_DT = 0.05; // s

// Faint lantern-amber halo on highlighted logos (the reduced 2.4px strength).
const HIGHLIGHT_GLOW = "drop-shadow(0 0 2.4px color-mix(in srgb, var(--color-lantern) 60%, transparent))";

export default function Constellation({ variant = "hero", highlightIds = [], activeId = null, onSelect, paused = false, className = "" }) {
  const cfg = VARIANTS[variant];
  const interactive = variant === "hero";

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const nodeRefs = useRef([]);
  const imgRefs = useRef([]);
  const nodesRef = useRef(null); // physics state, mutated every frame
  const highlightRef = useRef(new Set());
  const interactingRef = useRef(false);
  const statusRef = useRef(logoSkills.map(() => "loading"));
  const redrawRef = useRef(() => {});
  const syncRef = useRef(() => {});
  const pausedRef = useRef(paused);

  const [ready, setReady] = useState(false);
  const [small, setSmall] = useState(false);
  const [status, setStatus] = useState(() => logoSkills.map(() => "loading"));
  const [focusIndex, setFocusIndex] = useState(0);
  const [tooltip, setTooltip] = useState(null); // { index, x, y }

  // Highlight set: explicit ids, plus the active (selected) skill.
  const highlight = new Set(highlightIds);
  if (activeId) highlight.add(activeId);
  const highlightKey = [...highlight].sort().join(",");

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  useEffect(() => {
    highlightRef.current = new Set(highlightKey ? highlightKey.split(",") : []);
    redrawRef.current();
  }, [highlightKey]);

  // Track which logos loaded; failed ones are dropped entirely.
  useEffect(() => {
    const cleanups = imgRefs.current.map((img, i) => {
      if (!img) return null;
      const settle = (ok) => {
        statusRef.current[i] = ok ? "ok" : "failed";
        setStatus((prev) => {
          const next = [...prev];
          next[i] = ok ? "ok" : "failed";
          return next;
        });
        if (!ok) console.warn("[Constellation] logo failed to load, skipping it:", logoSkills[i].name);
        redrawRef.current();
      };
      if (img.complete) {
        settle(img.naturalWidth > 0);
        return null;
      }
      const onLoad = () => settle(true);
      const onError = () => settle(false);
      img.addEventListener("load", onLoad);
      img.addEventListener("error", onError);
      return () => {
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onError);
      };
    });
    return () => cleanups.forEach((fn) => fn?.());
  }, []);

  // Physics + drawing loop.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const moss = tokenRgba("--color-moss");
    const mouse = { x: null, y: null };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = null;
    let lastTime = null;
    let inView = false;
    let pageVisible = document.visibilityState === "visible";

    const small = () => width < SMALL_WIDTH;
    const nodeSize = () => (small() ? cfg.nodeSmall : cfg.node);
    const linkRadius = () => (small() ? cfg.linkSmall : cfg.link);
    const pad = () => nodeSize() / 2 + 6;

    // Spread nodes out evenly: best-candidate sampling (pick the candidate farthest
    // from already-placed nodes).
    const layout = () => {
      const placed = [];
      const p = pad();
      nodesRef.current = logoSkills.map(() => {
        let best = null;
        let bestDist = -1;
        for (let k = 0; k < cfg.candidates; k++) {
          const x = p + Math.random() * Math.max(1, width - 2 * p);
          const y = p + Math.random() * Math.max(1, height - 2 * p);
          const d = placed.length ? Math.min(...placed.map((q) => Math.hypot(q.x - x, q.y - y))) : Infinity;
          if (d > bestDist) {
            best = { x, y };
            bestDist = d;
          }
        }
        placed.push(best);
        const angle = Math.random() * Math.PI * 2;
        const speed = cfg.drift[0] + Math.random() * (cfg.drift[1] - cfg.drift[0]);
        return { ...best, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, base: speed };
      });
    };

    const live = () => nodesRef.current.filter((_, i) => statusRef.current[i] !== "failed");

    const update = (dt) => {
      const nodes = live();
      const p = pad();
      for (const n of nodes) {
        if (cfg.lean && mouse.x !== null) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < ATTRACT_RADIUS) {
            n.vx += dx * ATTRACT_STRENGTH * dt;
            n.vy += dy * ATTRACT_STRENGTH * dt;
          }
        }
        const minGap = nodeSize() * cfg.gap;
        for (const m of nodes) {
          if (m === n) continue;
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < minGap) {
            const f = ((minGap - dist) / minGap) * cfg.repel * dt;
            n.vx += (dx / dist) * f;
            n.vy += (dy / dist) * f;
          }
        }
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 0) {
          let target = speed > n.base ? n.base + (speed - n.base) * Math.exp(-RETURN_RATE * dt) : n.base;
          target = Math.min(target, MAX_SPEED);
          n.vx = (n.vx / speed) * target;
          n.vy = (n.vy / speed) * target;
        }
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < p) { n.x = p; n.vx = Math.abs(n.vx); }
        else if (n.x > width - p) { n.x = width - p; n.vx = -Math.abs(n.vx); }
        if (n.y < p) { n.y = p; n.vy = Math.abs(n.vy); }
        else if (n.y > height - p) { n.y = height - p; n.vy = -Math.abs(n.vy); }
      }
    };

    const draw = () => {
      if (!nodesRef.current || !width) return;
      ctx.clearRect(0, 0, width, height);
      const hl = highlightRef.current;
      const L = linkRadius();
      const nodes = nodesRef.current;
      const ok = (i) => statusRef.current[i] === "ok";

      // Candidate lines within the link radius, shortest first, so the per-node cap
      // keeps each node's nearest neighbours.
      const pairs = [];
      for (let i = 0; i < nodes.length; i++) {
        if (!ok(i)) continue;
        for (let j = i + 1; j < nodes.length; j++) {
          if (!ok(j)) continue;
          const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (dist < L) pairs.push([i, j, dist]);
        }
      }
      if (Number.isFinite(cfg.maxLinks)) pairs.sort((a, b) => a[2] - b[2]);
      const linkCount = new Array(nodes.length).fill(0);

      ctx.lineWidth = 1;
      for (const [i, j, dist] of pairs) {
        if (linkCount[i] >= cfg.maxLinks || linkCount[j] >= cfg.maxLinks) continue;
        linkCount[i]++;
        linkCount[j]++;
        const bothLit = hl.has(logoSkills[i].id) && hl.has(logoSkills[j].id);
        let alpha = 0.22 * (1 - dist / L);
        if (hl.size) alpha = bothLit ? 0.55 * (1 - dist / L) + 0.1 : alpha * 0.35;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.strokeStyle = moss(alpha);
        ctx.stroke();
      }

      const s = nodeSize();
      nodes.forEach((n, i) => {
        const el = nodeRefs.current[i];
        if (el) el.style.transform = `translate3d(${n.x - s / 2}px, ${n.y - s / 2}px, 0)`;
      });
    };

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, MAX_DT);
      lastTime = now;
      if (!interactingRef.current) update(dt);
      draw();
    };

    const start = () => {
      if (frame !== null) return;
      lastTime = null;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame === null) return;
      cancelAnimationFrame(frame);
      frame = null;
    };
    const sync = () => {
      if (pausedRef.current || !width) {
        stop();
        draw();
      } else if (inView && pageVisible) {
        start();
      } else {
        stop();
      }
    };
    redrawRef.current = () => {
      if (frame === null) draw();
    };
    syncRef.current = sync;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const newW = rect.width;
      const newH = rect.height;
      if (!newW || !newH) {
        width = 0;
        sync();
        return;
      }
      dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(newW * dpr);
      canvas.height = Math.round(newH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!nodesRef.current) {
        width = newW;
        height = newH;
        layout();
      } else if (width && height) {
        const sx = newW / width;
        const sy = newH / height;
        nodesRef.current.forEach((n) => {
          n.x *= sx;
          n.y *= sy;
        });
        width = newW;
        height = newH;
      } else {
        width = newW;
        height = newH;
        layout();
      }
      draw();
      setSmall(newW < SMALL_WIDTH);
      setReady(true);
      sync();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(container);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      sync();
    };
    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    document.addEventListener("visibilitychange", onVisibility);
    if (cfg.lean) {
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      redrawRef.current = () => {};
      syncRef.current = () => {};
    };
  }, [cfg]);

  // ----- interaction (hero only) -----
  const visibleIndexes = logoSkills.map((_, i) => i).filter((i) => status[i] === "ok");
  const tabStop = visibleIndexes.includes(focusIndex) ? focusIndex : visibleIndexes[0];

  const showTooltip = useCallback((i) => {
    const n = nodesRef.current?.[i];
    const w = containerRef.current?.clientWidth ?? 0;
    interactingRef.current = true;
    if (n) setTooltip({ index: i, x: Math.min(Math.max(n.x, 70), Math.max(70, w - 70)), y: n.y });
  }, []);
  const hideTooltip = useCallback(() => {
    interactingRef.current = false;
    setTooltip(null);
  }, []);

  const onKeyDown = (e) => {
    const pos = visibleIndexes.indexOf(tabStop);
    const last = visibleIndexes.length - 1;
    const keys = {
      ArrowRight: pos === last ? 0 : pos + 1,
      ArrowDown: pos === last ? 0 : pos + 1,
      ArrowLeft: pos <= 0 ? last : pos - 1,
      ArrowUp: pos <= 0 ? last : pos - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = visibleIndexes[keys[e.key]];
    setFocusIndex(next);
    nodeRefs.current[next]?.focus();
  };

  const stateOf = (id) => {
    if (highlight.size === 0) return "idle";
    return highlight.has(id) ? "on" : "dim";
  };

  const nodeSizePx = small ? cfg.nodeSmall : cfg.node;

  return (
    <div ref={containerRef} className={`relative ${className}`} aria-hidden={interactive ? undefined : "true"}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden="true" />
      <div
        role={interactive ? "group" : undefined}
        aria-label={interactive ? "Skills constellation: choose a skill to see the projects that use it" : undefined}
        onKeyDown={interactive ? onKeyDown : undefined}
      >
        {logoSkills.map((skill, i) => {
          const state = stateOf(skill.id);
          const failed = status[i] === "failed";
          const loaded = status[i] === "ok";
          const setNodeRef = (el) => {
            nodeRefs.current[i] = el;
          };
          const nodeStyle = { width: nodeSizePx, height: nodeSizePx, filter: state === "on" ? HIGHLIGHT_GLOW : undefined };
          const nodeClass = `group absolute left-0 top-0 flex items-center justify-center rounded-full transition-opacity duration-200 motion-reduce:transition-none ${
            ready && loaded ? "" : "invisible"
          } ${failed ? "hidden" : ""} ${
            state === "on" ? "opacity-100" : state === "dim" ? "opacity-25" : "opacity-90 hover:opacity-100 focus-visible:opacity-100"
          }`;
          const img = (
            <SkillIcon
              icon={skill.icon}
              invert={skill.invert}
              dark={skill.dark}
              mask={skill.mask}
              color={skill.color}
              tone={state === "on" ? "color" : "mono-hover"}
              size={nodeSizePx}
              eager={interactive}
              imgRef={(el) => {
                imgRefs.current[i] = el;
              }}
              className="h-[78%] w-[78%]"
            />
          );
          if (!interactive) {
            return (
              <span key={skill.id} ref={setNodeRef} style={nodeStyle} className={nodeClass} data-state={state}>
                {img}
              </span>
            );
          }
          return (
            <button
              key={skill.id}
              ref={setNodeRef}
              style={nodeStyle}
              data-state={state}
              type="button"
              aria-label={skill.name}
              aria-pressed={activeId === skill.id}
              tabIndex={loaded && i === tabStop ? 0 : -1}
              onClick={() => {
                setFocusIndex(i);
                onSelect?.(skill.id);
              }}
              onFocus={() => {
                setFocusIndex(i);
                showTooltip(i);
              }}
              onBlur={hideTooltip}
              onMouseEnter={() => showTooltip(i)}
              onMouseLeave={hideTooltip}
              className={`${nodeClass} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-bg`}
            >
              {img}
            </button>
          );
        })}
      </div>
      {interactive && tooltip && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 font-mono text-xs text-text"
          style={{ left: tooltip.x, top: tooltip.y - nodeSizePx / 2 - 8 }}
        >
          {logoSkills[tooltip.index].name}
        </div>
      )}
    </div>
  );
}
