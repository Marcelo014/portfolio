"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getSkill } from "../data/skills";
import { projectsUsing } from "../data/projects";

// Shared state for the constellation features:
// - `skillId`: the skill picked in the hero constellation. If any project uses it,
//   Projects highlights those projects (target "projects"); otherwise the Toolbox
//   highlights the skill (target "toolbox").
// - `hoveredProjectId`: the project being hovered/focused, which lights up its
//   logos in the mini constellation.
// - `paused`: whether the constellations' drift is stopped (hero pause/play button,
//   WCAG 2.2.2). Until the visitor chooses, it follows prefers-reduced-motion.
const SkillFilterContext = createContext(null);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches;
const subscribeReducedMotion = (onChange) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function SkillFilterProvider({ children }) {
  const [skillId, setSkillId] = useState(null);
  const [hoveredProjectId, setHoveredProjectId] = useState(null);
  // Bumped on every selection so the chip re-focuses even when the same skill is picked again.
  const [selectionKey, setSelectionKey] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const [pauseChoice, setPauseChoice] = useState(null); // null until the visitor presses the button
  const paused = pauseChoice ?? reducedMotion;
  const togglePaused = useCallback(() => setPauseChoice(!paused), [paused]);

  const target = skillId ? (projectsUsing(skillId).length > 0 ? "projects" : "toolbox") : null;

  const selectSkill = useCallback((id) => {
    const destination = projectsUsing(id).length > 0 ? "projects" : "toolbox";
    setSkillId(id);
    setSelectionKey((k) => k + 1);
    document
      .getElementById(destination)
      ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }, []);

  const clear = useCallback(() => setSkillId(null), []);

  const value = useMemo(
    () => ({ skillId, target, selectionKey, selectSkill, clear, hoveredProjectId, setHoveredProjectId, paused, togglePaused }),
    [skillId, target, selectionKey, selectSkill, clear, hoveredProjectId, paused, togglePaused]
  );

  return <SkillFilterContext.Provider value={value}>{children}</SkillFilterContext.Provider>;
}

export function useSkillFilter() {
  const ctx = useContext(SkillFilterContext);
  if (!ctx) throw new Error("useSkillFilter must be used inside <SkillFilterProvider>");
  return ctx;
}

// "Showing projects using React · clear". Rendered by Projects (target "projects")
// and Toolbox (target "toolbox"). It's a live region, and it takes focus after a
// selection so keyboard users land next to the results and the clear button.
// Clearing returns focus to `returnFocusId`, since the chip itself disappears.
export function FilterChip({ forTarget, children, returnFocusId }) {
  const { skillId, target, selectionKey, clear } = useSkillFilter();
  const chipRef = useRef(null);
  const active = skillId && target === forTarget;

  useEffect(() => {
    if (active) chipRef.current?.focus({ preventScroll: true });
  }, [active, selectionKey]);

  const onClear = () => {
    clear();
    document.getElementById(returnFocusId)?.focus({ preventScroll: true });
  };

  return (
    <div aria-live="polite" className="min-h-0">
      {active && (
        <div
          ref={chipRef}
          tabIndex={-1}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-lantern/40 bg-lantern/10 px-3 py-1.5 font-mono text-xs text-lantern focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lantern"
        >
          <span>{children(getSkill(skillId)?.name ?? skillId)}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onClear}
            className="underline underline-offset-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lantern rounded"
          >
            clear
          </button>
        </div>
      )}
    </div>
  );
}
