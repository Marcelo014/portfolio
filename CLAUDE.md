# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev`: dev server at http://localhost:3000
- `npm run build`: production build
- `npm run lint`: ESLint (flat config, `eslint-config-next/core-web-vitals`)

There is no test suite.

## Deployment & environment

Vercel auto-deploys from `main`, so anything pushed to `main` goes live.

The contact form needs `RESEND_API_KEY`, which is set in Vercel and in `.env.local` for local use (`.env*` is gitignored). The Resend client is created inside the `POST` handler in `src/app/api/contact/route.js`, so builds work without the key. The route validates input server-side (empty fields, invalid email, length limits) and has a honeypot field (`website`): if it's filled, it returns a normal success without sending. Mail goes out from Resend's shared `onboarding@resend.dev` sender to a hardcoded inbox.

## Architecture

This is a single-page Next.js 16 App Router site in plain JavaScript (no TypeScript). The `@/*` alias maps to `./src/*`, but the components use relative imports.

- `src/app/page.js` puts the sections in order: Navbar, Hero, About, Experience, Projects, Toolbox, Contact, Footer. Every section except Navbar and Hero is wrapped in `FadeInSection`, a Framer Motion fade-in that runs once. Hero through Toolbox sit inside `SkillFilterProvider` (`SkillFilter.jsx`), which shares the selected skill and the hovered project.
- Sections use `Section.jsx`: a numbered heading ("03 / projects") in a sticky left column on lg+ (above the content below lg) and a content width (`reading`, `medium`, `full`). Projects passes `wide`: its left edge (and heading) lines up with the other sections, while the right side extends to a centered 1600px box, so only the cards and trail use the extra room. Its left column is 26rem on xl and 32.5rem from 2xl, for the mini constellation.
- Project cards live in `ProjectFrames.jsx`: each project's `frame` in `data/projects.js` picks a shape (`chart`, `browser`, `case`, `quest`, `plain`). Shapes are decoration only (aria-hidden); every card has the same content slots. Below md each shape becomes a plain card plus one small motif. Image/text go side by side only when the card's content box is at least 36rem (container query `@container/card`).
- `ProjectTrail.jsx` draws the dotted trail behind the cards from their measured positions (rows marked `data-trail-row` / `data-side` in `ProjectsView.jsx`). It runs in the gutters beside cards and crosses only in the gaps between rows; it draws in on scroll, is static under reduced motion, and is hidden on phones.
- Content lives in `src/app/data/`: `skills.js` (every skill, grouped; `id`, `name`, optional `icon` URL) and `projects.js` (projects; `stack` lists skill ids, or `{ label }` for text-only tech). That one mapping drives the Toolbox, project logo chips, the constellation filter and the mini constellation. Experience entries and the About text are still in their components.
- Navbar links use section anchors (`#about`, `#experience`, `#projects`, `#toolbox`, `#contact`). Each section's `id` has to match its link.

### Global effects (mounted in `layout.js`, not `page.js`)

- `ParticleNetwork.jsx`: despite the name, this is the fixed full-viewport **grid dot pattern** behind the main sections. It draws on demand (scroll/resize/mouse move), not every frame; dots near the cursor glow softly (off under reduced motion). It finds the hero by `id="hero-section"` and skips drawing above the hero's bottom edge, so renaming that id breaks it.
- `main` is `relative z-10` so that page content sits above the `z-0` canvases.

### Hero

`Hero.jsx` is text on the left and the skills constellation (`Constellation.jsx`, variant `hero`) on the right; they stack on phones. Each logo is a focusable button (arrow keys move between them) with a tooltip; selecting one scrolls to Projects and highlights the projects using it, or to the Toolbox if no project does. The same component, variant `mini`, sits in the Projects sticky column (xl+ only: 416×512 below 1536px, 520×640 from there) and lights up the hovered project's stack. The loop pauses off-screen, in hidden tabs and while a logo is hovered. A pause/play button in the hero's corner stops both constellations (state in `SkillFilter.jsx`); it starts paused under reduced motion. Logo URLs are pinned to `devicon@2.18.0` on jsDelivr (the unpinned GitHub path 403s).

### Styling

Tailwind v4 is configured through CSS. There is no `tailwind.config`. Color tokens are defined with `@theme` in `src/app/globals.css` (`bg`, `surface`, `border`, `muted`, `text`, `moss` (primary accent), `lantern` (sparing warm accent), and toned project accents `proj-amber/blue/purple/rose`), so classes like `bg-surface` and `text-moss` work; canvas code reads them via `src/app/lib/tokens.js`. Don't hardcode colors. Fonts come from `next/font/google`: IBM Plex Sans (body, `font-sans`), Space Grotesk (headings, `font-display`) and IBM Plex Mono (`font-mono`, for heading numbers, slashes, chips and small "code" details). The site is dark-only. Hovers are subtle (border color, small lift on cards); the only glows are the faint lantern halo on highlighted constellation logos and the soft cursor glow on the dot grid.

Logos render through `SkillIcon.jsx`: devicon logos as images, Simple Icons marks (pinned `simple-icons@16.40.0` on jsDelivr; `mask: true` in the data) as CSS masks filled with a color. Constellation logos are monochrome sage by default (the `#sage-duotone` SVG filter, mounted once in `page.js`) and turn full color on hover/focus or when highlighted.

## Asset slots

Optional images in `public/images/`. Each is checked with `fs` on the server (`src/app/lib/assets.js`) and the site falls back cleanly when the file is missing:

| Path | Used for | Fallback |
| --- | --- | --- |
| `monogram.webp` | Navbar logo | "M." text |
| `monogram-favicon.png` | Favicon (via `generateMetadata` in `layout.js`) | `src/app/favicon.ico` |
| `og-image.png` (1200×630) | Open Graph and Twitter card image | No social image |
| `diorama.webp` | Beside the About text on lg+, above it on phones | Text only |
| `chest-closed.webp` + `chest-open.webp` | 404 page (`not-found.js`): closed crossfades to open after load (instant under reduced motion) | Compass emblem |
| `projects/<id>.png` | Project screenshots (paths in `data/projects.js`) | Accent placeholder with the project's emblem |

The page is statically prerendered, so after adding a file, rebuild (or restart `npm run dev`) to pick it up.
