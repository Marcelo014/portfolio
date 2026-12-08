import Link from "next/link";
import ChestReveal from "./components/ChestReveal";
import { ASSETS, assetExists } from "./lib/assets";

export const metadata = { title: "Page not found | Marcelo" };

// Asset slot: if both chest images exist, the closed chest crossfades to the open
// one shortly after load (instantly under reduced motion). Otherwise a simple
// emblem takes the chest's place.
export default function NotFound() {
  const hasChest = assetExists(ASSETS.chestClosed) && assetExists(ASSETS.chestOpen);

  return (
    <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-24 text-center text-text">
      <div className="mb-8">
        {hasChest ? (
          <ChestReveal closedSrc={ASSETS.chestClosed} openSrc={ASSETS.chestOpen} />
        ) : (
          <span className="flex h-24 w-24 items-center justify-center rounded-2xl border border-border bg-surface text-moss" aria-hidden="true">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
            </svg>
          </span>
        )}
      </div>
      <p className="mb-3 font-mono text-sm text-moss">404</p>
      <h1 className="mb-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">This page isn&apos;t here.</h1>
      <p className="mb-8 text-lg text-muted">You found an empty chest.</p>
      <Link
        href="/"
        className="rounded-full bg-moss px-6 py-3 font-medium text-bg transition-colors hover:bg-moss/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        Take the path home
      </Link>
    </main>
  );
}
