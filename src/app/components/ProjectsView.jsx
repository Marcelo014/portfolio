"use client";

import { useRef } from "react";
import { skillIdsOf } from "../data/projects";
import Constellation from "./Constellation";
import ProjectFrame from "./ProjectFrames";
import ProjectTrail from "./ProjectTrail";
import Section from "./Section";
import { FilterChip, useSkillFilter } from "./SkillFilter";

// Projects as landmarks along a trail (md+): spotlight projects first, each on
// alternating sides of the path with slightly varied insets and a subtle tilt on
// some, then the grid cards side by side with the path running down between them.
// On phones it's a plain single column and the trail is hidden.
//
// Spotlight row layouts, in order; rows after the third repeat the last two.
// `side` is where the card sits relative to the path (the path runs in the
// 3.25rem gutter on the other side). Classes are written out literally so
// Tailwind can find them.
const ROW_LAYOUTS = [
  { side: "left", className: "md:mr-[3.25rem]" },
  { side: "right", className: "md:ml-[3.25rem] md:mr-3 md:-rotate-[0.75deg]" },
  { side: "left", className: "md:ml-2 md:mr-[3.25rem] md:rotate-[0.6deg]" },
];
const rowLayout = (i) => ROW_LAYOUTS[i < ROW_LAYOUTS.length ? i : 1 + ((i - 1) % 2)];

// Grid cards: the second one sits a little lower and tilts slightly, so the pair
// reads as two stops rather than a table row.
const GRID_OFFSETS = ["", "md:mt-12 md:rotate-[0.6deg]"];

// Below two columns (narrow grid), an odd last card spans the full row so it isn't orphaned.
const withSpans = (list) => list.map((p, i) => ({ ...p, fullWidth: list.length % 2 === 1 && i === list.length - 1 }));

export default function ProjectsView({ projects }) {
  const { skillId, target, hoveredProjectId, setHoveredProjectId, paused } = useSkillFilter();
  const filtering = target === "projects" && skillId;
  const trailRef = useRef(null);

  const filterStateOf = (p) => {
    if (!filtering) return { matched: false, dimmed: false };
    const uses = skillIdsOf(p).includes(skillId);
    return { matched: uses, dimmed: !uses };
  };

  // Mini constellation: the hovered/focused project's stack, else the active filter skill.
  const hovered = projects.find((p) => p.id === hoveredProjectId);
  const miniHighlight = hovered ? skillIdsOf(hovered) : filtering ? [skillId] : [];

  const spotlight = projects.filter((p) => p.spotlight);
  const grid = withSpans(projects.filter((p) => !p.spotlight));
  const frameProps = (p) => ({ filterState: filterStateOf(p), setHovered: setHoveredProjectId });

  return (
    <Section
      id="projects"
      number="03"
      title="projects"
      width="full"
      wide
      aside={
        // 416×512 between xl and 2xl (26rem column), 520×640 from 2xl (32.5rem
        // column); height capped so it fits short screens.
        <Constellation
          variant="mini"
          highlightIds={miniHighlight}
          paused={paused}
          className="mt-10 hidden h-[min(32rem,calc(100vh-13rem))] w-full xl:block 2xl:h-[min(40rem,calc(100vh-13rem))]"
        />
      }
    >
      <FilterChip forTarget="projects" returnFocusId="projects-heading">
        {(name) => `Showing projects using ${name}`}
      </FilterChip>
      <div ref={trailRef} className="relative">
        <ProjectTrail containerRef={trailRef} />
        <div className="relative z-[1] flex flex-col gap-10 md:gap-24">
          {spotlight.map((project, i) => {
            const layout = rowLayout(i);
            return (
              <div key={project.id} data-trail-row data-side={layout.side} className={layout.className}>
                <ProjectFrame project={project} spotlight {...frameProps(project)} />
              </div>
            );
          })}
          {grid.length > 0 && (
            <div
              data-trail-row
              data-side={grid.length === 2 ? "split" : "left"}
              className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-x-[3.25rem]"
            >
              {grid.map((project, i) => (
                <div key={project.id} className={`${project.fullWidth ? "md:col-span-2" : ""} ${GRID_OFFSETS[i % 2]}`}>
                  <ProjectFrame project={project} {...frameProps(project)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
