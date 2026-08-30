import { Hero } from "../sections/home/hero";
import { ToolsGrid } from "../sections/home/tools-grid";
import { AboutSuite } from "../sections/home/about-suite";
import { Testimonials } from "../sections/home/testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ToolsGrid />
      <AboutSuite />
      <Testimonials />
    </>
  );
}
