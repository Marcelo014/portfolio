import { projects } from "../data/projects";
import { assetExists } from "../lib/assets";
import ProjectsView from "./ProjectsView";

// Server half of the Projects section: checks which project screenshots exist in
// /public (so a missing file never renders as a broken image), then hands off to
// the interactive client view.
export default function Projects() {
  const withImages = projects.map((p) => ({ ...p, hasImage: assetExists(p.image) }));
  return <ProjectsView projects={withImages} />;
}
