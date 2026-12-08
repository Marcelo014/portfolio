"use client";

import { useEffect, useRef } from "react";
import { tokenRgba } from "../lib/tokens";

const GRID_SIZE = 40;
// Cursor glow: dots within GLOW_RADIUS of the pointer brighten and grow slightly.
// Roughly a third of the original effect (which grew dots by 1.5px with a 2px blur).
const GLOW_RADIUS = 120; // px
const BASE_ALPHA = 0.12;
const GLOW_ALPHA = 0.2; // extra alpha at the cursor
const GLOW_GROW = 0.5; // extra radius (px) at the cursor
const GLOW_BLUR = 0.7; // shadow blur (px) at the cursor

// Fixed, full-viewport dot grid (moss, very faint) behind every section below the
// hero. It only changes on scroll or resize, so it draws on demand (one frame per
// event burst) instead of every frame, and skips drawing while the tab is hidden or
// the hero covers the whole viewport (the grid isn't visible then). Dots near the
// mouse cursor glow softly; the glow is off under prefers-reduced-motion, where
// mouse movement doesn't trigger redraws at all.
export default function ParticleNetwork() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const moss = tokenRgba("--color-moss");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = { x: null, y: null };
    let frame = null;
    let pageVisible = document.visibilityState === "visible";
    let heroCoversViewport = false;

    const draw = () => {
      frame = null;
      if (!pageVisible || heroCoversViewport) return;

      const scrollY = window.scrollY;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const heroEl = document.getElementById("hero-section");
      const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom + scrollY : 0;
      const cols = Math.ceil(canvas.width / GRID_SIZE) + 1;
      const rows = Math.ceil(canvas.height / GRID_SIZE) + 1;
      const offsetY = scrollY % GRID_SIZE;

      const glowOn = mouse.x !== null && !reducedMotion.matches;
      ctx.fillStyle = moss(BASE_ALPHA);
      const glowing = [];
      for (let j = 0; j < rows; j++) {
        const viewY = j * GRID_SIZE - offsetY;
        if (viewY + scrollY < heroBottom) continue;
        for (let i = 0; i < cols; i++) {
          const x = i * GRID_SIZE;
          const influence = glowOn ? Math.max(0, 1 - Math.hypot(mouse.x - x, mouse.y - viewY) / GLOW_RADIUS) : 0;
          if (influence > 0) {
            glowing.push([x, viewY, influence]);
            continue;
          }
          ctx.beginPath();
          ctx.arc(x, viewY, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Glowing dots drawn separately so the shadow settings don't touch the rest.
      ctx.shadowColor = moss(0.6);
      for (const [x, y, influence] of glowing) {
        ctx.shadowBlur = GLOW_BLUR * influence;
        ctx.fillStyle = moss(BASE_ALPHA + GLOW_ALPHA * influence);
        ctx.beginPath();
        ctx.arc(x, y, 1 + GLOW_GROW * influence, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const requestDraw = () => {
      if (frame === null) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      requestDraw();
    };

    const onMouseMove = (e) => {
      if (reducedMotion.matches) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      requestDraw();
    };
    const onMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
      requestDraw();
    };
    const onReducedMotionChange = () => {
      if (reducedMotion.matches) onMouseLeave();
    };

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) requestDraw();
    };

    // The grid is only drawn below the hero, so while the hero fills the viewport
    // there is nothing to draw.
    const hero = document.getElementById("hero-section");
    const observer = hero
      ? new IntersectionObserver(
          ([entry]) => {
            heroCoversViewport = entry.intersectionRect.height >= window.innerHeight - 1;
            if (heroCoversViewport) ctx.clearRect(0, 0, canvas.width, canvas.height);
            else requestDraw();
          },
          { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
        )
      : null;
    observer?.observe(hero);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", requestDraw, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    reducedMotion.addEventListener("change", onReducedMotionChange);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", requestDraw);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
