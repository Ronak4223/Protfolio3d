"use client";
import { useEffect, useRef } from "react";

const PERSP = 1500;

// Spatial loop. Every card is positioned by JS each frame from its x position along the row, in one shared 3D scene (perspective on the track):
// the centre of the row is nearest the viewer, the sides recede and turn toward the centre, heights are staggered and arc gently. Cards fade as they
// approach the screen edges, so they glide in and out instead of being cut off. All copies of a card share the same transform for the same x, so the
// wrap-around is seamless. Hovering never touches this loop (hover effects live on the cards themselves).
//
// Why the ring has to be measured: a row is a ring of `uniq` different projects (5 supplied screenshots). If the ring is narrower than the screen,
// the same project is on screen twice. That is exactly what happened on wide monitors (1920px and up: one visible duplicate per row), and the old 4 copies per
// ring only hid nothing. `fit` finds the smallest card scale for which two copies of one project can never be on screen together (perspective compresses
// the edges, so this is computed with the same projection `place` uses, not guessed), and the cards simply render a little larger on wide screens.
export default function Marquee({ children, dir = "rtl", speed = 100, start = 0, uniq = 3, layer = {}, gate = true }) {
  const wrap = useRef(), track = useRef();
  const { z = 0, y = 0, rx = 0, ry = 0, phase = 0 } = layer;
  useEffect(() => {
    const el = track.current, w = wrap.current, items = [...el.children];
    let cancelled = false;
    // Show the row only once its screenshots are decoded, so cards never pop in half-painted while they scroll into view.
    if (gate) Promise.all([...el.querySelectorAll("img")].map((i) => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))).then(() => { if (!cancelled) el.dataset.ready = "1"; });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { cancelled = true; };
    el.dataset.live = "1";
    let itemW = 0, cardW = 0, total = 0, vw = 0, pos = 0, vis = true, last = 0, raf = 0, ready = false;

    // projected centre / half width of a card whose left edge sits at layout x (same maths as place(); worst-case depth wobble)
    const project = (x, c, half) => {
      const ax = Math.min(Math.abs((x + c / 2 - half) / half), 1.6), zz = z - 100 * Math.pow(ax, 1.5) - 22, sc = PERSP / (PERSP - zz);
      return [half + (x + c / 2 - half) * sc, (c / 2) * sc * 1.12];
    };
    const fits = (p, c) => {
      const half = vw / 2, span = uniq * p;
      for (let x = -span; x < vw + span; x += 6) {
        const [a, ha] = project(x, c, half); if (a + ha <= 0 || a - ha >= vw) continue;
        const [b, hb] = project(x + span, c, half); if (b + hb > 0 && b - hb < vw) return false;
      }
      return true;
    };
    const measure = () => {
      vw = w.clientWidth;
      w.style.setProperty("--mq-s", "1"); // natural size first, then grow only as much as the ring needs
      const p1 = items[0].offsetWidth, c1 = items[0].firstElementChild.offsetWidth;
      let s = 1; while (s < 4 && !fits(p1 * s, c1 * s)) s += 0.02;
      if (s > 1) w.style.setProperty("--mq-s", s.toFixed(3));
      itemW = items[0].offsetWidth; const itemH = items[0].offsetHeight; total = itemW * items.length; cardW = items[0].firstElementChild.offsetWidth;
      const H = itemH + 96 * s; el.style.height = `${H}px`; items.forEach((it) => (it.style.top = `${(H - itemH) / 2}px`));
      if (!ready && itemW) { pos = itemW * uniq * start; ready = true; }
    };
    const place = () => {
      const half = vw / 2;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        let x = dir === "ltr" ? i * itemW + pos : i * itemW - pos;
        x = (((x % total) + total) % total) - itemW;
        const xn = (x + cardW / 2 - half) / half, ax = Math.min(Math.abs(xn), 1.6), j = i % uniq;
        const feat = Math.pow(Math.max(0, 1 - ax / 0.6), 2); // 1 for the window in the middle of the row, easing to 0 by 60% of the way out: the featured window comes forward
        const zz = z - 100 * Math.pow(ax, 1.5) + 46 * feat + Math.sin(j * 1.9 + phase) * 22 * Math.max(0, 1 - 0.85 * Math.min(ax, 1.2)); // depth: centre closest, sides recede, each card a little nearer / further than its neighbours
        const yy = y + Math.sin(j * 2.1 + phase) * 14 + ax * ax * 14;        // staggered heights + gentle arc
        const ryy = ry + Math.max(-1.6, Math.min(1.6, xn)) * 7, rxx = rx + Math.sin(j * 1.3 + phase) * 1.5, rzz = Math.sin(j * 1.7 + phase + 0.6) * 0.9; // one consistent convex arc: sides recede AND face outward, plus a hair of individual tilt
        const sc = PERSP / (PERSP - zz), cx = half + (x + cardW / 2 - half) * sc, hw = (cardW / 2) * sc + 110, off = cx + hw < 0 || cx - hw > vw; // projected position (perspective pulls edge cards inward) + margin for rotation / shadow
        if (off !== it._off) { it._off = off; it.style.visibility = off ? "hidden" : "visible"; } // far off-screen cards leave the compositor
        if (off) continue;
        const zi = Math.round(zz) + 500; if (it._z !== zi) { it._z = zi; it.style.zIndex = zi; } // nearer cards always paint above farther ones (no preserve-3d: it breaks hit-testing)
        const op = 1 - 0.62 * Math.min(1, Math.max(0, (ax - 0.64) / 0.55)); // glide in / out at the screen edges
        if (Math.abs((it._o ?? 1) - op) > 0.012) { it._o = op; it.style.opacity = op.toFixed(2); }
        it.style.transform = `translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,${zz.toFixed(1)}px) rotateX(${rxx.toFixed(2)}deg) rotateY(${ryy.toFixed(2)}deg) rotateZ(${rzz.toFixed(2)}deg)`;
      }
    };
    const loop = (now) => {
      raf = 0; if (!vis) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      pos = (pos + speed * dt) % total; place();
      raf = requestAnimationFrame(loop);
    };
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    measure(); place(); const ro = new ResizeObserver(() => { measure(); place(); }); ro.observe(w);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) go(); }); io.observe(w); go();
    return () => { cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); delete el.dataset.live; el.style.height = ""; w.style.removeProperty("--mq-s"); items.forEach((it) => { it.style.transform = ""; it.style.top = ""; it.style.zIndex = ""; it.style.visibility = ""; it.style.opacity = ""; it._off = it._z = it._o = undefined; }); };
  }, [dir, speed, start, uniq, z, y, rx, ry, phase, gate]);
  return <div ref={wrap} className="mqwrap relative overflow-hidden"><div ref={track} className="mqtrack flex w-max items-center" style={{ minHeight: "calc((min(78vw,max(380px,29vw)) * .5 + 149px) * var(--mq-s,1))" }}>{children}</div> {/* = the height the effect computes (window height + 96px padding), so the section does not grow when the script runs (it caused a 0.145 layout shift) */}</div>;
}
