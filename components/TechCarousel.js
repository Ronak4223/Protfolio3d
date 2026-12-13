"use client";
import { useEffect, useRef, useState } from "react";
import TechnologyCard from "./TechnologyCard";
import HangClip, { ClipDefs } from "./HangClip";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REST = [-0.011, 0.008, -0.006, 0.013, -0.009]; // resting angle (rad, <= 0.75°): cards hang a hair off true, like hand-hung ones, and then stay put
const K = 64, C = 13; // carousel spring (ζ≈0.81: a hint of overshoot, settles in ~0.6 s)
const SW = 0.00045, AX_MAX = 6000; // how strongly (and at most how hard) carousel acceleration swings the hanging cards: a long arrow jump must sway them gently, not fling them

// One row of hanging cards on a sagging cable. Everything physical is one rAF loop that runs only while something is moving (never while idle):
//  - the carousel position follows a damped spring (arrows / swipe / wheel / keys); cards ride the cable (their height follows the curve at their x),
//  - every card is a small pendulum hanging from its clip: carousel acceleration (or a touch / hover impulse) swings it, then it settles back to rest,
//  - hover = lift + tilt toward the pointer + depth + a glare that follows the pointer, all on springs. Nothing moves while the section is idle.
export default function TechCarousel({ items }) {
  const stage = useRef(), paths = useRef([]), anc1 = useRef(), anc2 = useRef(), wraps = useRef([]), lifts = useRef([]), hooks = useRef([]), api = useRef({});
  const [nav, setNav] = useState({ prev: false, next: true, show: true });

  useEffect(() => {
    const el = stage.current, N = items.length, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = { W: 0, cw: 248, gap: 28, n: 5, padL: 0, pitch: 276, kMax: 0, maxOff: 0, y0: 18, sag: 60, step: 5, x1: 22, x2: 0 };
    const S = { off: 0, vel: 0, target: 0, drag: null, raf: 0, last: 0, navKey: "" };
    const cards = Array.from({ length: N }, (_, i) => { const rest = REST[i % REST.length]; return { th: rest, thv: 0, rest, wn: 5.8 + 0.55 * Math.sin(i * 1.7), lift: 0, liftv: 0, rx: 0, ry: 0, sc: 1, hov: false, px: 0.5, py: 0.5, hid: null }; });

    const syncNav = () => {
      const k = `${S.target > 0.5}|${S.target < g.maxOff - 0.5}|${g.maxOff > 1}`;
      if (k !== S.navKey) { S.navKey = k; setNav({ prev: S.target > 0.5, next: S.target < g.maxOff - 0.5, show: g.maxOff > 1 }); }
    };
    const setTarget = (v) => { S.target = clamp(v, 0, g.maxOff); syncNav(); kick(); };

    const wireY = (x) => { const t = clamp((x - g.x1) / (g.x2 - g.x1), 0, 1); return g.y0 + 4 * g.sag * t * (1 - t); };
    const wireSlope = (x) => { const t = clamp((x - g.x1) / (g.x2 - g.x1), 0, 1); return (4 * g.sag * (1 - 2 * t)) / (g.x2 - g.x1); };

    const measure = () => {
      const keep = g.pitch ? Math.round(S.target / g.pitch) : 0, wide = innerWidth >= 768;
      g.W = el.clientWidth; g.cw = wide ? 248 : 208; g.gap = wide ? 28 : 18; g.pitch = g.cw + g.gap;
      g.n = clamp(Math.floor((g.W - 48 + g.gap) / g.pitch), 1, N); g.step = g.n < 2 ? 1 : g.n;
      g.padL = (g.W - (g.n * g.pitch - g.gap)) / 2; g.kMax = N - g.n; g.maxOff = g.kMax * g.pitch;
      g.sag = Math.min(72, g.W * 0.055); g.x1 = clamp(g.W * 0.016, 14, 26); g.x2 = g.W - g.x1;
      const d = `M${g.x1} ${g.y0} Q${g.W / 2} ${g.y0 + 2 * g.sag} ${g.x2} ${g.y0}`;
      paths.current.forEach((p) => p?.setAttribute("d", d));
      anc1.current?.setAttribute("transform", `translate(${g.x1} ${g.y0})`); anc2.current?.setAttribute("transform", `translate(${g.x2} ${g.y0})`);
      S.target = clamp(keep * g.pitch, 0, g.maxOff); S.off = clamp(S.off, -g.pitch, g.maxOff + g.pitch);
      syncNav(); place(); kick();
    };

    const place = () => {
      const { W, cw, pitch, padL } = g;
      for (let i = 0; i < N; i++) {
        const c = cards[i], w = wraps.current[i], l = lifts.current[i]; if (!w) continue;
        const x = padL + i * pitch - S.off;
        const hid = x < -cw * 1.4 || x > W + cw * 0.4; // far off-screen cards leave the compositor entirely
        if (hid !== c.hid) { c.hid = hid; w.style.visibility = hid ? "hidden" : "visible"; }
        if (hid) continue;
        const cx = x + cw / 2, yw = wireY(cx);
        w.style.transform = `translate3d(${x.toFixed(1)}px,${(yw + 14).toFixed(1)}px,0) rotate(${c.th.toFixed(4)}rad)`;
        // the ring keeps lying along the cable: it turns by (cable slope - card swing), so only the card swings, not the hardware's grip on the cable
        const h = hooks.current[i]; if (h) h.style.transform = `rotate(${(Math.atan(wireSlope(cx)) - c.th).toFixed(4)}rad)`;
        l.style.transform = c.hov || c.lift || c.rx || c.ry || c.sc !== 1 ? `perspective(760px) translate3d(0,${c.lift.toFixed(2)}px,${(-c.lift * 2.4).toFixed(1)}px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) scale(${c.sc.toFixed(4)})` : "";
      }
    };

    const step = (now) => {
      S.raf = 0;
      const dt = Math.min(0.034, (now - S.last) / 1000 || 0.016); S.last = now;
      const v0 = S.vel;
      if (reduce) { S.off = S.target; S.vel = 0; }
      else if (S.drag) { S.vel = S.drag.moved && now - S.drag.lastT < 70 ? S.drag.vel : S.vel * 0.8; }
      else { S.vel += (K * (S.target - S.off) - C * S.vel) * dt; S.off += S.vel * dt; }
      const ax = reduce ? 0 : clamp((S.vel - v0) / dt, -AX_MAX, AX_MAX);
      let energy = Math.abs(S.vel) + Math.abs(S.target - S.off) * 4;
      const k = 1 - Math.exp(-dt * 10);
      for (let i = 0; i < N; i++) {
        const c = cards[i];
        if (reduce) { c.th = c.rest; c.thv = 0; } else {
          c.thv += (-c.wn * c.wn * (c.th - c.rest) - 2 * 0.3 * c.wn * c.thv - SW * ax) * dt; c.th = clamp(c.th + c.thv * dt, -0.3, 0.3);
          if (Math.abs(c.th - c.rest) < 0.0004 && Math.abs(c.thv) < 0.004 && Math.abs(ax) < 1) { c.th = c.rest; c.thv = 0; }
        }
        const lt = c.hov ? -12 : 0;
        c.liftv += (220 * (lt - c.lift) - 19 * c.liftv) * dt; c.lift += c.liftv * dt;
        c.rx += ((c.hov && !reduce ? -(c.py - 0.5) * 12 : 0) - c.rx) * k; c.ry += ((c.hov && !reduce ? (c.px - 0.5) * 14 : 0) - c.ry) * k; c.sc += ((c.hov ? 1.035 : 1) - c.sc) * k;
        if (!c.hov && Math.abs(c.lift) < 0.03 && Math.abs(c.liftv) < 0.3) { c.lift = c.liftv = 0; if (Math.abs(c.rx) + Math.abs(c.ry) < 0.02) c.rx = c.ry = 0; if (Math.abs(c.sc - 1) < 0.0006) c.sc = 1; }
        energy += Math.abs(c.th - c.rest) * 60 + Math.abs(c.thv) * 20 + Math.abs(c.lift) + Math.abs(c.rx) + Math.abs(c.ry) + Math.abs(c.sc - 1) * 50 + (c.hov ? 1 : 0);
      }
      if (!S.drag && Math.abs(S.target - S.off) < 0.05 && Math.abs(S.vel) < 0.5) { S.off = S.target; S.vel = 0; }
      place();
      if (energy > 0.012 || S.drag) S.raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!S.raf) { S.last = performance.now(); S.raf = requestAnimationFrame(step); } };

    // hover (mouse / pen only: touch gets the tap swing below, never a sticky hover)
    const glare = (i, c) => { const l = lifts.current[i]; l.style.setProperty("--gx", `${(c.px * 100).toFixed(0)}%`); l.style.setProperty("--gy", `${(c.py * 100).toFixed(0)}%`); };
    api.current.enter = (i, e) => { if (e.pointerType === "touch" || S.drag) return; const c = cards[i]; c.hov = true; c.py = 0.3; const r = e.currentTarget.getBoundingClientRect(); c.px = (e.clientX - r.left) / r.width; if (!reduce) c.thv += (c.px < 0.5 ? -1 : 1) * 0.55; glare(i, c); wraps.current[i].style.zIndex = 5; kick(); };
    api.current.move = (i, e) => { const c = cards[i]; if (!c.hov || e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(); c.px = clamp((e.clientX - r.left) / r.width, 0, 1); c.py = clamp((e.clientY - r.top) / r.height, 0, 1); glare(i, c); kick(); };
    api.current.leave = (i) => { const c = cards[i]; if (!c.hov) return; c.hov = false; wraps.current[i].style.zIndex = 1; kick(); };
    // a tap on touch: one small swing and a bounce, then it settles (hover does not exist on touch screens)
    const poke = (i, px) => { const c = cards[i]; if (reduce) return; c.thv += (px < 0.5 ? 1 : -1) * 0.45; c.liftv -= 70; kick(); };

    // arrows / swipe / wheel / keys
    const page = (dir, n) => setTarget((Math.round(S.target / g.pitch) + dir * n) * g.pitch);
    api.current.go = (dir) => page(dir, g.step);
    const down = (e) => { if (e.button > 0) return; const t = e.target.closest?.("[data-i]"); S.drag = { x: e.clientX, off: S.off, id: e.pointerId, lastX: e.clientX, lastT: performance.now(), vel: 0, moved: false, idx: t ? +t.dataset.i : -1, t: e.pointerType }; };
    const move = (e) => {
      const d = S.drag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x;
      if (!d.moved) { if (Math.abs(dx) < 5) return; d.moved = true; el.setPointerCapture?.(e.pointerId); cards.forEach((c, i) => { if (c.hov) api.current.leave(i); }); }
      S.off = clamp(d.off - dx, -g.pitch * 0.4, g.maxOff + g.pitch * 0.4);
      const now = performance.now(), dt = (now - d.lastT) / 1000; if (dt > 0.001) d.vel = d.vel * 0.55 + ((-(e.clientX - d.lastX)) / dt) * 0.45;
      d.lastX = e.clientX; d.lastT = now; kick();
    };
    const up = (e) => {
      const d = S.drag; if (!d || e.pointerId !== d.id) return; S.drag = null;
      if (d.moved) { S.vel = clamp(d.vel, -2600, 2600); setTarget(clamp(Math.round((S.off + S.vel * 0.2) / g.pitch), 0, g.kMax) * g.pitch); }
      else if (d.idx >= 0 && d.t !== "mouse" && e.type === "pointerup") { const r = wraps.current[d.idx].getBoundingClientRect(); poke(d.idx, (e.clientX - r.left) / r.width); }
      el.releasePointerCapture?.(e.pointerId);
    };
    // a trackpad / tilt-wheel swipe scrolls the row; plain vertical wheel is left alone so the page keeps scrolling
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2 || g.maxOff <= 1) return;
      e.preventDefault(); e.stopPropagation(); S.target = clamp(S.target + e.deltaX * (e.deltaMode === 1 ? 32 : 1), 0, g.maxOff); syncNav(); kick();
    };
    const key = (e) => { if (e.key === "ArrowRight") { e.preventDefault(); page(1, 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); page(-1, 1); } else if (e.key === "Home") { e.preventDefault(); setTarget(0); } else if (e.key === "End") { e.preventDefault(); setTarget(g.maxOff); } };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false }); el.addEventListener("keydown", key);

    const ro = new ResizeObserver(measure); ro.observe(el); measure();
    return () => { cancelAnimationFrame(S.raf); ro.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("wheel", wheel); el.removeEventListener("keydown", key); };
  }, [items]);

  const Chev = ({ d }) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  return (
    <div className="relative -mx-6 md:-mx-14" role="region" aria-roledescription="carousel" aria-label="Technologies">
      <ClipDefs />
      <div ref={stage} tabIndex={0} aria-label="Technology cards. Drag, swipe, use the arrow keys or the buttons below to browse." className="relative h-[16.5rem] cursor-grab select-none rounded-3xl outline-offset-[-6px] active:cursor-grabbing md:h-[21.75rem]" style={{ touchAction: "pan-y" }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {/* the cable: soft shadow, a dark twisted core, a lit upper edge */}
          <path ref={(n) => (paths.current[0] = n)} fill="none" stroke="rgba(30,32,112,.26)" strokeWidth="7" strokeLinecap="round" transform="translate(0 14)" filter="url(#hc-soft)" />
          <path ref={(n) => (paths.current[1] = n)} fill="none" stroke="#242b6c" strokeWidth="4.6" strokeLinecap="round" />
          <path ref={(n) => (paths.current[2] = n)} fill="none" stroke="rgba(200,206,255,.3)" strokeWidth="4.4" strokeLinecap="butt" strokeDasharray="1.6 5" />
          <path ref={(n) => (paths.current[3] = n)} fill="none" stroke="rgba(255,255,255,.72)" strokeWidth="1.2" strokeLinecap="round" transform="translate(0 -1.3)" />
          {[anc1, anc2].map((r, i) => (
            <g key={i} ref={r}>
              <ellipse cx="1.5" cy="3" rx="12.5" ry="12" fill="rgba(30,32,112,.2)" filter="url(#hc-soft)" />
              <circle r="12" fill="url(#hc-plate)" stroke="#2c3166" strokeWidth="1.2" />
              <circle r="8.6" fill="none" stroke="rgba(255,255,255,.65)" strokeWidth="1" />
              <circle r="4.8" fill="url(#hc-steel)" stroke="#1d2260" strokeWidth="1" />
              <path d="M-2.7 0h5.4" stroke="#1d2260" strokeWidth="1.3" strokeLinecap="round" transform="rotate(35)" />
              <path d="M-8.6 -5.2A10 10 0 0 1 3.4 -9.4" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          ))}
        </svg>
        {items.map((t, i) => (
          <div key={t.name} ref={(n) => (wraps.current[i] = n)} data-i={i} onPointerEnter={(e) => api.current.enter?.(i, e)} onPointerMove={(e) => api.current.move?.(i, e)} onPointerLeave={() => api.current.leave?.(i)}
            className="thang invisible absolute left-0 top-0 w-[208px] md:w-[248px]" style={{ transformOrigin: "50% -14px", willChange: "transform" }}>
            <div ref={(n) => (lifts.current[i] = n)} className="relative">
              <TechnologyCard t={t} tint={i % 3} />
              <HangClip hookRef={(n) => (hooks.current[i] = n)} />
            </div>
          </div>
        ))}
      </div>
      {nav.show && (
        <div className="mt-1 flex items-center justify-center gap-3.5">
          <button type="button" data-dir="prev" className="tech-arrow" disabled={!nav.prev} onClick={() => api.current.go?.(-1)} aria-label="Previous technologies"><Chev d="M15 5l-7 7 7 7" /></button>
          <button type="button" data-dir="next" className="tech-arrow" disabled={!nav.next} onClick={() => api.current.go?.(1)} aria-label="Next technologies"><Chev d="M9 5l7 7-7 7" /></button>
        </div>
      )}
    </div>
  );
}
