"use client";
import * as THREE from "three";
import { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, PerformanceMonitor } from "@react-three/drei";

// One model for every device: the 2048px texture is the quality ceiling, so the 315k-tri mesh is plenty.
export const CONFIG = {
  model: "/models/character_hero_medium.glb",
  yaw: 12, pitch: 7, parallax: 5, gap: 2000,
  sleep: { day: [30, 90], night: [20, 60] },
  labels: { head: "Say hi", cat: "Pet the cat", laptop: "Wake the laptop", watch: "Check the time" },
};
const ZONES = {
  head: { p: [-0.07, 0.771, -0.04], r: 0.15, click: "Expr_Excited", hover: "Expr_Smile" },
  watch: { p: [0.021, 0.387, 0.1], r: 0.07, click: "React_Watch", hover: "React_Watch" },
  cat: { p: [0.37, 0.131, -0.05], r: 0.16, click: "React_Cat", hover: "React_Cat" },
  laptop: { p: [-0.39, 0.181, 0.15], r: 0.2, click: "React_Laptop", hover: "React_Laptop" },
  body: { p: [0, 0.45, 0.05], r: 0.45, click: "Expr_Smile" },
};
const FREQ = ["Cat_TailFlick", "Cat_Nuzzle", "Laptop_GlowPulse", "Watch_Flash", "Sigh", "Expr_Smile"];
const RARE = ["Cat_Stretch", "Foot_Tap_R", "Foot_Tap_L", "Foot_Tap_Alternate", "Wink_L", "Head_LookAtLaptop", "Head_LookAtCat", "Laptop_Wake", "Expr_Blush"];
const T14 = Math.tan(THREE.MathUtils.degToRad(14)), D = THREE.MathUtils.degToRad, clamp = THREE.MathUtils.clamp;
const eu = new THREE.Euler(), qt = new THREE.Quaternion(), pv = new THREE.Vector3();

// Caps rendering at ~60 fps. The idle character animation gains nothing from more, but on 120 / 144 Hz screens "always" renders the 336k-triangle skinned mesh every refresh.
// (frameloop "demand" + one invalidate per ~13 ms: 60 Hz screens render every frame exactly as before.)
function FrameCap() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { let raf = 0, last = 0; const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last >= 13) { last = t; invalidate(); } }; raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf); }, [invalidate]);
  return null;
}
function Rig({ active, reduce, revealed, onReady, tip }) {
  const gltf = useGLTF(CONFIG.model);
  const { camera, size, gl } = useThree();
  const root = useRef(), key = useRef(), rim = useRef(), lamp = useRef(), S = useRef({ look: { x: 0, y: 0 }, tgt: { x: 0, y: 0 }, par: 0, cool: {}, frames: 0 }).current;

  useEffect(() => { S.revealed = revealed; if (revealed && S.rdy && !S.introed && !reduce) { S.introed = true; setTimeout(() => S.play?.("Intro", true), 250); } }, [revealed, reduce, S]);
  useEffect(() => { S.vis = active; if (!active && tip.current) tip.current.style.opacity = 0; }, [active, S, tip]);
  // framing: character ≈ 1.2 units tall on desktop (1.6 on narrow screens), always fits the width, feet just inside the bottom edge
  useEffect(() => {
    const a = size.width / size.height, need = a < 0.9 ? 1.6 : 1.2, d = Math.max(need / 2 / T14, 0.54 / (T14 * a)), ly = need / 2 - 0.05;
    camera.position.set(0, ly, d + 0.05); camera.lookAt(0, ly, 0.05); camera.updateProjectionMatrix(); S.d = d;
  }, [size, camera, S]);

  useEffect(() => {
    const scene = gltf.scene, now = () => performance.now();
    scene.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; });
    const mixer = new THREE.AnimationMixer(scene), A = {};
    for (const c of gltf.animations) {
      if (c.name === "Idle") { A.Idle = mixer.clipAction(c); continue; }
      const a = mixer.clipAction(THREE.AnimationUtils.makeClipAdditive(c.clone(), 0, c, 30)); a.blendMode = THREE.AdditiveAnimationBlendMode; A[c.name] = a;
    }
    A.Idle.timeScale = reduce ? 0.4 : 1; A.Idle.play();
    const hour = new Date().getHours();
    Object.assign(S, { mixer, A, head: scene.getObjectByName("Head"), neck: scene.getObjectByName("Neck"), glow: ["Lo", "Mid", "Hi"].map((n) => scene.getObjectByName("Laptop_Glow_" + n)), busy: false, lastEnd: 0, last: "", night: hour >= 20 || hour < 6, bornAt: now(), idleAt: now(), nextEv: now() + 10000, lastRare: now(), stillAt: now(), hover: null, stage: 0, alt: 0, ax: 0, ay: 0, lx: 0, ly: 0, lt: now() });
    const ready = (k, ms) => now() - (S.cool[k] || 0) > ms, stamp = (k) => (S.cool[k] = now());
    let hh = document.getElementById("home").offsetHeight; // cached: reading offsetHeight on every scroll event forces layout
    const play = (name, force = false) => {
      const a = A[name]; if (reduce || !a || !S.vis) return false;
      if (!force && (S.busy || now() - S.lastEnd < CONFIG.gap)) return false;
      S.busy = true; a.reset().setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; a.setEffectiveWeight(1).fadeIn(0.25).play();
      const ms = a.getClip().duration * 1000; setTimeout(() => a.fadeOut(0.25), Math.max(0, ms - 250)); setTimeout(() => { S.busy = false; S.lastEnd = now(); }, ms);
      return true;
    };
    S.play = play;
    const sleep = () => { if (reduce || S.asleep) return; const s = A.Sleeping; s.reset().setLoop(THREE.LoopOnce, 1); s.clampWhenFinished = true; s.setEffectiveWeight(1).fadeIn(0.6).play(); S.asleep = true; };
    const wake = () => { S.idleAt = now(); S.stage = 0; if (!S.asleep) return; S.asleep = false; const s = A.Sleeping; s.fadeOut(0.5); setTimeout(() => s.stop(), 600); play("Expr_Sparkle", true); };
    const purr = (on) => { const a = A.Cat_Purr; if (!a || S.purr === on) return; S.purr = on; if (on) a.reset().setLoop(THREE.LoopRepeat, Infinity).setEffectiveWeight(0.3).fadeIn(0.5).play(); else { a.fadeOut(0.5); setTimeout(() => !S.purr && a.stop(), 600); } };
    window.character = { play: (n) => play(n, true), sleep, wake, setMood: (m) => (S.night = m === "night") };

    const sec = document.getElementById("home"), rs = () => (hh = sec.offsetHeight), at = (p) => { const r = gl.domElement.getBoundingClientRect(); pv.set(...p).project(camera); return [r.left + (pv.x * 0.5 + 0.5) * r.width, r.top + (0.5 - pv.y * 0.5) * r.height, r.height / (2 * S.d * T14)]; };
    const zoneAt = (x, y) => { for (const n in ZONES) { const [sx, sy, k] = at(ZONES[n].p); if (Math.hypot(x - sx, y - sy) <= ZONES[n].r * k) return n; } return null; };
    const inHero = (e) => { const r = sec.getBoundingClientRect(); return e.clientY >= r.top && e.clientY <= r.bottom; };
    const tipOff = () => { tip.current.style.opacity = 0; sec.style.cursor = ""; };

    const move = (e) => {
      wake(); if (reduce || !S.vis) return;
      if (!inHero(e)) { S.tgt = { x: 0, y: 0 }; S.hover = null; purr(false); tipOff(); return; }
      if (!S.hello && play("Hello")) S.hello = true;
      const [hx, hy, k] = at(ZONES.head.p), H = 0.985 * k, d = Math.hypot(e.clientX - hx, e.clientY - hy), str = d <= 1.2 * H ? 1 : Math.max(0.4, 1 - ((d - 1.2 * H) / (3 * H)) * 0.6);
      S.tgt = { x: clamp((e.clientX - hx) / (innerWidth / 2), -1, 1) * str, y: e.pointerType === "touch" ? 0 : clamp(-(e.clientY - hy) / (innerHeight / 2), -1, 1) * str };
      S.par = (e.clientX / innerWidth - 0.5) * 2;
      if (e.pointerType !== "mouse") return;
      const t = now(), sp = (Math.hypot(e.clientX - S.lx, e.clientY - S.ly) / Math.max(1, t - S.lt)) * 1000; S.lx = e.clientX; S.ly = e.clientY; S.lt = t;
      if (Math.hypot(e.clientX - S.ax, e.clientY - S.ay) > 6) { S.ax = e.clientX; S.ay = e.clientY; S.stillAt = t; }
      const z = zoneAt(e.clientX, e.clientY);
      if (sp > 2500 && z && ready("blink", 6000) && play("Blink")) stamp("blink");
      if (z !== S.hover) { S.hover = z; S.hoverAt = t; purr(false); if (z && ZONES[z].hover && ready("z" + z, 8000) && play(ZONES[z].hover)) stamp("z" + z); }
      const lbl = z && CONFIG.labels[z];
      sec.style.cursor = lbl ? "pointer" : ""; tip.current.textContent = lbl || ""; tip.current.style.opacity = lbl ? 1 : 0; tip.current.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
    };
    const click = (e) => {
      if (reduce || !S.vis || !inHero(e)) return;
      const z = zoneAt(e.clientX, e.clientY); if (!z) return;
      if (z === "head" && !ready("hc", 3000)) return; if (z === "head") stamp("hc");
      if (play(ZONES[z].click)) { const r = document.createElement("span"); r.className = "ripple"; r.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }
    };
    const scroll = () => {
      wake(); const y = scrollY, h = hh;
      if (y > h * 0.08 && !S.nod && play("Head_Nod")) S.nod = true;
      if (y > h * 0.6 && !S.bye && play("Goodbye")) S.bye = true;
      if (y < h * 0.1 && S.bye) { S.bye = false; if (ready("hello", 30000) && play("Hello")) stamp("hello"); }
    };
    const hov = (e) => { const t = e.target.closest?.("[data-character-hover]"); if (t && ready("nav", 10000) && play(t.dataset.characterHover)) stamp("nav"); };
    const clk = (e) => { const t = e.target.closest?.("[data-character-click]"); if (t) play(t.dataset.characterClick, true); };
    const ev = (e) => play(e.detail, true);
    const leave = () => { S.tgt = { x: 0, y: 0 }; S.hover = null; purr(false); tipOff(); };
    const tick = () => {
      if (reduce || !S.vis || document.hidden) return;
      const t = now(), idle = (t - S.idleAt) / 1000, [t1, t2] = S.night ? CONFIG.sleep.night : CONFIG.sleep.day;
      if (S.asleep) return;
      if (idle > t2) return sleep();
      if (idle > t1) { if (!S.stage) { S.stage = 1; S.stageAt = t; play("Expr_Yawn", true); } else if (t - S.stageAt > 25000) { S.stageAt = t; S.alt ^= 1; play(S.alt ? "Sigh" : "Expr_Sleepy"); } return; }
      const still = t - S.stillAt;
      if ((S.hover === "head" || S.hover === "body") && still > 1500 && ready("dwell", 20000) && play("Expr_Smile")) stamp("dwell");
      if (S.hover === "head" && still > 4000 && !S.tilted && play("Head_Tilt")) S.tilted = true;
      if (S.hover === "cat" && t - S.hoverAt > 1000) purr(true);
      if (t < S.bornAt + 4000 || t < S.nextEv || S.busy || (S.hover && S.hover !== "body")) return;
      S.nextEv = t + 10000 + Math.random() * 8000;
      const pool = t - S.lastRare > 120000 && Math.random() < 0.2 ? RARE : FREQ; let n; do n = pool[(Math.random() * pool.length) | 0]; while (n === S.last);
      if (play(n)) { S.last = n; if (pool === RARE) S.lastRare = t; }
    };
    const iv = setInterval(tick, 500), idleEv = ["keydown", "pointerdown", "touchstart"];
    addEventListener("pointermove", move, { passive: true }); addEventListener("click", click); addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", rs);
    document.addEventListener("pointerover", hov); document.addEventListener("focusin", hov); document.addEventListener("click", clk); document.documentElement.addEventListener("mouseleave", leave);
    addEventListener("character:play", ev); idleEv.forEach((n) => addEventListener(n, wake, { passive: true }));
    return () => { clearInterval(iv); removeEventListener("pointermove", move); removeEventListener("click", click); removeEventListener("scroll", scroll); removeEventListener("resize", rs); document.removeEventListener("pointerover", hov); document.removeEventListener("focusin", hov); document.removeEventListener("click", clk); document.documentElement.removeEventListener("mouseleave", leave); removeEventListener("character:play", ev); idleEv.forEach((n) => removeEventListener(n, wake)); mixer.stopAllAction(); mixer.uncacheRoot(scene); delete window.character; };
  }, [gltf, reduce, camera, gl, tip, S]);

  useFrame((_, dt) => {
    const s = S; if (!s.mixer) return; dt = Math.min(dt, 0.05); s.mixer.update(dt);
    const k = Math.min(1, dt * 4);
    if (!reduce && s.head) {
      s.look.x += (s.tgt.x - s.look.x) * k; s.look.y += (s.tgt.y - s.look.y) * k;
      s.head.quaternion.multiply(qt.setFromEuler(eu.set(0, s.look.x * D(CONFIG.yaw), s.look.y * D(CONFIG.pitch), "YZX")));
      s.neck.quaternion.multiply(qt.setFromEuler(eu.set(0, s.look.x * D(CONFIG.yaw) * 0.35, s.look.y * D(CONFIG.pitch) * 0.35, "YZX")));
      root.current.rotation.y += (s.par * D(CONFIG.parallax) - root.current.rotation.y) * k;
      key.current.position.x = 2 + s.par * 0.5;
    }
    const g = s.glow.map((m) => m?.morphTargetInfluences?.[0] || 0);
    lamp.current.intensity += (Math.max(g[0] * 0.3, g[1] * 0.6, g[2]) * 5 - lamp.current.intensity) * Math.min(1, dt * 8);
    key.current.intensity += ((s.night ? 1.5 : 2.1) - key.current.intensity) * Math.min(1, dt * 3); rim.current.intensity += ((s.night ? 3.4 : 2.4) - rim.current.intensity) * Math.min(1, dt * 3);
    if (s.nc !== s.night) { s.nc = s.night; key.current.color.set(s.night ? "#d6e2ff" : "#fff0e4"); }
    if (++s.frames === 3) { s.rdy = true; onReady(); }
  });
  return (
    <>
      <group ref={root}><primitive object={gltf.scene} /></group>
      <hemisphereLight args={["#ffffff", "#8a80b8", 0.9]} />
      <directionalLight ref={key} position={[2, 3, 3]} color="#fff0e4" intensity={2.1} />
      <directionalLight ref={rim} position={[-2, 2, -2]} color="#8b7bff" intensity={2.4} />
      <pointLight ref={lamp} position={[-0.39, 0.18, 0.5]} color="#9d8cff" distance={1.6} decay={2} intensity={0} />
    </>
  );
}
class Boundary extends Component { state = { e: 0 }; static getDerivedStateFromError() { return { e: 1 }; } componentDidCatch() { this.props.onError?.(); } render() { return this.state.e ? null : this.props.children; } }

// onReady fires only after the loaded 3D scene has rendered; the poster remains a visual fallback and does not signal model readiness.
export default function InteractiveCharacter({ onReady, revealed, skipIntro = false }) {
  const wrap = useRef(), tip = useRef();
  const [mode, setMode] = useState("load"), [vis, setVis] = useState(true), [hid, setHid] = useState(false), [dpr, setDpr] = useState(1.5), [reduce, setReduce] = useState(false), [webgl, setWebgl] = useState(true);
  useEffect(() => {
    let ok = false; try { const c = document.createElement("canvas"); ok = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch {}
    setWebgl(ok); if (!ok) setMode("poster");
    setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches); setDpr(Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2));
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: "120px 0px" }); io.observe(wrap.current); // while the hero is off-screen the WebGL surface is also taken out of the compositor (visibility: hidden), not just paused
    const vc = () => setHid(document.hidden); document.addEventListener("visibilitychange", vc);
    const t = setTimeout(() => setMode((m) => (m === "load" ? "poster" : m)), Math.max(1500, 7000 - performance.now())); // slow network: show the supplied poster, without treating it as model readiness
    return () => { io.disconnect(); clearTimeout(t); document.removeEventListener("visibilitychange", vc); };
  }, []);
  const active = vis && !hid;
  return (
    <div ref={wrap} className="relative h-full w-full" role="img" aria-label="Anime-style 3D avatar of Ronak sitting with a laptop, a backpack and a sleeping cat">
      {mode === "poster" && !skipIntro && <img src="/posters/poster_1200.webp" srcSet="/posters/poster_600.webp 600w, /posters/poster_1200.webp 1200w" sizes="(max-width:820px) 100vw, 52vw" alt="" className="absolute inset-0 h-full w-full object-contain object-bottom" />}
      {webgl && <Boundary onError={() => setMode("poster")}><Canvas className={`!absolute inset-0 transition-opacity duration-500 ${mode === "poster" || (skipIntro && mode !== "model") ? "opacity-0" : ""}`} style={{ visibility: vis ? "visible" : "hidden" }} frameloop={active ? "demand" : "never"} dpr={[1, dpr]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: THREE.NoToneMapping }} camera={{ fov: 28, near: 0.1, far: 20 }}>
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.25))} />
        {active && <FrameCap />}
        <Suspense fallback={null}><Rig active={active} reduce={reduce} revealed={revealed} onReady={() => { setMode("model"); onReady?.(); }} tip={tip} /></Suspense>
      </Canvas></Boundary>}
      <div ref={tip} aria-hidden className="glass pointer-events-none fixed left-0 top-0 z-50 rounded-full px-3 py-1 text-xs text-white opacity-0 transition-opacity" />
    </div>
  );
}
