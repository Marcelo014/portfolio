"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// The page is prerendered at build time, so a server-side `new Date()` would freeze
// at the last deploy's year. This renders `fallback` (the build year) in the static
// HTML and switches to the visitor's current year once it hydrates in the browser.
export default function CurrentYear({ fallback }) {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => fallback
  );
}
