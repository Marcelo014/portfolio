import "server-only";
import fs from "node:fs";
import path from "node:path";

// Asset slots: optional files under /public that the site uses only if present.
// Checked on the server (at build time for the prerendered page, per request in
// dev), so a missing file never produces a broken image or an empty box.
// The list of slots and their fallbacks is in CLAUDE.md ("Asset slots").
export const ASSETS = {
  monogram: "/images/monogram.webp",
  monogramFavicon: "/images/monogram-favicon.png",
  ogImage: "/images/og-image.png",
  diorama: "/images/diorama.webp",
  chestClosed: "/images/chest-closed.webp",
  chestOpen: "/images/chest-open.webp",
};

export function assetExists(src) {
  if (!src) return false;
  return fs.existsSync(path.join(process.cwd(), "public", src.replace(/^\/+/, "")));
}
