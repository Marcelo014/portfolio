import { getSkill, SIMPLE_ICONS } from "./skills";

// Project data drives the Projects section, the skill filter and the mini
// constellation. To add a project, append an entry:
// - `spotlight: true` puts it in the large alternating rows; otherwise it goes in
//   the card grid below (an odd last grid card spans the full row, so there's no
//   orphan).
// - `stack`: skill ids from skills.js (these become logo chips and drive filtering),
//   or `{ label: "..." }` for tech that isn't one of my listed skills. A label can
//   carry a Simple Icons mark (`icon`, `mask: true`, `color`); otherwise its chip is
//   text-only.
// - `accent`: a project accent token from globals.css.
// - `emblem`: a key into EMBLEMS in ProjectsView.jsx.
// - `image` (optional): a path under /public. Until the file exists, the image area
//   shows an accent-tinted placeholder with the emblem.
// - `links`: [] plus `privateNote` for a private repo.
// - `frame`: the card's shape (see ProjectFrames.jsx): "chart", "browser", "case",
//   "quest" or "plain". The shape is decoration only; every card shows the same
//   content. "browser" reads `address` and `track`; "quest" reads `stops` (the last
//   stop leads into the role text).
export const projects = [
  {
    id: "meridian",
    title: "Meridian",
    spotlight: true,
    description:
      "Paper trading platform with real-time market data, AI-powered briefings, and an adaptive AI tutor that calibrates to your investing knowledge level.",
    status: "Live",
    stack: ["nextjs", "clerk", "anthropic", { label: "Alpaca" }],
    links: [
      { label: "Live", href: "https://meridian-umber-one.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Marcelo014/meridian" },
    ],
    accent: "var(--color-proj-amber)",
    emblem: "chart",
    image: "/images/projects/meridian.png",
    frame: "chart",
  },
  {
    id: "stint",
    title: "Stint",
    spotlight: true,
    description:
      "Free internship and job application tracker, with a Chrome extension that saves applications to Stint from any job posting.",
    status: "Complete",
    stack: ["nextjs", "supabase", "clerk", "chrome-extensions", "recharts"],
    links: [{ label: "GitHub", href: "https://github.com/Marcelo014/stint" }],
    accent: "var(--color-proj-blue)",
    emblem: "checklist",
    image: "/images/projects/stint.png",
    frame: "browser",
    address: "stint / applications",
    track: ["Saved", "Applied", "Interview"],
  },
  {
    id: "universal-console",
    title: "Universal Console",
    spotlight: true,
    description:
      "Desktop app that reads PS1 and PS2 discs from a computer's disc drive and launches the right emulator to play them seamlessly.",
    role:
      "I helped build disc extraction (auto-detecting PS1/PS2 discs from SYSTEM.CNF and dumping them with redumper) and the game library that matches dumped games against the PCSX2 and DuckStation databases.",
    status: "Team Project",
    stack: ["cpp", "qt", "cmake"],
    links: [{ label: "GitHub", href: "https://github.com/Exodia0715/Universal-Console" }],
    accent: "var(--color-proj-purple)",
    emblem: "disc",
    image: "/images/projects/universal-console.png",
    frame: "case",
  },
  {
    id: "portfolio",
    title: "Portfolio Site",
    description: "The site you're on now. Built using Next.js, Tailwind, Framer Motion, and Resend.",
    status: "Live",
    // Resend's brand color is black, so its mark uses the text token.
    stack: ["nextjs", "tailwind", "framer-motion", { label: "Resend", icon: `${SIMPLE_ICONS}/resend.svg`, mask: true, color: "var(--color-text)" }],
    links: [{ label: "GitHub", href: "https://github.com/Marcelo014/portfolio" }],
    accent: "var(--color-moss)",
    emblem: "code",
    image: "/images/projects/portfolio.png",
    frame: "plain",
  },
  {
    id: "onboard-odyssey",
    title: "Onboard Odyssey",
    description:
      "An interactive onboarding game for new hires: employers upload training documents, an AI pipeline turns them into game challenges, and employees join with a shared access code to play.",
    role:
      "I built the employer-side progress tracking and content review: an API and dashboard view showing each employee's completed challenges, score and last activity, and a review workflow where employers edit training questions and approve modules before employees can play them.",
    status: "Team Project",
    stack: ["django", "drf", "postgresql", { label: "Phaser" }, { label: "Gemini (Google ADK)", icon: `${SIMPLE_ICONS}/googlegemini.svg`, mask: true, color: "#8E75B2" }],
    links: [],
    privateNote: "Private repository",
    accent: "var(--color-proj-rose)",
    emblem: "compass",
    image: "/images/projects/onboard-odyssey.png",
    frame: "quest",
    stops: ["upload docs", "AI builds quests", "my part: review"],
  },
];

// Skill ids a project uses, including implied ones (Next.js -> React). Text-only
// labels are excluded.
export const skillIdsOf = (project) => {
  const ids = project.stack.filter((s) => typeof s === "string");
  return [...new Set(ids.flatMap((id) => [id, ...(getSkill(id)?.implies ?? [])]))];
};

// Chip data for a project's stack: { key, name, icon?, invert?, dark?, mask?, color? }.
export const stackChips = (project) =>
  project.stack.map((entry) => {
    if (typeof entry === "string") {
      const skill = getSkill(entry);
      if (!skill) throw new Error(`Unknown skill id "${entry}" in project "${project.id}"`);
      return { key: skill.id, name: skill.name, icon: skill.icon, invert: skill.invert, dark: skill.dark, mask: skill.mask, color: skill.color };
    }
    return { key: `label:${entry.label}`, name: entry.label, icon: entry.icon, mask: entry.mask, color: entry.color };
  });

export const projectsUsing = (skillId) => projects.filter((p) => skillIdsOf(p).includes(skillId));
