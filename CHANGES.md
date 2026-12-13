# Visual refinement pass

Locked and byte-identical to the original: ScrollScene, FrameSequence, ContentBoxes, JourneySection, lib/*, data/*, all assets. Page 2 was pixel-compared against the original build: 0 differing pixels.

- Type system (app/globals.css, tailwind.config.js): Instrument Serif (display, one weight, never faux-bolded) + Manrope (UI). Roles: .t-hero .t-h1 .t-h1xl .t-h2 .t-h3 .t-lead .t-body .t-meta .t-label .eyebrow.
  `font-serif` now maps to Instrument Serif; Manrope is applied with `font-body` on the non-locked sections only (Page 2 keeps inheriting Inter / Cormorant). Playfair removed. Caveat is used only for the "Drop a message!" annotation.
- Atmosphere: .aurora (Projects), .atmo-skills, .atmo-contact: layered radial light + fine grain, all meeting on --edge so sections join without a seam.
- Materials: .glass-tint / .tech-glass / .panel-glass / .btn-navy (static gradient, no moving light) / .ct-*.
- Loader: components/Loader.js, server-rendered; leaves on the hero's real `hero:ready` signal; indeterminate line; 11 s failsafe; Lenis paused while it is up.
- Contact rebuilt to the reference proportions; accent strokes react to the pointer; footer rule/star.

## Second pass (completion round)
- Projects: windows with a defined hairline edge, title-bar divider and deeper shadows; far row veiled slightly for depth; cards ~29vw with tighter gaps and row spacing (reference composition); ring-fit still guarantees no duplicate project on screen (tested 390–2560). MiniDora crop re-centred (header + mascot + headline).
- Technologies: lit reflection and colour pooled in the glass base, larger serif names, deeper periwinkle atmosphere.
- Hero card: clean dark glass, lit top edge, divider, real shadow.
- Easing: springy overshoot curves replaced by one gentle curve.
- Responsive: Contact cards capped to a 2x2 grid on tablet; Contact and Skills headers constrained to 1680px on very wide screens.

## Third pass (final polish)
- Logo: no container anywhere. Navbar: lives inside the hero (absolute, scrolls away with it), links sit directly on the artwork; only the CTA is an enclosed shape. Scrollbar hidden (scrolling untouched).
- Contact: real Email (mailto) and LinkedIn from the owner; Portfolio card reads "You’re already on it" (no link). All four cards share one hover (elevation, pointer-following 3D tilt, specular glint).
- Liquid glass: one shared material (.glass-tint / .tech-glass / .liquid-panel), one light source, shadow tokens --sh-1/2/3, radius tokens --r-win/--r-card/--r-panel. The large Get in Touch panel deliberately has no backdrop-filter (animated details over it made it re-blur every frame).
- Get in Touch: strokes (independent sway + restrained pointer response, outside the glass element) and a breathing coral dot (transform/opacity only). Footer divider stronger and aligned.
- Projects: featured window per row comes forward, gentler tilt, card gap scales with window width (fixes a real in-row overlap on ultra-wide screens). Tested 390-3440 over time: no overlaps, no duplicates.
- Technologies cards: one top-anchored layout (fixed icon box, shared baselines).

## Fourth pass (production readiness)
- Reload restores the exact section/position (own scroll memory + Lenis-safe restore behind the loader); one loader only; Journey frames start early when reloading inside it.
- Idle work removed: Aurora pause rule fixed, Page 2's hidden loadbar no longer animates, WebGL capped to ~60 fps, off-screen sections run nothing.
- Startup: project screenshots deferred (~1.1 MB), hero artwork JPEG -> WebP (-22%) and prioritised over the 3D model; failsafes counted from navigation start.
- Delivery: frames-m (mobile frames) now immutable-cached, security headers, favicon, Open Graph, on-brand 404.
- Layout shift in Projects fixed (CLS 0.145 -> 0); accessible names now contain their visible text; loader TDZ bug fixed.

## Cat pass (opening kitten + Contact kitten)
- Loader replaced by the kitten clip (first visit per session; reloads show the still frame only). Contact "Portfolio" card repurposed as the clickable sleeping kitten (forward clip with meow, silent reverse clip).
- New: `components/CatCard.js`, `public/cat/*` (cat.mp4 244 KB, cat-reverse.mp4 180 KB, cat-first.webp 16 KB). Edited: `components/Loader.js` (visuals + clip; readiness logic untouched), `components/ContactSection.js` (4th card only), `app/layout.js` (first-visit flag + early clip download), `app/globals.css` (loader block, `.ct-cat*`), `next.config.js` (cache header for /cat/). No new dependencies.
