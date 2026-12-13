"use client";
import { useEffect, useRef } from "react";

// The sleeping kitten that lives inside the Contact "Portfolio" card. Everything shown comes from the one supplied clip:
//   cat.mp4          the clip itself, with its original meow  -> waking up (forward)
//   cat-reverse.mp4  the SAME frames in reverse order, no audio track at all -> falling asleep again (browsers cannot reliably play a video backwards: negative playbackRate is
//                    unsupported or stutters in Safari/Firefox, and seeking frame by frame is janky, so the reverse is a real file)
//   cat-first.webp   frame 0 of the clip (16 KB). It is what is on screen until the real video has loaded and painted its first frame, so nothing has to be downloaded at page load.
//
//   sleep --click--> waking (forward, meow once) --ended--> awake --click--> closing (reverse, silent) --ended--> sleep
// Clicks during waking/closing are ignored, so playback can never overlap and the meow can never be doubled (only the forward <video> has audio, and only one plays at a time).
// Loading: nothing at page load. The forward clip starts downloading when the card is about a screen and a half away (or on hover/focus, or on the click itself); the reverse clip
// only after the first wake-up starts, so by the time the visitor clicks again (4 s later) it is there. Save-Data connections skip the proximity preload.
// Leaving the card (scrolling away, or the tab being hidden) puts the kitten back to sleep silently, so coming back to Contact always starts from the sleeping frame.
// Reduced motion: no playback at all; a click swaps between the first frame (asleep) and the last frame (awake) and stays silent.
// The component renders once. All state lives in refs and data-attributes, never in React state.
const FWD = "/cat/cat.mp4", REV = "/cat/cat-reverse.mp4", THUMB = "/cat/cat-first.webp";
const LABEL = {
  sleep: "Sleeping kitten. Press to wake it up.",
  waking: "The kitten is waking up.",
  awake: "Awake kitten. Press to send it back to sleep.",
  closing: "The kitten is falling asleep.",
};

export default function CatCard() {
  const btn = useRef(null), fwd = useRef(null), rev = useRef(null);
  useEffect(() => {
    const b = btn.current, f = fwd.current, r = rev.current, reduce = matchMedia("(prefers-reduced-motion: reduce)");
    r.muted = r.defaultMuted = true; // the reverse file has no audio track at all; this is belt and braces
    let state = "sleep", timer = 0, token = 0; const off = [];
    const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };
    const set = (s) => { state = s; b.dataset.state = s; b.setAttribute("aria-label", LABEL[s]); b.setAttribute("aria-pressed", s === "awake" || s === "waking" ? "true" : "false"); };
    const show = (v, yes) => { if (yes) v.dataset.show = "1"; else delete v.dataset.show; };
    const load = (v, src) => { if (v.getAttribute("src")) return; v.preload = "auto"; v.src = src; v.load(); };
    const reload = (v, src) => { v.removeAttribute("src"); v.load(); load(v, src); }; // a failed download gets one fresh attempt on the next click
    const wait = (v, go, fail) => { // run go() once v can play (immediately if it already can); fail() if it errors or takes too long
      const my = ++token; clearTimeout(timer); if (v.readyState >= 3) return go();
      const ok = () => { clean(); if (my === token) go(); }, bad = () => { clean(); if (my === token) fail(); }, clean = () => { clearTimeout(timer); v.removeEventListener("canplay", ok); v.removeEventListener("error", bad); };
      v.addEventListener("canplay", ok); v.addEventListener("error", bad); timer = setTimeout(bad, 8000);
    };
    const seek = (v, t, go) => { // seek, then go() when the frame is there
      if (Math.abs(v.currentTime - t) < 0.001 && !v.seeking) return go && go();
      if (go) v.addEventListener("seeked", go, { once: true }); v.currentTime = t;
    };
    // everything back to the sleeping frame, silently and at once (used on leaving the card, a failure, or reduced motion)
    const reset = () => {
      token++; clearTimeout(timer); f.pause(); r.pause(); show(r, false);
      if (f.readyState > 0) f.currentTime = 0; if (r.readyState > 0) r.currentTime = 0; delete b.dataset.error; set("sleep");
    };
    const fail = () => { reset(); b.dataset.error = "1"; };

    // the real first frame replaces the thumbnail once it is loaded and has been painted (the thumbnail is the same frame, so nothing visibly changes)
    on(f, "loadeddata", () => requestAnimationFrame(() => requestAnimationFrame(() => { if (f.readyState >= 2) show(f, true); }))); // two frames later, so the first frame has been painted
    on(f, "ended", () => { if (state === "waking") set("awake"); }); // stays on the last frame (browsers keep it on screen)
    on(r, "playing", () => { if (state !== "closing") return; show(r, true); seek(f, 0, null); }, { passive: true }); // the reverse's first frame IS the awake frame, so the hand-over is invisible; the forward clip rewinds under it
    on(r, "ended", () => {
      if (state !== "closing") return;
      const home = () => { show(r, false); r.currentTime = 0; set("sleep"); }; // the forward clip is already waiting on frame 0 underneath
      if (f.seeking) f.addEventListener("seeked", home, { once: true }); else home();
    });

    const wake = () => {
      set("waking"); load(f, FWD);
      if (reduce.matches) return wait(f, () => seek(f, Math.max(0, f.duration - 0.05), () => { show(f, true); if (state === "waking") set("awake"); }), fail);
      wait(f, () => {
        if (state !== "waking") return;
        show(f, true); f.currentTime = 0; f.muted = false; f.volume = 1; // the meow: from the clip itself, once
        const p = f.play(); if (p) p.catch(() => { f.muted = true; return f.play(); }).catch(fail); // a refusal of sound still plays the picture
        load(r, REV); // the reverse starts downloading now, while the 4 s forward clip plays
      }, fail);
    };
    const sleepAgain = () => {
      set("closing");
      if (reduce.matches) return seek(f, 0, () => { if (state === "closing") set("sleep"); });
      load(r, REV);
      wait(r, () => { if (state !== "closing") return; r.currentTime = 0; const p = r.play(); if (p) p.catch(fail); }, () => { // no reverse clip: still return to the first frame rather than get stuck
        reload(r, REV); if (state === "closing") seek(f, 0, () => set("sleep")); // (and the reverse gets a fresh attempt next time)
      });
    };
    const click = () => {
      if (state === "waking" || state === "closing") return; // never overlap
      if (b.dataset.error) { delete b.dataset.error; reload(f, FWD); r.getAttribute("src") && reload(r, REV); }
      if (state === "sleep") wake(); else sleepAgain();
    };
    on(b, "click", click);
    const warm = () => load(f, FWD); // intent: the pointer arrives or the card gets keyboard focus
    on(b, "pointerenter", warm, { passive: true }); on(b, "focus", warm);

    // load the forward clip when the card is near; put the kitten back to sleep when it leaves the screen
    const save = navigator.connection?.saveData;
    const near = save ? null : new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(f, FWD); near.disconnect(); } }, { rootMargin: "150% 0px" });
    near?.observe(b);
    const away = new IntersectionObserver(([e]) => { if (!e.isIntersecting && state !== "sleep") reset(); });
    away.observe(b);
    on(document, "visibilitychange", () => { if (document.hidden && state !== "sleep") reset(); });

    return () => { // listeners, observers, timers, and the media resources themselves
      token++; clearTimeout(timer); near?.disconnect(); away.disconnect(); off.forEach((x) => x());
      for (const v of [f, r]) { v.pause(); v.removeAttribute("src"); v.load(); }
    };
  }, []);

  const media = { className: "ct-cat-m", "aria-hidden": "true", tabIndex: -1, playsInline: true, preload: "none", disablePictureInPicture: true, disableRemotePlayback: true };
  return (
    <button ref={btn} type="button" className="ct-cat" data-state="sleep" aria-pressed="false" aria-label={LABEL.sleep}>
      <img className="ct-cat-m" src={THUMB} alt="" width="640" height="360" loading="lazy" decoding="async" draggable="false" />
      <video ref={fwd} {...media} />
      <video ref={rev} {...media} />
    </button>
  );
}
