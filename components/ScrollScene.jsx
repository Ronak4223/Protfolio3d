"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ContentBoxes from "./ContentBoxes";
import { BOXES } from "../lib/content";
import { buildTimeline, SCROLL_SCREENS, SMOOTHING } from "../lib/timeline";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // mobile URL-bar show/hide must not re-pin

// Page 2: same scene as the reference /frames page. A normal block after the hero, pinned for 500vh while the 190-frame walk plays (boxes at 25/50/75%).
// `onProgress(p)` receives the smoothed 0-1 progress from ONE GSAP ticker, so boxes and canvas can never drift apart. No React state is touched per frame.
// The Projects section is pulled up one viewport (-mt-[100svh]) so it rises over the last screen of the pin: the walk melts into it with no gap or jump.
export default function ScrollScene({ children, onProgress, loading = 0 }) {
  const root = useRef(null), fade = useRef(null), cue = useRef(null), cb = useRef(onProgress);
  useEffect(() => { cb.current = onProgress; });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tick;
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray("[data-box]", root.current);
      const tl = buildTimeline(gsap, { boxes: BOXES.map((b, i) => ({ ...b, el: els[i] })), fade: fade.current, cue: cue.current, reduced });
      let target = 0, smooth = 0, last = -1;
      tick = (_t, dt) => {
        smooth += reduced ? target - smooth : (target - smooth) * (1 - Math.exp((-SMOOTHING * dt) / 1000));
        if (Math.abs(target - smooth) < 1e-4) smooth = target;
        if (smooth !== last) { last = smooth; tl.progress(smooth); cb.current?.(smooth); }
      };
      ScrollTrigger.create({
        trigger: root.current, start: "top top", end: () => `+=${window.innerHeight * SCROLL_SCREENS}`,
        pin: true, invalidateOnRefresh: true,
        onUpdate: (s) => { target = s.progress; },
        onRefresh: (s) => { target = smooth = s.progress; last = -1; },
      });
      gsap.ticker.add(tick);
    }, root);
    return () => { gsap.ticker.remove(tick); ctx.revert(); };
  }, []);

  return (
    <div className="relative z-[35]">
      <section id="about" ref={root} className="relative h-[100svh] w-full overflow-hidden bg-[#050814]">
        <div className="absolute inset-0">{children}</div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(2,5,16,0.35),transparent_30%,transparent_70%,rgba(2,5,16,0.35))]" />
        <ContentBoxes />
        <div ref={fade} className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[#dcdfff] via-[#dcdfff]/70 to-transparent opacity-0" />
        <p ref={cue} className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-sm text-slate-100/80">Scroll to follow the walk</p>
        <div className={`absolute inset-0 z-30 grid place-items-center bg-[#050814] transition-opacity duration-700 ${loading >= 100 ? "pointer-events-none opacity-0" : "opacity-100"}`}>
          <div className="w-48 text-center">
            <p className="font-display text-xl text-slate-200">Loading the walk</p>
            <div className="mt-4 h-px bg-white/15"><div className="h-px bg-sky-200/80 transition-[width]" style={{ width: `${loading}%` }} /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
