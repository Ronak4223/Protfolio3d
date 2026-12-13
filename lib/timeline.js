// Single source of truth for Page 2 (the cinematic walk): same frames, scroll length, smoothing and box timeline as the reference scroll-compare /frames page.
export const FRAME_COUNT = 190;
export const SCROLL_SCREENS = 5; // 500vh of pinned scroll
export const SMOOTHING = 12; // higher = snappier follow of the scroll position (the reference uses 9 on native scroll; Lenis already eases the scroll here, so this layer stays a little lighter)
export const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)"; // phones: use the 576x720 centre-cropped set
// Every frame is fetched, decoded and kept as an <img> (the reference engine; also the guaranteed fallback). On top of that a sliding window of pre-decoded ImageBitmaps
// follows the scroll (more frames ahead in the scroll direction) so drawing never has to decode on the main thread. Bounded memory: ~200 MB desktop, ~75 MB phones.
export const BITMAP_WINDOW = { desktop: 40, phone: 32 }; // frames kept ahead (and 12 behind) in the scroll direction
export const BOX_TIMING = { lead: 0.06, hold: 0.08, out: 0.06 }; // in progress units (0-1)

export const framePath = (i, dir = "frames") => `/${dir}/frame_${String(i + 1).padStart(4, "0")}.webp`;
export const frameForProgress = (p) => Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(p * (FRAME_COUNT - 1))));

// Coarse-to-fine load order so any scroll position has a close frame early.
export function loadPlan() {
  const seen = new Set(), order = [];
  let coarse = 0;
  for (const stride of [32, 8, 4, 2, 1]) {
    for (let i = 0; i < FRAME_COUNT; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i); }
    if (stride === 32 && !seen.has(FRAME_COUNT - 1)) { seen.add(FRAME_COUNT - 1); order.push(FRAME_COUNT - 1); }
    if (stride === 4) coarse = order.length;
  }
  return { order, coarse };
}

// One paused timeline (duration 1) scrubbed by scroll progress -> reverses automatically.
export function buildTimeline(gsap, { boxes, fade, cue, reduced }) {
  const { lead, hold, out } = BOX_TIMING;
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  tl.to(cue, { opacity: 0, duration: 0.04, ease: "none" }, 0.01);
  boxes.forEach(({ el, at, side }) => {
    const dir = side === "left" ? -1 : 1;
    tl.fromTo(el,
      reduced ? { opacity: 0 } : { opacity: 0, x: dir * 48, y: 24, scale: 0.96 },
      { opacity: 1, ...(reduced ? {} : { x: 0, y: 0, scale: 1 }), duration: lead }, at - lead);
    tl.to(el, { opacity: 0, ...(reduced ? {} : { y: -20, scale: 0.98 }), duration: out, ease: "power2.in" }, at + hold);
  });
  tl.to(fade, { opacity: 1, duration: 0.1, ease: "none" }, 0.9); // melt into the next section (Projects)
  tl.set({}, {}, 1); // pad timeline to exactly 1
  return tl;
}
