"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import Navbar from "./Navbar";
const InteractiveCharacter = dynamic(() => import("./InteractiveCharacter"), { ssr: false, loading: () => null });
const stack = ["React.js", "JavaScript", "Tailwind CSS", "GSAP", "Figma"];

// The signature character on the back of the card: an original SVG, not an emoji. Half-lidded eyes, one raised brow and a lopsided smirk.
// After the flip lands the pupils slide sideways and the brow lifts (pure CSS, keyed off data-flip), which is what sells the smugness.
function Smiley() {
  const ink = "#101a4d";
  return (
    <svg viewBox="0 0 120 120" className="h-[5.6rem] w-[5.6rem] drop-shadow-[0_8px_12px_rgba(10,12,60,.42)] md:h-[7.4rem] md:w-[7.4rem] md:drop-shadow-[0_10px_16px_rgba(10,12,60,.42)]" aria-hidden="true">
      <defs>
        <radialGradient id="sm-face" gradientUnits="userSpaceOnUse" cx="44" cy="30" r="104"><stop offset="0" stopColor="#fff4c6" /><stop offset=".48" stopColor="#ffd75f" /><stop offset="1" stopColor="#f29a45" /></radialGradient>
        <clipPath id="sm-head"><circle cx="60" cy="60" r="52" /></clipPath>
        <clipPath id="sm-eye-l"><ellipse cx="42" cy="57" rx="11.5" ry="10.2" /></clipPath>
        <clipPath id="sm-eye-r"><ellipse cx="80" cy="57" rx="11.5" ry="10.2" /></clipPath>
      </defs>
      <circle cx="60" cy="60" r="52" fill="url(#sm-face)" stroke={ink} strokeWidth="2.6" />
      <g clipPath="url(#sm-head)"><ellipse cx="60" cy="116" rx="58" ry="30" fill="#e8742f" opacity=".28" /><ellipse cx="38" cy="22" rx="30" ry="14" fill="#fff" opacity=".3" transform="rotate(-24 38 22)" /></g>
      <ellipse cx="27" cy="71" rx="6.8" ry="3.9" fill="#f0766f" opacity=".42" /><ellipse cx="94" cy="67" rx="6.8" ry="3.9" fill="#f0766f" opacity=".42" />
      {/* eyes: white, pupils glance sideways, and a flat lid over the top third */}
      <ellipse cx="42" cy="57" rx="11.5" ry="10.2" fill="#fff" stroke={ink} strokeWidth="2.4" /><ellipse cx="80" cy="57" rx="11.5" ry="10.2" fill="#fff" stroke={ink} strokeWidth="2.4" />
      <g className="sm-pupils"><circle cx="44" cy="59.5" r="5.4" fill={ink} /><circle cx="82" cy="59.5" r="5.4" fill={ink} /><circle cx="45.9" cy="57.4" r="1.7" fill="#fff" /><circle cx="83.9" cy="57.4" r="1.7" fill="#fff" /></g>
      <g clipPath="url(#sm-eye-l)"><rect x="28" y="44" width="30" height="9.4" fill="url(#sm-face)" /></g><g clipPath="url(#sm-eye-r)"><rect x="66" y="44" width="30" height="11.4" fill="url(#sm-face)" /></g>
      <path d="M30 53.4h24M68 55.4h24" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
      {/* brows: the left one is raised, the right one stays low and flat */}
      <path className="sm-brow-l" d="M28 39.5Q41 28.5 56 35" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" /><path d="M67 42Q80 39.5 93 43.5" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      {/* the smirk: flat on the left, curling up on the right, with a crease at the corner */}
      <path d="M36 81Q56 93 78 83Q88 78.5 92 68.5" fill="none" stroke={ink} strokeWidth="4.2" strokeLinecap="round" /><path d="M95.5 79Q100 74 98 68.5" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M95 22l1.8 4.6 4.6 1.8-4.6 1.8L95 34.8l-1.8-4.6-4.6-1.8 4.6-1.8z" fill="#fff" opacity=".9" />
    </svg>
  );
}

// The floating technology card: a real 3D flip. Hover (mouse) flips it to the smiley and back; tap (touch) toggles; Enter / Space toggles for keyboard users.
// The pointer handlers sit on the static outer box, not on the rotating faces, so the card can never flicker while its edge swings past the cursor.
function FlipCard() {
  const [flip, setFlip] = useState(false);
  return (
    <div className="float absolute right-3 top-[41svh] z-30 w-[8.4rem] md:right-4 md:top-24 md:w-48" style={{ "--r": "-6deg", transform: "rotate(-6deg)" }}>
      <div className="flipcard" data-flip={flip ? "1" : "0"} role="button" tabIndex={0} aria-pressed={flip} aria-roledescription="flip card"
        onPointerEnter={(e) => e.pointerType === "mouse" && setFlip(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setFlip(false)}
        onClick={(e) => { if (e.nativeEvent.pointerType && e.nativeEvent.pointerType !== "mouse") setFlip((v) => !v); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlip((v) => !v); } }} onBlur={() => setFlip(false)}>
        <div className="flipcard-shadow" aria-hidden />
        <div className="flipcard-lift">
          <div className="flipcard-inner">
            <div className="flipcard-rim" aria-hidden />
            <div className="flipcard-face flipcard-front rounded-2xl p-3 text-xs md:p-4 md:text-sm">
              <div className="flipcard-bar mb-2 flex gap-1.5 pb-2.5 md:mb-3 md:pb-3"><i className="h-2 w-2 rounded-full bg-[#ff6b6b]" /><i className="h-2 w-2 rounded-full bg-[#ffd45e]" /><i className="h-2 w-2 rounded-full bg-[#5ee08a]" /></div>
              {stack.map((s) => <p key={s} className="py-1 text-[0.8rem] font-semibold tracking-[0.01em] text-white/92 md:py-1.5 md:text-[0.875rem]"><span aria-hidden="true" className="mr-2 text-[0.62em] text-[#ffc9a4]">◆</span>{s}</p>)}
            </div>
            <div className="flipcard-face flipcard-back grid place-items-center rounded-2xl" aria-hidden><Smiley /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default function HeroSection() {
  const root = useRef();
  const [bg, setBg] = useState(false), [chr, setChr] = useState(false), [skipIntro, setSkipIntro] = useState(false), ok = bg && chr;
  useEffect(() => {
    const skip = document.documentElement.dataset.skipLoader === "1";
    setSkipIntro(skip);
    let cancelled = false;
    const im = new Image();
    const bgReady = () => { if (cancelled) return; setBg(true); document.documentElement.dataset.heroBg = "1"; window.dispatchEvent(new Event("hero:bg")); };
    if (typeof im.decode === "function") { im.src = "/hero-bg.webp"; im.decode().then(bgReady).catch(() => {}); }
    else { im.onload = bgReady; im.onerror = () => {}; im.src = "/hero-bg.webp"; }
    if (skip) { setBg(true); setChr(true); return () => { cancelled = true; }; }
    return () => { cancelled = true; };
  }, []);
  // Parallax: one transform on the one layer that uses it, written at most once per frame, and only while the hero is on screen.
  // (It used to set two CSS variables on the whole <section> on every pointer move anywhere on the page, which re-styled the entire hero subtree, including while the visitor was at the contact form.)
  // The same visibility flag pauses the floating card's CSS animation while the hero is off-screen.
  const bgLayer = useRef();
  useEffect(() => {
    const el = root.current, layer = bgLayer.current, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, vis = true, mx = 0, my = 0;
    const apply = () => { raf = 0; layer.style.transform = `translate3d(${(mx * -14).toFixed(1)}px,${(my * -10).toFixed(1)}px,0)`; };
    const move = (e) => { if (!vis) return; mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!raf) raf = requestAnimationFrame(apply); };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; el.dataset.off = vis ? "0" : "1"; }, { rootMargin: "100px" }); io.observe(el);
    if (!reduce) addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);
  useEffect(() => {
    if (!ok || skipIntro || document.documentElement.dataset.skipLoader === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => gsap.from(".h-line", { yPercent: 40, opacity: 0, duration: 1.2, ease: "power3.out", stagger: 0.18, delay: 0.15 }));
    return () => ctx.revert();
  }, [ok]);
  useEffect(() => { if (!ok) return; document.documentElement.dataset.heroReady = "1"; window.dispatchEvent(new Event("hero:ready")); }, [ok]);
  return (
    <section id="home" ref={root} className="font-body relative h-[100svh] min-h-[620px] overflow-hidden bg-[#0c1240] text-white">
      <Navbar />
      <div aria-hidden className={`pointer-events-none absolute bottom-10 left-1/2 h-px w-24 -translate-x-1/2 overflow-hidden bg-white/15 transition-opacity duration-500 ${ok ? "opacity-0" : ""}`}><i className="loadbar block h-full w-1/3 bg-white/70" /></div>
      <div className={`hero-wrap absolute inset-0 transition-opacity duration-[1100ms] ease-out ${ok ? "opacity-100" : "opacity-0"}`}>
        <div ref={bgLayer} className="absolute -inset-8 bg-cover bg-center will-change-transform" style={{ backgroundImage: "url(/hero-bg.webp)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(6,10,50,.55),rgba(6,10,50,0) 22%),radial-gradient(ellipse 54% 62% at 20% 52%,rgba(8,12,56,.46),transparent 72%),linear-gradient(90deg,rgba(10,14,64,.58),rgba(10,14,64,.14) 48%,transparent 72%)" }} /> {/* keeps the white headline readable where the bright sky and city lights sit behind it, without darkening the character */}
        <div className="relative z-10 flex h-full flex-col justify-start px-6 pt-28 md:justify-center md:px-14 md:pt-0">
          <h1 className="t-hero drop-shadow-[0_4px_28px_rgba(6,10,50,.5)]">
            <span className="h-line block">Building</span>
            <span className="h-line block bg-gradient-to-r from-[#ffe2bd] via-[#ffc59c] to-[#f48d7e] bg-clip-text pr-[0.06em] text-transparent">Digital</span>
            <span className="h-line block">Experiences.</span>
          </h1>
          <p className="t-lead mt-6 max-w-[27rem] text-white/85 [text-shadow:0_1px_14px_rgba(6,10,50,.55)]">Ronak Singh — Creative Web Designer &amp; Frontend Developer.</p>
        </div>
        <div className="pointer-events-none absolute bottom-0 right-0 z-20 h-[58%] w-full md:h-[88%] md:max-h-[900px] md:w-[52%]"><InteractiveCharacter onReady={() => setChr(true)} revealed={ok && !skipIntro} skipIntro={skipIntro} /></div>
        <FlipCard />
      </div>
    </section>
  );
}
