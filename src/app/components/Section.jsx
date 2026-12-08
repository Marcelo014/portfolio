import SectionHeading from "./SectionHeading";

// Section layout. On lg+, the heading (plus optional `aside`, e.g. the mini
// constellation) sits in a narrow left column that sticks while the section's
// content scrolls on the right. Below lg, the heading sits above the content.
// `width` sets the content measure: "reading" (~65ch), "medium", or "full".
// `wide` (Projects): the left edge (and so the heading) lines up exactly with the
// other sections (a centered 72rem box with 1rem padding), while the right side
// extends to a wider, centered 100rem (1600px) box with 2.5rem padding, so only
// the cards and trail use the extra room. The left column widens for the mini
// constellation: 26rem on xl, 32.5rem from 2xl (1536px). At lg it stays 13rem
// because the mini constellation doesn't fit there. Horizontal overflow (the
// Universal Console disc sliding out) is clipped without breaking the sticky column.
const WIDTHS = {
  reading: "max-w-[65ch]",
  medium: "max-w-3xl",
  full: "max-w-none",
};

export default function Section({ id, number, title, width = "medium", aside, wide = false, children, className = "" }) {
  return (
    <section
      id={id}
      className={`w-full py-24 ${
        wide
          ? "overflow-x-clip pl-[max(1rem,calc((100%_-_72rem)/2_+_1rem))] pr-[max(1rem,calc((100%_-_100rem)/2_+_2.5rem))]"
          : "mx-auto max-w-6xl px-4"
      } ${className}`}
    >
      <div
        className={`lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12 ${
          wide ? "xl:grid-cols-[26rem_minmax(0,1fr)] 2xl:grid-cols-[32.5rem_minmax(0,1fr)]" : ""
        }`}
      >
        <div className="mb-10 lg:mb-0 lg:sticky lg:top-24 lg:self-start">
          <SectionHeading number={number} id={`${id}-heading`}>
            {title}
          </SectionHeading>
          {aside}
        </div>
        <div className={`min-w-0 ${WIDTHS[width]}`}>{children}</div>
      </div>
    </section>
  );
}
