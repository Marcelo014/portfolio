import Image from "next/image";
import { ASSETS, assetExists } from "../lib/assets";
import Section from "./Section";

// About: a narrow reading column (~65 characters per line). Asset slot: if
// public/images/diorama.webp exists, it sits beside the text on lg+ and above it on
// phones; otherwise About is text only.
export default function About() {
  const hasDiorama = assetExists(ASSETS.diorama);

  const text = (
    <div className="max-w-[65ch]">
      <div className="flex flex-col gap-5 text-lg leading-relaxed text-muted">
        <p>
          I’m a senior Computer Science student with a strong interest in front-end development and a growing focus on full-stack applications. I enjoy building clean, intuitive user experiences while understanding how everything works behind the scenes. Lately, I’ve been exploring areas like game design and interactive systems, driven by curiosity about how engaging digital experiences are created.
        </p>
        <p>
          My recent projects reflect that range: Meridian, a paper trading platform with real-time market data and an adaptive AI tutor; Stint, a job application tracker with a Chrome extension that saves applications from any job posting; and Universal Console, a team project in C++ and Qt that reads PS1 and PS2 discs and launches them in the right emulator. Overall, I’m motivated by the process of turning ideas into functional, well-designed products.
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-surface p-6">
        <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">Education</h3>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-display text-lg font-semibold text-text">Florida International University</p>
          <p className="font-mono text-xs text-muted">Miami, FL</p>
        </div>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          <li className="flex flex-wrap justify-between gap-x-4">
            <span className="text-text">B.S. Computer Science</span>
            <span className="font-mono text-xs text-muted">Expected Summer 2027</span>
          </li>
          <li className="flex flex-wrap justify-between gap-x-4">
            <span className="text-text">M.S. Computer Science (4+1 program)</span>
            <span className="font-mono text-xs text-muted">Expected Spring 2028</span>
          </li>
        </ul>
        <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
          <span className="font-medium text-lantern">Florida Bright Futures Academic Scholar</span> (highest-level award, 100% tuition)
        </p>
      </div>
    </div>
  );

  return (
    <Section id="about" number="01" title="about me" width={hasDiorama ? "full" : "reading"}>
      {hasDiorama ? (
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          <div className="relative aspect-[4/3] w-full max-w-md lg:order-2 lg:w-80 lg:shrink-0">
            <Image
              src={ASSETS.diorama}
              alt=""
              fill
              sizes="(min-width: 1024px) 320px, 100vw"
              className="object-contain"
            />
          </div>
          {text}
        </div>
      ) : (
        text
      )}
    </Section>
  );
}
