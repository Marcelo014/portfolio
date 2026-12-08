// Numbered slash heading: "01 / about me". The number and slash are moss green in
// IBM Plex Mono (decorative, so hidden from screen readers); the title is in the
// display font. Pass `id` so other code can move focus to the heading.
export default function SectionHeading({ number, children, id }) {
  return (
    <h2 id={id} tabIndex={id ? -1 : undefined} className="flex items-baseline gap-3 focus:outline-none">
      <span className="font-mono text-sm text-moss shrink-0" aria-hidden="true">
        {number} /
      </span>
      <span className="font-display text-3xl font-semibold tracking-tight text-text">{children}</span>
    </h2>
  );
}
