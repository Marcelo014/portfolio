import Image from "next/image";

// One skill logo, in one of three tones:
// - "color": the real logo (chips, highlighted constellation nodes).
// - "mono": muted sage. Multicolor logos go through the #sage-duotone SVG filter
//   (SageDuotoneFilter), which maps dark parts to a darker sage and light parts to
//   the muted token, so near-black logos stay visible. Simple Icons marks are CSS
//   masks, so they're just filled with the muted token.
// - "mono-light": inverted, then sage, so near-black logos come out light (chips).
// - "mono-hover": mono, turning full color while the nearest `.group` ancestor is
//   hovered or keyboard-focused (constellation nodes).
//
// Logos flagged `dark` in skills.js (near-black marks) never show their real
// colors, which would vanish on the dark background: their "full color" state is
// the #text-light filter instead (dark parts become the text token #e6efe8, light
// parts go dark, so details like the N in Next.js survive).
//
// Every class is written out literally below so Tailwind can find it.
const IMG_TONE = {
  color: { plain: "", invert: "[filter:invert(1)]", dark: "[filter:url(#text-light)]" },
  mono: { plain: "[filter:url(#sage-duotone)]", invert: "[filter:url(#sage-duotone)]", dark: "[filter:url(#sage-duotone)]" },
  "mono-light": {
    plain: "[filter:invert(1)_url(#sage-duotone)]",
    invert: "[filter:url(#sage-duotone)]",
    dark: "[filter:invert(1)_url(#sage-duotone)]",
  },
  "mono-hover": {
    plain: "[filter:url(#sage-duotone)] group-hover:[filter:none] group-focus-visible:[filter:none]",
    invert: "[filter:url(#sage-duotone)] group-hover:[filter:invert(1)] group-focus-visible:[filter:invert(1)]",
    dark: "[filter:url(#sage-duotone)] group-hover:[filter:url(#text-light)] group-focus-visible:[filter:url(#text-light)]",
  },
};
const MASK_TONE = {
  color: "bg-(--brand)",
  mono: "bg-muted",
  "mono-light": "bg-muted",
  "mono-hover": "bg-muted group-hover:bg-(--brand) group-focus-visible:bg-(--brand)",
};

export default function SkillIcon({ icon, invert, dark, mask, color, tone = "color", size, imgRef, eager = false, className = "" }) {
  if (mask) {
    return (
      <span className={`relative inline-block ${className}`}>
        <span
          aria-hidden="true"
          className={`absolute inset-0 transition-colors duration-200 motion-reduce:transition-none ${MASK_TONE[tone]}`}
          style={{
            "--brand": color,
            maskImage: `url("${icon}")`,
            WebkitMaskImage: `url("${icon}")`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
        {/* Invisible copy of the file so the constellation can tell whether it loaded. */}
        {imgRef && (
          <Image ref={imgRef} src={icon} alt="" width={size} height={size} unoptimized loading={eager ? "eager" : "lazy"} className="absolute inset-0 h-full w-full opacity-0" />
        )}
      </span>
    );
  }
  return (
    <Image
      ref={imgRef}
      src={icon}
      alt=""
      width={size}
      height={size}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={`object-contain ${IMG_TONE[tone][invert ? "invert" : dark ? "dark" : "plain"]} ${className}`}
    />
  );
}

// The SVG filters behind the "mono" tones (#sage-duotone) and the dark logos
// full-color state (#text-light). Render once per page.
export function SageDuotoneFilter() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute h-0 w-0 overflow-hidden">
      <filter id="sage-duotone" colorInterpolationFilters="sRGB">
        {/* To luminance, alpha kept. */}
        <feColorMatrix
          type="matrix"
          values="0.2126 0.7152 0.0722 0 0
                  0.2126 0.7152 0.0722 0 0
                  0.2126 0.7152 0.0722 0 0
                  0 0 0 1 0"
        />
        {/* Black -> #5a7062, white -> #93a89a (the muted token). */}
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.353 0.576" />
          <feFuncG type="table" tableValues="0.439 0.659" />
          <feFuncB type="table" tableValues="0.384 0.604" />
        </feComponentTransfer>
      </filter>
      <filter id="text-light" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.2126 0.7152 0.0722 0 0
                  0.2126 0.7152 0.0722 0 0
                  0.2126 0.7152 0.0722 0 0
                  0 0 0 1 0"
        />
        {/* Black -> #e6efe8 (the text token), white -> #0b1114 (the bg token). */}
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.902 0.043" />
          <feFuncG type="table" tableValues="0.937 0.067" />
          <feFuncB type="table" tableValues="0.910 0.078" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
