// Single source of truth for skills. Read by the Toolbox, both constellations
// (hero + Projects), and the project logo chips. Projects reference skills by `id`
// (see projects.js), so a skill is "used by" a project when its id is in that
// project's `stack`.
//
// - `icon` (optional): logo URL. Skills without one are text-only (Toolbox + chips)
//   and don't appear in the constellations.
// - `invert`: the logo is near-black and needs inverting to read on the dark theme.
// - `dark`: a near-black logo that can't simply be inverted (it has color, or
//   inverting looks wrong). Project chips show it in the sage tone instead.
// - `mask` + `color`: a single-color Simple Icons mark. It's drawn as a CSS mask
//   filled with `color` (the brand color, or the text token when the brand color is
//   near-black and would vanish on the dark background).
// - `implies`: skills a project gets credit for automatically (a Next.js project
//   uses React). They count for filtering and the mini constellation but don't add
//   a chip.

// Pinned devicon release on the npm CDN. The unpinned
// `cdn.jsdelivr.net/gh/devicons/devicon/...` path exceeds jsDelivr's 50 MB repo
// limit and 403s.
const DEVICON = "https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons";

// Pinned Simple Icons release, for brands devicon doesn't have. Exported for the
// text-label chips in projects.js. Phaser and Alpaca aren't in Simple Icons, so
// their chips stay text-only.
export const SIMPLE_ICONS = "https://cdn.jsdelivr.net/npm/simple-icons@16.40.0/icons";

// Recharts has no devicon and its GitHub avatar is a plain white tile, so it gets a
// small generic chart pictogram. An <img> data URI can't read CSS variables, so the
// stroke is the moss token's value (--color-moss in globals.css) written out.
const CHART_ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8fbf6a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16V11M12 16V7M17 16v-3"/><path d="m6 9 5-4 4 3 5-4"/></svg>'
  );

export const skillGroups = [
  {
    category: "Languages",
    items: [
      { id: "java", name: "Java", icon: `${DEVICON}/java/java-original.svg` },
      { id: "javascript", name: "JavaScript", icon: `${DEVICON}/javascript/javascript-original.svg` },
      { id: "cpp", name: "C++", icon: `${DEVICON}/cplusplus/cplusplus-original.svg` },
      { id: "python", name: "Python", icon: `${DEVICON}/python/python-original.svg` },
      { id: "sql", name: "SQL" },
      { id: "html", name: "HTML", icon: `${DEVICON}/html5/html5-original.svg` },
      { id: "css", name: "CSS", icon: `${DEVICON}/css3/css3-original.svg` },
    ],
  },
  {
    category: "Frontend",
    items: [
      { id: "react", name: "React", icon: `${DEVICON}/react/react-original.svg` },
      { id: "nextjs", name: "Next.js", icon: `${DEVICON}/nextjs/nextjs-original.svg`, dark: true, implies: ["react"] },
      { id: "tailwind", name: "Tailwind CSS", icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
      { id: "framer-motion", name: "Framer Motion", icon: `${DEVICON}/motion/motion-original.svg`, dark: true },
      { id: "recharts", name: "Recharts", icon: CHART_ICON },
      { id: "chrome-extensions", name: "Chrome Extensions (MV3)", icon: `${DEVICON}/chrome/chrome-original.svg` },
    ],
  },
  {
    category: "Backend & Data",
    items: [
      { id: "nodejs", name: "Node.js", icon: `${DEVICON}/nodejs/nodejs-original.svg` },
      { id: "express", name: "Express", icon: `${DEVICON}/express/express-original.svg`, invert: true },
      { id: "django", name: "Django", icon: `${DEVICON}/django/django-plain.svg`, invert: true },
      { id: "drf", name: "Django REST Framework", icon: `${DEVICON}/djangorest/djangorest-original.svg`, dark: true },
      { id: "supabase", name: "Supabase", icon: `${DEVICON}/supabase/supabase-original.svg` },
      { id: "postgresql", name: "PostgreSQL", icon: `${DEVICON}/postgresql/postgresql-original.svg` },
    ],
  },
  {
    category: "Desktop",
    items: [{ id: "qt", name: "Qt / QML", icon: `${DEVICON}/qt/qt-original.svg` }],
  },
  {
    category: "Auth & AI",
    items: [
      { id: "clerk", name: "Clerk", icon: `${SIMPLE_ICONS}/clerk.svg`, mask: true, color: "#6C47FF" },
      // Brand color #191919 is near-black, so the mark uses the text token instead.
      { id: "anthropic", name: "Anthropic API", icon: `${SIMPLE_ICONS}/anthropic.svg`, mask: true, color: "var(--color-text)" },
    ],
  },
  {
    category: "Tools",
    items: [
      { id: "git", name: "Git", icon: `${DEVICON}/git/git-original.svg` },
      { id: "github", name: "GitHub", icon: `${DEVICON}/github/github-original.svg`, invert: true },
      { id: "vscode", name: "VS Code", icon: `${DEVICON}/vscode/vscode-original.svg` },
      { id: "intellij", name: "IntelliJ IDEA", icon: `${DEVICON}/intellij/intellij-original.svg` },
      { id: "cmake", name: "CMake", icon: `${DEVICON}/cmake/cmake-original.svg` },
      { id: "vercel", name: "Vercel", icon: `${DEVICON}/vercel/vercel-original.svg`, invert: true },
    ],
  },
];

export const allSkills = skillGroups.flatMap((group) => group.items);

const byId = new Map(allSkills.map((skill) => [skill.id, skill]));
export const getSkill = (id) => byId.get(id);

// Skills that have a logo: the nodes of both constellations.
export const logoSkills = allSkills.filter((skill) => skill.icon);
