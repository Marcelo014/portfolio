"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Section from "./Section";

// To add a job, append an entry. `company` is the tab label.
const experience = [
  {
    company: "Handshake",
    role: "AI Trainer Fellow",
    location: "Remote",
    dates: "Oct 2025 – Mar 2026",
    points: [
      "Developed and evaluated domain-specific prompts to assess large language model performance",
      "Reviewed model outputs for accuracy, clarity and depth, and gave expert feedback to improve them",
      "Conducted independent research to support prompt development and evaluation",
    ],
  },
  {
    company: "Florida International University",
    role: "Student Assistant",
    location: "Miami, FL",
    dates: "Jun 2025 – Present",
    points: [
      "Provide front-line support to students across the school's technology disciplines",
      "Coordinate in-person and virtual advising sessions to keep communication smooth and wait times low",
    ],
  },
  {
    company: "Summer Youth Internship Program",
    role: "IT Intern (Tech Squad)",
    location: "Miami, FL",
    dates: "Jun 2022 – Jul 2023",
    points: [
      "Prepared student laptops, teacher desktops and smart boards for the school year",
      "Handled hardware troubleshooting, device resets and system setup on a small team under a tight timeline",
    ],
  },
];

// Live media-query match. `serverValue` is used for the server render.
const useMediaQuery = (query, serverValue) =>
  useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );

// The tab list is vertical on md+ and a horizontal scroller below that; report the
// matching aria-orientation. Server render assumes desktop (vertical).
const useIsMd = () => useMediaQuery("(min-width: 768px)", true);
// Our own reduced-motion check: Framer Motion's useReducedMotion() logs a dev
// warning on every page load when reduced motion is on.
const useReducedMotionPref = () => useMediaQuery("(prefers-reduced-motion: reduce)", false);

export default function Experience() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const baseId = useId();
  const reduceMotion = useReducedMotionPref();
  const isMd = useIsMd();

  const tabId = (i) => `${baseId}-tab-${i}`;
  const panelId = `${baseId}-panel`;

  const select = (i) => {
    setActive(i);
    const el = tabRefs.current[i];
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  // Roving focus with automatic activation (WAI-ARIA tabs pattern). Both arrow
  // axes work so the keys behave the same in the vertical and horizontal layouts.
  const onKeyDown = (e) => {
    const last = experience.length - 1;
    const keys = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key]);
    }
  };

  const job = experience[active];

  return (
    <Section id="experience" number="02" title="experience" width="medium">
      <div className="w-full flex flex-col md:flex-row gap-6 md:gap-10">
        <div
          role="tablist"
          aria-label="Work experience"
          aria-orientation={isMd ? "vertical" : "horizontal"}
          onKeyDown={onKeyDown}
          className="flex md:flex-col shrink-0 md:w-56 overflow-x-auto md:overflow-visible border-b md:border-b-0 md:border-l border-border [scrollbar-width:none]"
        >
          {experience.map((item, i) => {
            const selected = i === active;
            return (
              <button
                key={item.company}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={tabId(i)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(i)}
                className={`shrink-0 whitespace-nowrap md:whitespace-normal text-left text-sm px-4 py-3 -mb-px md:mb-0 md:-ml-px border-b-2 md:border-b-0 md:border-l-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-inset ${
                  selected
                    ? "border-moss text-moss bg-moss/10"
                    : "border-transparent text-muted hover:text-text hover:bg-surface"
                }`}
              >
                {item.company}
              </button>
            );
          })}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(active)}
          tabIndex={0}
          className="flex-1 min-w-0 min-h-56 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/60"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              className="reveal"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            >
              <h3 className="font-display text-xl font-semibold text-text">
                {job.role} <span className="text-moss">@ {job.company}</span>
              </h3>
              <p className="mt-1 font-mono text-xs text-muted">
                {job.location} · {job.dates}
              </p>
              <ul className="mt-5 flex flex-col gap-3">
                {job.points.map((point) => (
                  <li key={point} className="flex gap-3 text-muted leading-relaxed">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-moss" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
