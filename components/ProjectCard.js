"use client";
import { useEffect, useRef, useState } from "react";
const Gh = () => <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" /></svg>;
// Every card is the same size: a browser-window frame (title bar + 2:1 preview of the supplied screenshot, image only). Tilt is eased in a rAF loop (no CSS-transition jitter).
export default function ProjectCard({ p, dup, back, tone = "light", eager = true }) {
  const el = useRef(), img = useRef(), st = useRef({ rx: 0, ry: 0, lift: 0, sc: 1, tx: 0, ty: 0, tl: 0, ts: 1, hov: false, px: 0, py: 0, raf: 0 }), [broken, setBroken] = useState(!p.image);
  const href = p.live || p.git, tab = dup ? -1 : 0;
  useEffect(() => { const i = img.current; if (eager && i && i.getAttribute("src") && i.complete && i.naturalWidth === 0) setBroken(true); }, [eager]); // (a sourceless <img> also reports complete + width 0: only judge it once it has a src)
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);
  // Hover = an eased tilt/lift/scale on the card itself. It is relative to the card's slot (the loop's wrapper), so it never fights the loop,
  // never pauses it, and keeps tracking the pointer while the card drifts underneath it.
  const step = () => {
    const s = st.current, a = el.current; if (!a) return;
    if (s.hov) {
      const r = a.parentElement.getBoundingClientRect(), cl = (v) => Math.min(0.5, Math.max(-0.5, v));
      s.ty = cl((s.px - r.left) / r.width - 0.5) * 10; s.tx = -cl((s.py - r.top) / r.height - 0.5) * 8; s.tl = 7; s.ts = 1.035;
    } else { s.tx = s.ty = s.tl = 0; s.ts = 1; }
    const now = performance.now(), dt = Math.min(0.05, (now - (s.t || now)) / 1000); s.t = now; const k = 1 - Math.exp(-dt * 7); // time-based easing: identical feel at 60 / 120 / 144 Hz
    s.rx += (s.tx - s.rx) * k; s.ry += (s.ty - s.ry) * k; s.lift += (s.tl - s.lift) * k; s.sc += (s.ts - s.sc) * k;
    a.style.transform = `perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) translate3d(0,${(-s.lift).toFixed(2)}px,0) scale(${s.sc.toFixed(4)})`;
    const im = img.current, z = Math.min(1, Math.max(0, (s.sc - 1) / 0.035)); // preview parallax + a slight zoom, only while hovered / easing (at rest the image is a plain, unpromoted layer: far cheaper to composite 40 cards)
    if (im) im.style.transform = `translate3d(${(s.ry * -1.6).toFixed(1)}px,${(s.rx * 1.6).toFixed(1)}px,0) scale(${(1 + 0.04 * z).toFixed(4)})`;
    if (!s.hov && Math.abs(s.rx) + Math.abs(s.ry) + s.lift < 0.02 && Math.abs(s.sc - 1) < 0.0005) { a.style.transform = ""; if (im) im.style.transform = ""; s.raf = 0; s.t = 0; return; }
    s.raf = requestAnimationFrame(step);
  };
  const run = () => { if (!st.current.raf) st.current.raf = requestAnimationFrame(step); };
  const enter = (e) => { const s = st.current; s.hov = true; s.px = e.clientX; s.py = e.clientY; run(); };
  const move = (e) => { const s = st.current; s.px = e.clientX; s.py = e.clientY; if (!s.hov) { s.hov = true; run(); } };
  const leave = () => { st.current.hov = false; run(); };
  return (
    <article ref={el} onPointerEnter={enter} onPointerMove={move} onPointerLeave={leave} onPointerUp={leave} onPointerCancel={leave} className={`win win-${tone} edge group relative shrink-0 ${back ? "win-back" : ""}`} style={{ touchAction: "pan-y", width: "calc(min(78vw,max(380px,29vw)) * var(--mq-s,1))", marginRight: "calc(min(78vw,max(380px,29vw)) * var(--mq-s,1) * .15)", paddingBottom: "calc(8px * var(--mq-s,1))", borderRadius: "calc(24px * var(--mq-s,1))" }}>
      <div className="win-bar flex items-center" style={{ height: "calc(32px * var(--mq-s,1))", gap: "calc(6px * var(--mq-s,1))", paddingInline: "calc(16px * var(--mq-s,1))" }} aria-hidden="true">{["#ff6b6b", "#ffd45e", "#5ee08a"].map((c) => <i key={c} className="rounded-full" style={{ background: c, width: "calc(10px * var(--mq-s,1))", height: "calc(10px * var(--mq-s,1))" }} />)}</div>
      <div className={`win-shot relative overflow-hidden bg-gradient-to-br ${p.theme}`} style={{ height: "calc((min(39vw,max(190px,14.5vw)) - 3px) * var(--mq-s,1) - 1px)", marginInline: "calc(9px * var(--mq-s,1))", marginTop: "calc(8px * var(--mq-s,1))", borderRadius: "calc(14px * var(--mq-s,1))" }}>
        {!broken && <img ref={img} src={eager ? p.image : undefined} alt={`${p.name} website preview`} loading="eager" decoding="async" fetchPriority="low" draggable={false} onError={() => setBroken(true)} className="h-full w-full object-cover text-transparent" style={{ objectPosition: p.pos || "50% 0%" }} />}
      </div>
      {href && <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} — ${p.live ? "live site" : "GitHub"}`} tabIndex={tab} className="absolute inset-0 z-10 rounded-[inherit]" />}
      {href && <span aria-hidden className="absolute bottom-5 right-5 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-sm text-navy shadow">↗</span>}
      {p.live && p.git && <a href={p.git} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub`} tabIndex={tab} className="absolute bottom-5 left-5 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-navy shadow transition before:absolute before:-inset-1.5 before:content-[''] md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"><Gh /></a>}
    </article>
  );
}
