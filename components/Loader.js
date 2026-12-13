"use client";
import { useEffect, useRef, useState } from "react";
import { readSaved } from "@/lib/scrollMemory";

// Opening screen. It is server-rendered, so it is on screen from the very first paint (no blank page while JS and the 3D model load), and it leaves as soon as what the
// visitor is actually about to see is ready. Nothing here is timed to look busy: there is no fake percentage (real progress cannot be measured for a streamed model, so the line is
// indeterminate). The Hero path has no timer-based dismissal; the failsafe only applies when restoring to a lower section.
//
// What "ready" means depends on where a reload is restoring to (see lib/scrollMemory.js):
//   Hero (first visit, or reloading at the top)  -> the hero artwork is decoded AND the 3D character has rendered
//   Journey                                       -> the Journey's own first frames have loaded, so its overlay clears behind this loader and there is only ever one loading screen
//   Projects / Skills / Contact                   -> the hero is off screen: only its artwork and the fonts are needed
// Just before it leaves it fires "loader:before-leave" (Smooth puts the visitor back at their saved position, hidden behind the loader) and then "loader:done".
const FAILSAFE_MS = 11000;
const CAT_SRC = "/cat/cat.mp4"; // the same file the Contact card plays (layout.js starts this download on a first visit)
const JOURNEY_OVERLAY = '[class*="050814"][class*="z-30"]'; // Page 2's own loading cover (locked component; observed, never modified)

function waitFor(sec, go) {
  const root = document.documentElement, off = [];
  if (!document.getElementById("home")) { go(); return () => {}; } // a page without the hero (e.g. the 404) has nothing to wait for
  const once = (ev, fn) => { const h = () => { removeEventListener(ev, h); fn(); }; addEventListener(ev, h); off.push(() => removeEventListener(ev, h)); };
  if (sec === "about") {
    let raf = 0;
    const poll = () => { const ov = document.querySelector(JOURNEY_OVERLAY); if (ov && Number.parseFloat(getComputedStyle(ov).opacity) <= 0.01) return go(); raf = requestAnimationFrame(poll); };
    poll(); off.push(() => cancelAnimationFrame(raf));
  } else if (sec === "home") {
    if (root.dataset.heroReady === "1") go(); else once("hero:ready", go);
  } else {
    let bg = root.dataset.heroBg === "1", fonts = false; const check = () => { if (bg && fonts) go(); };
    if (!bg) once("hero:bg", () => { bg = true; check(); });
    (document.fonts?.ready ?? Promise.resolve()).then(() => { fonts = true; check(); });
  }
  return () => off.forEach((f) => f());
}

export default function Loader() {
  const [state, setState] = useState("show"); // show -> leaving -> gone
  const box = useRef(null), catBox = useRef(null), cat = useRef({ release() {} });
  useEffect(() => {
    const root = document.documentElement, el = box.current; let done = false, fail = 0, stop = () => {}; // declared up front: readiness can already be true, which calls leave() synchronously
    if (root.dataset.skipLoader === "1") { root.removeAttribute("data-loading"); setState("gone"); return; }
    let v = null, ramp = 0; // the clip (first visit only)
    function release() { cancelAnimationFrame(ramp); if (!v) return; v.pause(); v.removeAttribute("src"); v.load(); v.remove(); v = null; } // frees the decoder and the download
    cat.current.release = release;
    function hush() { // the page is ready before the meow is over: fade the sound out with the cover instead of cutting it off (the picture keeps playing underneath the fade)
      const m = v; if (!m) return; if (m.paused || m.muted) { m.muted = true; return; } const t0 = performance.now(); // not started yet (autoplay still pending): it will start silent
      const step = () => { const k = 1 - (performance.now() - t0) / 450; try { m.volume = Math.max(0, k); } catch {} if (k > 0 && Math.abs(m.volume - Math.max(0, k)) < 0.05) ramp = requestAnimationFrame(step); else m.muted = true; }; // volume is read-only on iOS: the check turns the fade into a plain mute there
      step();
    }
    const leave = () => {
      if (done) return; done = true; clearTimeout(fail); stop(); hush();
      dispatchEvent(new Event("loader:before-leave")); // the visitor is moved back to their saved position now, while still hidden
      root.removeAttribute("data-loading"); dispatchEvent(new Event("loader:done")); setState("leaving");
    };
    const block = (e) => e.preventDefault(); // wheel / touch must not scroll the page behind it (Lenis is paused separately)
    el.addEventListener("wheel", block, { passive: false }); el.addEventListener("touchmove", block, { passive: false });
    const section = readSaved()?.sec || "home";
    stop = waitFor(section, leave);
    if (!done && section !== "home") fail = setTimeout(leave, Math.max(1500, FAILSAFE_MS - performance.now())); // non-Hero restores retain their failsafe; the initial Hero loader waits for actual readiness
    // First visit of the session: adopt the clip layout.js already started downloading and play it once, from the start, with its own audio. Never when the page is already ready (done),
    // never for reduced motion (the still frame stays), and never twice: there is no loop and the element is released as soon as the cover is gone.
    if (!done && root.dataset.intro === "1" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v = window.__catIntro || null; window.__catIntro = null;
      if (!v) { v = document.createElement("video"); v.setAttribute("playsinline", ""); v.playsInline = true; v.preload = "auto"; v.muted = true; v.src = CAT_SRC; }
      v.setAttribute("aria-hidden", "true"); v.disablePictureInPicture = true; v.disableRemotePlayback = true; v.loop = false;
      v.addEventListener("playing", () => { v.dataset.show = "1"; }, { once: true }); // until its first frame is on screen, the still (same frame) is showing
      v.addEventListener("ended", () => { el.dataset.ended = "1"; }, { once: true });
      catBox.current.appendChild(v);
      v.muted = false; v.volume = 1; // ask for sound; autoplay policies decide
      const p = v.play(); if (p) p.catch(() => { if (!v) return; v.muted = true; return v.play(); }).catch(() => {}); // blocked with sound -> silent; blocked entirely or broken -> the still stays, nothing else happens
    }
    return () => { clearTimeout(fail); stop(); release(); el.removeEventListener("wheel", block); el.removeEventListener("touchmove", block); };
  }, []);
  useEffect(() => { if (state === "gone") cat.current.release(); }, [state]);
  if (state === "gone") return null;
  return (
    <div ref={box} className="ldr font-body" data-state={state} role="status" aria-live="polite" aria-label="Loading portfolio" onTransitionEnd={(e) => { if (e.target === e.currentTarget && state === "leaving") setState("gone"); }}>
      <div className="ldr-stage">
        <div ref={catBox} className="ldr-cat" aria-hidden="true">
          {/* frame 0 of the cat clip: on screen from the first paint; the clip (first visit only) is added on top of it */}
          <img src="/cat/cat-first.webp" alt="" width="640" height="360" decoding="sync" fetchPriority="high" draggable="false" />
        </div>
        <p className="ldr-text">Waking up...</p>
      </div>
    </div>
  );
}
