"use client";

import { motion } from "framer-motion";
import Constellation from "./Constellation";
import { useSkillFilter } from "./SkillFilter";

// Shared entrance animation; `reveal` disables it under prefers-reduced-motion.
const enter = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

export default function Hero() {
  const { skillId, selectSkill, paused, togglePaused } = useSkillFilter();

  return (
    <section id="hero-section" className="relative overflow-hidden bg-bg lg:min-h-screen">
      <div className="relative mx-auto flex max-w-6xl px-4 pt-32 pb-8 lg:min-h-screen lg:items-center lg:py-0">
        <div className="relative z-10 max-w-xl lg:w-[46%]">
          <motion.p {...enter(0)} className="reveal font-mono text-sm text-moss mb-3">
            Hi, I&apos;m
          </motion.p>
          <motion.h1 {...enter(0.08)} className="reveal font-display text-6xl sm:text-7xl font-semibold tracking-tight text-text mb-5">
            Marcelo
          </motion.h1>
          <motion.p {...enter(0.16)} className="reveal text-lg text-muted mb-6 max-w-md">
            B.S./M.S. Computer Science student at FIU, building full-stack web apps.
          </motion.p>
          <motion.p
            {...enter(0.24)}
            className="reveal inline-flex items-center gap-2 mb-8 px-3 py-1 rounded-full border border-moss/35 bg-moss/10 text-moss text-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
            Open to Summer 2027 internships
          </motion.p>
          <motion.div {...enter(0.32)} className="reveal flex flex-wrap gap-3">
            <a
              href="#projects"
              className="rounded-full bg-moss px-6 py-3 font-medium text-bg transition-colors hover:bg-moss/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              See my work
            </a>
            <a
              href="https://docs.google.com/document/d/1PYYj6k4m42hS5ZoIy5oVMwZgIYxiamCVOWhIPkJBRUc/edit?tab=t.0"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border bg-surface px-6 py-3 font-medium text-text transition-colors hover:border-moss/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              See my resume
            </a>
          </motion.div>
        </div>
      </div>

      {/* The signature constellation: below the text on phones, weighted to the
          right side of the hero on lg+. */}
      <Constellation
        variant="hero"
        activeId={skillId}
        onSelect={selectSkill}
        paused={paused}
        className="mx-4 mb-10 h-[340px] sm:h-[420px] lg:absolute lg:top-16 lg:bottom-0 lg:right-0 lg:mx-0 lg:mb-0 lg:h-auto lg:w-[56%]"
      />

      {/* Pause/play for the logo drift (WCAG 2.2.2). Starts paused under reduced motion. */}
      <button
        type="button"
        onClick={togglePaused}
        aria-label={paused ? "Play logo animation" : "Pause logo animation"}
        title={paused ? "Play logo animation" : "Pause logo animation"}
        className="absolute bottom-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg/70 text-muted backdrop-blur-sm transition-colors hover:border-moss/60 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M7 4.5v15l13-7.5-13-7.5Z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
        </svg>
      </button>

      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
    </section>
  );
}
