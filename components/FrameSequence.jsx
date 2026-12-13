"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { BITMAP_WINDOW, FRAME_COUNT, PORTRAIT_QUERY, framePath, frameForProgress, loadPlan } from "../lib/timeline";

const CONCURRENCY = 6, BITMAP_CONCURRENCY = 3, BEHIND = 12;
const MAX_PIXELS = 3.7e6; // ≈ 2560x1440: the 1280x720 source gains nothing beyond this, and every draw costs per pixel

// Start fetching once the hero has revealed (so 25 MB of frames never compete with the hero's own assets); never wait longer than 12 s.
function afterHero(cb) {
  if (document.documentElement.dataset.heroReady) { cb(); return () => {}; }
  const go = () => { clearTimeout(t); removeEventListener("hero:ready", go); cb(); };
  const t = setTimeout(go, 12000);
  addEventListener("hero:ready", go, { once: true });
  return () => { clearTimeout(t); removeEventListener("hero:ready", go); };
}

// Paints frames to a <canvas>; scroll drives update(p) imperatively (no React state per frame).
//  1. Reference engine: every frame is fetched once and decoded up-front into an <img> and kept, so any frame can always be drawn (exact frame, never "nearest" once loaded).
//  2. Accelerator: a window of ImageBitmaps (decoded off the main thread from the already-fetched bytes) around the current frame, biased in the scroll direction.
//     Drawing a bitmap needs no decode. Outside the window (very fast flings) it falls back to the <img>, i.e. exactly the reference behaviour, never worse.
const FrameSequence = forwardRef(function FrameSequence({ onLoadProgress }, ref) {
  const canvasRef = useRef(null);
  const live = useRef({ p: 0, update: null });
  const [portrait, setPortrait] = useState(null);

  useImperativeHandle(ref, () => ({ update(p) { live.current.p = p; live.current.update?.(p); } }), []);

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT_QUERY);
    const on = () => setPortrait(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (portrait === null) return;
    const c = canvasRef.current, dir = portrait ? "frames-m" : "frames", W = portrait ? BITMAP_WINDOW.phone : BITMAP_WINDOW.desktop;
    const imgs = new Array(FRAME_COUNT), blobs = new Array(FRAME_COUNT), bmps = new Array(FRAME_COUNT), urls = [], bpend = new Set();
    let cancelled = false, idx = frameForProgress(live.current.p), lastIdx = idx, dirn = 1, key = "", ctx = null, active = 0, bactive = 0, loaded = 0, lastPct = -1, next = 0;
    let cancelHero = () => {};
    const { order, coarse } = loadPlan();

    const pick = () => {
      if (bmps[idx]) return { i: idx, src: bmps[idx], w: bmps[idx].width, h: bmps[idx].height };
      if (imgs[idx]) return { i: idx, src: imgs[idx], w: imgs[idx].naturalWidth, h: imgs[idx].naturalHeight };
      for (let d = 1; d < FRAME_COUNT; d++) for (const j of [idx - d, idx + d]) {
        const s = bmps[j] || imgs[j]; if (s) return { i: j, src: s, w: s.width || s.naturalWidth, h: s.height || s.naturalHeight };
      }
      return null;
    };
    const draw = () => {
      if (!c.width) return;
      const n = pick(); if (!n) return;
      const k = `${n.i}:${c.width}x${c.height}`; if (k === key) return; key = k;
      ctx ||= c.getContext("2d", { alpha: false });
      ctx.imageSmoothingQuality = "high";
      const { w: iw, h: ih } = n; let sw = iw, sh = ih, sx = 0, sy = 0;
      if (c.width / c.height > iw / ih) { sh = iw / (c.width / c.height); sy = (ih - sh) / 2; } // cover, centred
      else { sw = ih * (c.width / c.height); sx = (iw - sw) / 2; }
      ctx.drawImage(n.src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    };

    const resize = () => {
      let dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth * dpr, h = c.clientHeight * dpr;
      const px = w * h; if (px > MAX_PIXELS) { const s = Math.sqrt(MAX_PIXELS / px); w *= s; h *= s; }
      c.width = Math.round(w); c.height = Math.round(h);
      key = ""; ctx = null; draw();
    };
    const ro = new ResizeObserver(resize); ro.observe(c); resize();

    // --- bitmap window ---
    const wanted = (i) => i >= idx - (dirn > 0 ? BEHIND : W) && i <= idx + (dirn > 0 ? W : BEHIND);
    const syncWindow = () => {
      for (let i = 0; i < FRAME_COUNT; i++) if (bmps[i] && (i < idx - W - 8 || i > idx + W + 8 || (!wanted(i) && Math.abs(i - idx) > BEHIND + 6))) { bmps[i].close(); bmps[i] = undefined; }
      for (let d = 0; d <= W && bactive < BITMAP_CONCURRENCY; d++) {
        for (const i of d === 0 ? [idx] : [idx + d * dirn, idx - d * dirn]) {
          if (bactive >= BITMAP_CONCURRENCY) break;
          if (i < 0 || i >= FRAME_COUNT || bmps[i] || bpend.has(i) || !blobs[i] || !wanted(i)) continue;
          bpend.add(i); bactive++;
          createImageBitmap(blobs[i]).then((bm) => {
            bpend.delete(i); bactive--;
            if (cancelled || !wanted(i)) bm.close(); else { bmps[i] = bm; if (i === idx) { key = ""; draw(); } }
            syncWindow();
          }, () => { bpend.delete(i); bactive--; });
        }
      }
    };

    // --- loading (reference engine) ---
    const loadOne = (i) => new Promise((res) => {
      fetch(framePath(i, dir)).then((r) => r.blob()).then((blob) => {
        if (cancelled) return res();
        blobs[i] = blob; const url = URL.createObjectURL(blob); urls.push(url);
        const img = new Image(); img.decoding = "async";
        img.onload = async () => { try { await img.decode(); } catch {} if (!cancelled) imgs[i] = img; res(); };
        img.onerror = () => res();
        img.src = url;
      }, () => res());
    });
    const worker = async () => {
      while (!cancelled && next < order.length) {
        await loadOne(order[next++]);
        loaded++; key = ""; draw(); syncWindow();
        const pct = Math.min(100, Math.floor((loaded / coarse) * 100));
        if (pct !== lastPct) { lastPct = pct; onLoadProgress?.(pct); }
      }
    };

    live.current.update = (p) => {
      idx = frameForProgress(p);
      if (idx !== lastIdx) { dirn = idx > lastIdx ? 1 : -1; lastIdx = idx; }
      draw(); syncWindow();
    };
    cancelHero = afterHero(() => { if (!cancelled) for (let k = 0; k < CONCURRENCY; k++) worker(); });
    return () => {
      cancelled = true; cancelHero(); ro.disconnect(); live.current.update = null;
      bmps.forEach((b) => b?.close()); urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [portrait]); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />;
});

export default FrameSequence;
