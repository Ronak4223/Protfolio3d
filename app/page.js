import Smooth from "@/components/Smooth";
import HeroSection from "@/components/HeroSection";
import JourneySection from "@/components/JourneySection";
import ProjectsSection from "@/components/ProjectsSection";
import TechnologiesSection from "@/components/TechnologiesSection";
import ContactSection from "@/components/ContactSection";
export default function Page() {
  return <Smooth><main><HeroSection /><JourneySection /><div id="restore-spacer" aria-hidden="true" /><ProjectsSection /><TechnologiesSection /><ContactSection /></main></Smooth>;
}
