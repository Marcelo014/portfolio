"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const OPEN_DELAY_MS = 600;

// 404 chest: starts closed, then crossfades to open shortly after load. Under
// prefers-reduced-motion it shows the open chest right away (no fade).
export default function ChestReveal({ closedSrc, openSrc }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setOpen(true));
      return () => cancelAnimationFrame(id);
    }
    const id = setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  const layer = "absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-out motion-reduce:transition-none";

  return (
    <div className="relative h-40 w-40 sm:h-48 sm:w-48" role="img" aria-label="A treasure chest that opens to reveal it's empty">
      <Image src={closedSrc} alt="" fill sizes="192px" priority className={`${layer} ${open ? "opacity-0" : "opacity-100"}`} />
      <Image src={openSrc} alt="" fill sizes="192px" priority className={`${layer} ${open ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
