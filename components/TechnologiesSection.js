import TechCarousel from "./TechCarousel";
import { techs } from "@/data/site";
// One horizontal row only: every technology from the portfolio data is a hanging glass card on a sagging wire; arrows / swipe browse the whole set.
export default function TechnologiesSection() {
  return (
    <section id="skills" className="font-body atmo-skills relative isolate overflow-hidden px-6 pb-12 pt-24 md:px-14 md:pb-14 md:pt-28">
      <div className="mx-auto w-full max-w-[1680px]">
      <p className="eyebrow">My Skills <i /></p>
      <div className="mt-6 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
        <h2 className="t-h1 shrink-0">Technologies<br /><span className="accent-coral">I Work With.</span></h2>
        <div className="max-w-[22rem] shrink-0 pb-2 lg:mb-3">
          <p className="t-lead text-navy/75">Modern tools. Creative minds.<br />A student toolkit that keeps growing.</p>
          <p className="t-lead mt-4 flex items-center gap-3 text-navy/80"><i aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffb6a1,#f08a76_70%)] shadow-[0_0_10px_rgba(240,138,118,.55)]" />Always learning…</p>
        </div>
      </div>
      </div>
      <div className="mt-14 md:mt-16"><TechCarousel items={techs} /></div>
    </section>
  );
}
