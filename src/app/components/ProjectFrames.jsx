"use client";

import Image from "next/image";
import { stackChips } from "../data/projects";
import SkillIcon from "./SkillIcon";

// Project cards, each shaped like its project. Every frame shows the same content
// slots (emblem, status, title, description, role, logo chips, links) as normal,
// readable blocks; the shape lives only in the frame and decoration, which is
// aria-hidden. On phones (below md) each shape simplifies to the plain card plus
// one small motif. Under reduced motion nothing spins or slides.
//
// Inside a card, image and text sit side by side only when the card's content box
// is at least 36rem (12.5rem image + 22rem text + 1.5rem gap); otherwise the image stacks
// above the text. Tailwind needs every class written out literally, so the
// container-query classes below are repeated rather than built from strings.

const EMBLEMS = {
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 15 4-4 3 3 5-6" />
    </>
  ),
  checklist: (
    <>
      <path d="m3 6 1.5 1.5L7 5" />
      <path d="m3 12 1.5 1.5L7 11" />
      <path d="m3 18 1.5 1.5L7 17" />
      <path d="M11 6h10M11 12h10M11 18h10" />
    </>
  ),
  disc: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 3a9 9 0 0 1 9 9" opacity="0.5" />
    </>
  ),
  code: (
    <>
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
};

export const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const isExternal = (href) => /^https?:\/\//.test(href);

function Emblem({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {EMBLEMS[name]}
    </svg>
  );
}

function EmblemBadge({ project }) {
  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
      style={{ color: project.accent, backgroundColor: tint(project.accent, 12), borderColor: tint(project.accent, 30) }}
    >
      <Emblem name={project.emblem} />
    </span>
  );
}

function StatusBadge({ project }) {
  return (
    <span
      className="whitespace-nowrap rounded-full border px-3 py-1 font-mono text-xs"
      style={{ color: project.accent, backgroundColor: tint(project.accent, 10), borderColor: tint(project.accent, 35) }}
    >
      {project.status}
    </span>
  );
}

// Emblem + optional phone motif on the left, status on the right.
//
// `floatStatus` (spotlight frames, whose text column is capped at 34rem): once the
// card is side by side, the status badge leaves the capped column and sits at the
// top-right of the card's content area (the nearest positioned ancestor is the
// card's `relative` layout grid), level with the emblem. Stacked, the header row
// already spans the full card, so it stays inline there.
const FLOATING_STATUS = "@min-[36rem]/card:absolute @min-[36rem]/card:right-0 @min-[36rem]/card:top-0 @min-[36rem]/card:h-10";

function CardHeader({ project, motif, floatStatus = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <EmblemBadge project={project} />
        {motif && (
          <span className="md:hidden" aria-hidden="true" style={{ color: project.accent }}>
            {motif}
          </span>
        )}
      </div>
      <span className={`flex items-center ${floatStatus ? FLOATING_STATUS : ""}`}>
        <StatusBadge project={project} />
      </span>
    </div>
  );
}

function Title({ project, size = "lg" }) {
  return <h3 className={`font-display font-semibold text-text ${size === "lg" ? "text-2xl" : "text-xl"}`}>{project.title}</h3>;
}

function Description({ project, small = false }) {
  return <p className={`leading-relaxed text-muted ${small ? "text-sm" : ""}`}>{project.description}</p>;
}

function Role({ project }) {
  if (!project.role) return null;
  return (
    <p className="border-l-2 pl-3 text-sm leading-relaxed text-muted" style={{ borderColor: project.accent }}>
      <span className="font-medium text-text">My role: </span>
      {project.role}
    </p>
  );
}

// Tech stack as small logo chips (icon + name in IBM Plex Mono); text-only when the
// tech has no logo. Near-black logos (`dark`) are inverted and then put in the sage
// tone ("mono-light"), so they read as light sage marks on the dark chip.
function StackChips({ project }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={`${project.title} tech stack`}>
      {stackChips(project).map((chip) => (
        <li key={chip.key} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg/60 px-2 py-1 font-mono text-xs text-text/90">
          {chip.icon && (
            <SkillIcon
              icon={chip.icon}
              invert={chip.invert}
              mask={chip.mask}
              color={chip.color}
              tone={chip.dark ? "mono-light" : "color"}
              size={14}
              className="h-3.5 w-3.5 shrink-0"
            />
          )}
          {chip.name}
        </li>
      ))}
    </ul>
  );
}

function Links({ project }) {
  if (project.privateNote) {
    return (
      <p className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-muted">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        {project.privateNote}
      </p>
    );
  }
  if (!project.links?.length) return null;
  return (
    <div className="flex gap-4">
      {project.links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          {...(isExternal(link.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          aria-label={`${project.title}: ${link.label}`}
          className="whitespace-nowrap rounded text-sm font-medium text-moss transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
        >
          {link.label} &rarr;
        </a>
      ))}
    </div>
  );
}

function ChipsAndLinks({ project }) {
  return (
    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-2">
      <StackChips project={project} />
      <Links project={project} />
    </div>
  );
}

// Image slot. With a screenshot (public/images/projects/<id>.png), the image shows
// here; `breakout` lets it slip slightly past the frame once the card is wide.
// Without one, an accent-tinted placeholder with the emblem stays inside the card.
const MEDIA_ASPECT = { video: "aspect-video", cover: "aspect-[4/3]" };
const BREAKOUT = {
  none: "",
  "upper-left": "@min-[36rem]/card:-mt-9 @min-[36rem]/card:-ml-9 @min-[36rem]/card:-rotate-[1.25deg]",
};

function ProjectMedia({ project, aspect = "video", breakout = "none" }) {
  if (project.hasImage) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border shadow-2xl shadow-black/40 ${MEDIA_ASPECT[aspect]} ${BREAKOUT[breakout]}`}
        style={{ borderColor: tint(project.accent, 35) }}
      >
        <Image
          src={project.image}
          alt={`${project.title} screenshot`}
          fill
          sizes="(min-width: 1280px) 420px, (min-width: 768px) 45vw, 100vw"
          className="object-cover object-top"
        />
      </div>
    );
  }
  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border ${MEDIA_ASPECT[aspect]}`}
      style={{
        color: project.accent,
        borderColor: tint(project.accent, 25),
        background: `radial-gradient(120% 120% at 30% 20%, ${tint(project.accent, 16)}, ${tint(project.accent, 4)} 60%, var(--color-bg))`,
      }}
    >
      <span
        className="flex h-20 w-20 items-center justify-center rounded-2xl border"
        style={{ backgroundColor: tint(project.accent, 10), borderColor: tint(project.accent, 30) }}
      >
        <Emblem name={project.emblem} size={40} />
      </span>
    </div>
  );
}

// Card chrome shared by every frame: accent top border, subtle hover (border shifts
// to the accent, small lift), dimming when a skill filter is active and this project
// doesn't use the skill, and the hover/focus link to the mini constellation.
//
// Border colors only ever come from longhand utilities reading CSS variables
// (React warns when a shorthand like borderColor and a longhand like borderTopColor
// are both set inline and one is removed on rerender). `--card-rest` is the side
// color at rest (moss when the card matches the filter); hovering swaps the sides
// to the accent via `--card-edge`.
function cardProps(project, { matched, dimmed }, setHovered, extraClass) {
  return {
    "data-project": project.id,
    "data-frame": project.frame,
    "data-filter": dimmed ? "dimmed" : matched ? "matched" : undefined,
    onMouseEnter: () => setHovered(project.id),
    onMouseLeave: () => setHovered(null),
    onFocus: () => setHovered(project.id),
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setHovered(null);
    },
    style: {
      "--card-accent": project.accent,
      "--card-rest": matched ? "var(--color-moss)" : "var(--color-border)",
    },
    className: `border border-t-2 bg-surface [--card-edge:var(--card-rest)] hover:[--card-edge:var(--card-accent)] border-x-(--card-edge) border-b-(--card-edge) border-t-(--card-accent) transition-[translate,border-color,opacity] duration-200 ease-out motion-safe:hover:-translate-y-1 motion-reduce:transition-none ${
      dimmed ? "opacity-35" : ""
    } ${extraClass}`,
  };
}

// ---------------------------------------------------------------------------
// Small phone motifs (one per shaped card).

const SparkMotif = (
  <svg width="34" height="16" viewBox="0 0 34 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 14 7 11l5 2 6-6 5 2 9-8" />
  </svg>
);
const WindowDotsMotif = (
  <svg width="26" height="8" viewBox="0 0 26 8" fill="currentColor" opacity="0.7">
    <circle cx="4" cy="4" r="3" />
    <circle cx="13" cy="4" r="3" />
    <circle cx="22" cy="4" r="3" />
  </svg>
);
const DiscMotif = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="10" cy="10" r="8.5" />
    <circle cx="10" cy="10" r="5" opacity="0.5" />
    <circle cx="10" cy="10" r="1.75" />
  </svg>
);

// ---------------------------------------------------------------------------
// Meridian: a rising chart. A faint grid and an amber price line climb from
// bottom-left to top-right behind the card; the content steps up along it
// (chips and links lower-left, description in the middle, title and status
// highest), and the screenshot sits on the upper side of the line. On md+ each
// text step has the card's own solid background (STEP), so the line and grid pass
// behind the text like tiles instead of crossing it.
const STEP = "md:-mx-2 md:-my-1 md:rounded-lg md:bg-surface md:px-2 md:py-1";

function ChartBackdrop({ accent }) {
  // Routed through the card's free space for the side-by-side layout: along the
  // bottom under the chips and links, up through the empty lower-right, then a
  // final steep climb up the right edge to the top-right corner.
  const line = "M0,97 L8,95.5 L14,96.5 L22,93 L30,94 L38,90 L46,91.5 L54,86 L62,87.5 L70,81 L78,82.5 L86,75 L92,76 L96.5,62 L98.5,30 L100,8";
  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-2xl md:block" aria-hidden="true">
      <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <g stroke="var(--color-border)" strokeOpacity="0.55" vectorEffect="non-scaling-stroke">
          {[20, 40, 60, 80].map((y) => (
            <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} vectorEffect="non-scaling-stroke" />
          ))}
          {[12.5, 25, 37.5, 50, 62.5, 75, 87.5].map((x) => (
            <line key={`v${x}`} x1={x} y1="0" x2={x} y2="100" vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <path d={line} fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function ChartFrame({ project, filterState, setHovered }) {
  return (
    <article {...cardProps(project, filterState, setHovered, "@container/card relative rounded-2xl p-5 md:p-6")}>
      <ChartBackdrop accent={project.accent} />
      <div className="relative grid grid-cols-1 gap-5 @min-[36rem]/card:grid-cols-[minmax(12.5rem,1fr)_minmax(22rem,1.1fr)] @min-[36rem]/card:gap-x-6">
        <div className="@min-[36rem]/card:col-start-1 @min-[36rem]/card:row-span-2 @min-[36rem]/card:row-start-1 @min-[36rem]/card:self-start">
          <ProjectMedia project={project} breakout="upper-left" />
        </div>
        {/* Highest step: emblem, status, title. */}
        <div className={`flex flex-col gap-3 @min-[36rem]/card:col-start-2 @min-[36rem]/card:row-start-1 @min-[36rem]/card:ml-4 ${STEP}`}>
          <CardHeader project={project} motif={SparkMotif} floatStatus />
          <Title project={project} />
        </div>
        {/* Middle step: description (and role). */}
        <div className={`flex flex-col gap-4 @min-[36rem]/card:col-start-2 @min-[36rem]/card:row-start-2 @min-[36rem]/card:max-w-[34rem] ${STEP}`}>
          <Description project={project} />
          <Role project={project} />
        </div>
        {/* Lowest step, lower-left: chips and links. */}
        <div className={`@min-[36rem]/card:col-start-1 @min-[36rem]/card:row-start-3 ${STEP}`}>
          <ChipsAndLinks project={project} />
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Stint: a browser window. Top bar with three dots and an address bar; a small
// decorative status track (Saved → Applied → Interview) above the description;
// the screenshot sits inside the window like the page content.

function StatusTrack({ project }) {
  const steps = project.track ?? [];
  return (
    <div className="hidden flex-wrap items-center gap-1.5 font-mono text-[11px] md:flex" aria-hidden="true">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <span key={step} className="inline-flex items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 ${last ? "" : "border-border text-muted"}`}
              style={last ? { color: project.accent, borderColor: tint(project.accent, 50), backgroundColor: tint(project.accent, 14) } : undefined}
            >
              {step}
            </span>
            {!last && <span className="text-muted/60">→</span>}
          </span>
        );
      })}
    </div>
  );
}

function BrowserFrame({ project, filterState, setHovered }) {
  return (
    <article {...cardProps(project, filterState, setHovered, "relative rounded-xl")}>
      {/* Window bar. On phones it's just the dots (the motif). */}
      <div className="flex h-10 items-center gap-4 rounded-t-[10px] border-b border-border bg-bg/45 px-4" aria-hidden="true">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </span>
        <span className="hidden w-full max-w-xs rounded-md border border-border bg-bg/60 px-3 py-1 font-mono text-xs text-muted md:block">
          {project.address}
        </span>
      </div>
      <div className="@container/card p-5 md:p-6">
        <div className="relative grid grid-cols-1 items-center gap-6 @min-[36rem]/card:grid-cols-[minmax(22rem,1fr)_minmax(12.5rem,1fr)]">
          <div className="@min-[36rem]/card:order-2">
            <ProjectMedia project={project} />
          </div>
          <div className="flex h-full flex-col gap-4 @min-[36rem]/card:max-w-[34rem]">
            <CardHeader project={project} floatStatus />
            <Title project={project} />
            <StatusTrack project={project} />
            <Description project={project} />
            <Role project={project} />
            <ChipsAndLinks project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Universal Console: a game case. A vertical spine label on the outer (left)
// edge, the screenshot inside like cover art, and a disc peeking out of the
// right side. Hovering or focusing the card slides the disc out a little more
// and turns it slowly (globals.css `.disc-turn`); under reduced motion it stays put.

// Opaque (accent mixed into the surface color) so the trail behind it doesn't show through.
function Disc({ accent }) {
  return (
    <svg viewBox="0 0 100 100" className="disc-turn h-full w-full">
      <circle cx="50" cy="50" r="48" fill={`color-mix(in srgb, ${accent} 14%, var(--color-surface))`} stroke={tint(accent, 45)} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={tint(accent, 22)} strokeWidth="1" />
      <circle cx="50" cy="50" r="28" fill="none" stroke={tint(accent, 18)} strokeWidth="1" />
      <path d="M50 8a42 42 0 0 1 36 20" fill="none" stroke={tint(accent, 55)} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="12" fill="var(--color-surface)" stroke={tint(accent, 50)} strokeWidth="1.5" />
      <circle cx="50" cy="50" r="4" fill="var(--color-bg)" />
    </svg>
  );
}

function CaseFrame({ project, filterState, setHovered }) {
  return (
    <div className="case-wrap group/uc relative">
      <div
        className="pointer-events-none absolute right-0 top-1/2 z-0 hidden h-36 w-36 -translate-y-1/2 translate-x-[35%] transition-[translate] duration-500 ease-out md:block motion-safe:group-hover/uc:translate-x-[45%] motion-safe:group-focus-within/uc:translate-x-[45%] motion-reduce:transition-none"
        aria-hidden="true"
      >
        <Disc accent={project.accent} />
      </div>
      <article {...cardProps(project, filterState, setHovered, "relative z-[1] flex rounded-lg")}>
        <div
          className="hidden w-9 shrink-0 items-center justify-center rounded-l-[7px] border-r md:flex"
          style={{ borderColor: tint(project.accent, 30), backgroundColor: tint(project.accent, 8) }}
          aria-hidden="true"
        >
          <span className="rotate-180 font-mono text-[10px] uppercase tracking-[0.35em] [writing-mode:vertical-rl]" style={{ color: project.accent }}>
            {project.title}
          </span>
        </div>
        {/* p-5 (not md:p-6) so the spine doesn't push the case into the stacked layout at 1280px. */}
        <div className="@container/card min-w-0 flex-1 p-5">
          <div className="relative grid grid-cols-1 items-center gap-6 @min-[36rem]/card:grid-cols-[minmax(12.5rem,1fr)_minmax(22rem,1fr)]">
            <ProjectMedia project={project} aspect="cover" />
            <div className="flex h-full flex-col gap-4 @min-[36rem]/card:max-w-[34rem]">
              <CardHeader project={project} motif={DiscMotif} floatStatus />
              <Title project={project} />
              <Description project={project} />
              <Role project={project} />
              <ChipsAndLinks project={project} />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Onboard Odyssey: a quest map. A dotted rose trail links three labeled stops
// (readable content, not decoration); the last stop is highlighted and leads into
// the role text.

function QuestStops({ project }) {
  const stops = project.stops ?? [];
  return (
    <ol className="flex flex-col gap-3 pl-7">
      {stops.map((stop, i) => {
        const last = i === stops.length - 1;
        return (
          <li key={stop} className="relative">
            <span
              className="absolute -left-7 top-[3px] h-[18px] w-[18px] rounded-full border-2"
              style={{ borderColor: project.accent, backgroundColor: last ? project.accent : "var(--color-surface)" }}
              aria-hidden="true"
            />
            {!last && (
              <span
                className="absolute -left-[20px] top-[21px] h-[calc(100%-6px)] border-l-2 border-dotted"
                style={{ borderColor: tint(project.accent, 60) }}
                aria-hidden="true"
              />
            )}
            <span className={`font-mono text-[13px] ${last ? "font-medium" : "text-text/90"}`} style={last ? { color: project.accent } : undefined}>
              {i + 1} · {stop}
            </span>
            {last && project.role && (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                <span className="sr-only">My role: </span>
                {project.role}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function QuestFrame({ project, filterState, setHovered }) {
  return (
    <article {...cardProps(project, filterState, setHovered, "flex h-full flex-col gap-4 rounded-2xl p-6")}>
      <CardHeader project={project} />
      <Title project={project} size="md" />
      <Description project={project} small />
      <QuestStops project={project} />
      <ChipsAndLinks project={project} />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Plain card (Portfolio Site, deliberately quiet: the "you are here" contrast),
// and a plain fallback for any spotlight project without a shape.

function PlainFrame({ project, filterState, setHovered }) {
  return (
    <article {...cardProps(project, filterState, setHovered, "flex h-full flex-col gap-4 rounded-2xl p-6")}>
      <CardHeader project={project} />
      <Title project={project} size="md" />
      <Description project={project} small />
      <Role project={project} />
      <ChipsAndLinks project={project} />
    </article>
  );
}

function PlainSpotlight({ project, filterState, setHovered }) {
  return (
    <article {...cardProps(project, filterState, setHovered, "@container/card rounded-2xl p-5 md:p-6")}>
      <div className="relative grid grid-cols-1 items-center gap-6 @min-[36rem]/card:grid-cols-[minmax(12.5rem,1fr)_minmax(22rem,1fr)]">
        <ProjectMedia project={project} />
        <div className="flex h-full flex-col gap-4 @min-[36rem]/card:max-w-[34rem]">
          <CardHeader project={project} floatStatus />
          <Title project={project} />
          <Description project={project} />
          <Role project={project} />
          <ChipsAndLinks project={project} />
        </div>
      </div>
    </article>
  );
}

const FRAMES = { chart: ChartFrame, browser: BrowserFrame, case: CaseFrame, quest: QuestFrame, plain: PlainFrame };

export default function ProjectFrame({ project, spotlight, ...props }) {
  const Frame = FRAMES[project.frame] ?? (spotlight ? PlainSpotlight : PlainFrame);
  return <Frame project={project} {...props} />;
}
