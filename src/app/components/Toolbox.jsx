"use client";

import { skillGroups } from "../data/skills";
import Section from "./Section";
import { FilterChip, useSkillFilter } from "./SkillFilter";

// Compact, text-only list of every skill (including ones no project uses), grouped
// by category, so the page is scannable and a Ctrl+F finds anything. When a skill
// picked in the hero constellation isn't used by any project, it's highlighted here.
export default function Toolbox() {
  const { skillId, target } = useSkillFilter();
  const highlighted = target === "toolbox" ? skillId : null;

  return (
    <Section id="toolbox" number="04" title="toolbox" width="medium">
      <FilterChip forTarget="toolbox" returnFocusId="toolbox-heading">
        {(name) => `Highlighting ${name}`}
      </FilterChip>
      <dl className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
        {skillGroups.map((group) => (
          <div key={group.category}>
            <dt className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">{group.category}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-1 gap-y-1 text-sm text-text">
                {group.items.map((skill, i) => {
                  const on = highlighted === skill.id;
                  return (
                    <li key={skill.id} className="inline-flex items-center">
                      <span
                        data-skill={skill.id}
                        aria-current={on ? "true" : undefined}
                        className={`rounded px-1 transition-colors motion-reduce:transition-none ${
                          on ? "bg-moss/15 text-moss ring-1 ring-moss/50" : ""
                        }`}
                      >
                        {skill.name}
                      </span>
                      {i < group.items.length - 1 && (
                        <span className="text-border" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
