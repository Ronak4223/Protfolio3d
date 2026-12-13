"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { restoreScroll } from "@/lib/scrollMemory";
export default function Smooth({ children }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const root = document.documentElement;
    if (root.dataset.scrollBoot === "1") { root.removeAttribute("data-scroll-boot"); root.style.removeProperty("--scroll-boot-gap"); root.style.removeProperty("min-height"); delete window.__portfolioRestoreY; }
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ autoRaf: false });
    const loaderActive = root.dataset.loading === "1" && root.dataset.skipLoader !== "1";
    let tick;
    // the branded loader owns the screen until the hero is ready: keep the smooth scroll paused so nothing scrolls behind it
    const unlock = () => lenis?.start();
    if (lenis && loaderActive) { lenis.stop(); addEventListener("loader:done", unlock); }
    // put the visitor back where they were before the reload, once layout and ScrollTrigger are final and while the loader still covers the page (loader absent: now)
    const restore = (final = true) => { ScrollTrigger.refresh(); restoreScroll(lenis, final); ScrollTrigger.update(); };
    const finalRestore = () => restore(true);
    if (loaderActive) { restore(false); addEventListener("loader:before-leave", finalRestore, { once: true }); } else restore(true);
    if (lenis) { lenis.on("scroll", ScrollTrigger.update); tick = (t) => lenis.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); }
    // #home = top, #about = the start of the walk scene (right below the full-height hero). Computed from the hero's height because the scene itself may be pinned (position: fixed) when a link is clicked.
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute("href"), el = document.querySelector(id); if (!el) return;
      e.preventDefault();
      const to = id === "#home" ? 0 : id === "#about" ? document.getElementById("home").offsetHeight : el.getBoundingClientRect().top + scrollY;
      if (lenis) lenis.scrollTo(to, { duration: 1.6 }); else scrollTo({ top: to });
    };
    document.addEventListener("click", click);
    return () => { removeEventListener("load", refresh); removeEventListener("loader:done", unlock); removeEventListener("loader:before-leave", finalRestore); document.removeEventListener("click", click); if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); } };
  }, []);
  return children;
}
