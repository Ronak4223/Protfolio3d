"use client";
import { useEffect, useRef, useState } from "react";
import ProjectCard from "./ProjectCard";
import Marquee from "./Marquee";
import Aurora from "./Aurora";
import { projects } from "@/data/site";
// Two copies of each row's 5 screenshots are all the seamless loop needs (Marquee sizes the cards so one project is never on screen twice). It used to render 4 copies = 40 cards / 40 decoded <img>.
const Row = ({ items, back, near, offset = 0, ...rest }) => (
  <Marquee uniq={items.length} gate={near} {...rest}>
    {[0, 1].flatMap((c) => items.map((p, i) => <div key={`${c}-${i}`} className={`shrink-0 ${c ? "dup" : ""}`} aria-hidden={c ? true : undefined}><ProjectCard p={p} dup={!!c} back={back} tone={(offset + i) % 2 ? "light" : "dark"} eager={near} /></div>))}
  </Marquee>
);
// Pulled up one viewport (-mt-[100svh]) so it waits under the end of the pinned walk and rises over its last screen; the aurora fades in from transparent at the top.
// The two rows (5 + 5 supplied screenshots) are separate floating layers (the back row sits deeper, the front row nearer) moving in opposite directions.
export default function ProjectsSection() {
  // The ten screenshots (~1.1 MB) belong to this section, not to the opening: they are requested only once the section is within ~2 screens of the viewport, so the hero's own
  // assets (artwork, 3D model) and the Journey's frames get the whole connection first. Until then the cards show their gradient placeholder and the rows stay hidden.
  const root = useRef(null), [near, setNear] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "1800px 0px" }); io.observe(root.current); return () => io.disconnect(); }, []);
  return (
    <section id="projects" ref={root} className="font-body relative z-[40] -mt-[100svh] pb-20">
      <Aurora className="mask-top" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[24svh]" style={{ background: "linear-gradient(to bottom,transparent,var(--edge))" }} /> {/* melts the drifting colours into the Skills background so the two sections meet without a seam */}
      <div className="relative mx-auto mb-4 max-w-3xl px-6 pt-[27svh] text-center">
        <span className="glass-light edge t-label relative inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-navy"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-[#5a4fd0]" />My Works</span>
        <h2 className="t-h1 mt-7">My <span className="accent-coral">Projects</span></h2>
        <p className="t-lead mx-auto mt-6 max-w-[36rem] text-navy/70 [text-wrap:balance]">A collection of ideas, creations and digital experiences I’ve built along the way.</p>
      </div>
      <Row items={projects.slice(0, 5)} back near={near} offset={0} dir="ltr" speed={126} start={0.1} layer={{ z: -150, y: -12, rx: 5, ry: 3, phase: 0 }} />
      <Row items={projects.slice(5)} near={near} offset={5} dir="rtl" speed={112} start={0.5} layer={{ z: 30, y: 14, rx: -4, ry: -3, phase: 1.4 }} />
    </section>
  );
}
