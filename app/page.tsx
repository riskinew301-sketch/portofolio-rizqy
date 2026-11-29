import { OpeningHero } from "@/components/sections/OpeningHero";
import { AboutSection } from "@/components/sections/AboutSection";
import { MilestonesSection } from "@/components/sections/MilestonesSection";
import { FeaturedProjectsSection } from "@/components/sections/FeaturedProjectsSection";

export default function HomePage() {
  return (
    <div className="w-full flex flex-col">
      <OpeningHero />
      <AboutSection />
      <MilestonesSection />
      <FeaturedProjectsSection />
    </div>
  );
}
