import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Toolbox from "./components/Toolbox";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FadeInSection from "./components/FadeInSection";
import { SkillFilterProvider } from "./components/SkillFilter";
import { SageDuotoneFilter } from "./components/SkillIcon";
import { ASSETS, assetExists } from "./lib/assets";

export default function Home() {
  return (
    <main className="relative z-10 min-h-screen text-text">
      <SageDuotoneFilter />
      <Navbar monogramSrc={assetExists(ASSETS.monogram) ? ASSETS.monogram : null} />
      {/* Shared skill-filter state: hero constellation -> Projects / Toolbox. */}
      <SkillFilterProvider>
        <Hero />
        <FadeInSection><About /></FadeInSection>
        <FadeInSection><Experience /></FadeInSection>
        <FadeInSection><Projects /></FadeInSection>
        <FadeInSection><Toolbox /></FadeInSection>
      </SkillFilterProvider>
      <FadeInSection><Contact /></FadeInSection>
      <FadeInSection><Footer /></FadeInSection>
    </main>
  );
}
