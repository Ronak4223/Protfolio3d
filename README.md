# Ronak Singh — Portfolio (Next.js)

    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

## Edit your details
`data/site.js` holds your contact links, projects, skills and journey copy. Unset links show "Link coming soon"
and the form never claims to send until you set `formEndpoint` (e.g. a Formspree URL).

## Character
One model serves every device: `public/models/character_hero_medium.glb` (the character's 2048px texture is the
quality ceiling, so the heavier mesh adds nothing visible). Tuning lives in `CONFIG` at the top of
`components/InteractiveCharacter.js`. Console API: `window.character.play("Success")`, `.sleep()`, `.wake()`, `.setMood("night")`;
or add `data-character-hover="Thinking"` / `data-character-click="Success"` to any element.

## Project screenshots
The 10 supplied screenshots live in `public/projects/*.webp` (1100 px wide). `projects` in `data/site.js` lists them in order: 1–5 = upper row, 6–10 = lower row.
Cards show the image only; `name` is the alt text, `pos` picks which part of a screenshot stays visible in the 2:1 frame, and `live` / `git` (optional) make a card a link.

## Page 2 — cinematic walk (canvas frame sequence)
Same scene as the reference `scroll-compare` /frames page. Frames: `public/frames` (190 desktop, 1280x720 WebP, identical to the reference's) + `public/frames-m` (190 phone, 576x720 centre crop, loads automatically at aspect 4:5 or narrower).
- `components/ScrollScene.jsx` — a normal block right after the hero, pinned for 500vh while the walk plays (boxes at 25/50/75%). The Projects section is pulled up one viewport so it rises over the last screen of the pin and the walk melts into it (no gap, no jump).
  One GSAP ticker eases scroll → box timeline + canvas (Lenis stays the site-wide smooth scroll; its position feeds ScrollTrigger as before).
- `components/FrameSequence.jsx` — every frame is fetched once (after `hero:ready`, coarse pass first) and decoded up-front into an `<img>`; that is the reference engine and the guaranteed fallback.
  On top, a sliding window of pre-decoded `ImageBitmap`s (more frames ahead in the scroll direction) means drawing never decodes on the main thread. Memory is bounded (~200 MB desktop, ~75 MB phones).
  Canvas backing store is capped at ~3.7 MP (2560x1440), above what the 1280x720 source can show.
- `lib/timeline.js` — `FRAME_COUNT`, `SCROLL_SCREENS`, `SMOOTHING`, `BITMAP_WINDOW`, box timing. `lib/content.js` — box positions (text comes from `journey` in `data/site.js`).
The nav/anchors treat `#home` as scroll 0 and `#about` as the start of the walk (the hero is exactly one viewport tall).
The hero's WebGL canvas is taken out of the compositor (`visibility: hidden`) while the hero is off-screen, and the Projects background (`components/Aurora.js`) only animates while it is on screen: both used to cost the pinned walk frames.

## Hero card
`FlipCard` in `components/HeroSection.js`: a real 3D flip (CSS perspective + `preserve-3d`). Hover flips it (mouse), tap toggles it (touch), Enter / Space toggles it (keyboard). Pointer handlers sit on the static outer box, so it cannot flicker while flipping. Desktop/tablet-landscape only (`lg`), as before.

## Projects
`components/Marquee.js` positions every card each frame in one 3D scene (depth, a gentle convex arc, staggered heights); the two rows are separate depth layers moving in opposite directions at different speeds. Cards far off-screen are taken out of the compositor.
Spacing is tuned so neighbouring cards never meet at any viewport width (the arc turns outward, so perspective widens the gaps toward the edges). Hover tilt/glow lives on the card and never touches the loop.

## Technologies
One row only. `components/TechCarousel.js`: the 20 technologies in `data/site.js` (`techs`) hang from clips on a sagging wire running corner to corner; arrow buttons and swipe/drag browse them (stops at both ends).
Physics: the carousel follows a damped spring, cards ride the wire, each card is a small pendulum that sways when the carousel accelerates, hover = lift + tilt toward the pointer + depth. The loop only runs while something moves.

## Icons
Brand marks come from the CC0 simple-icons set (extracted into `data/brandIcons.js`); generic icons are from lucide-react.

## Loading, reload and scroll memory
- `components/Loader.js` is server-rendered, so it is on screen from the first paint. It shows the kitten (`public/cat/`) and the line "Waking up...", and leaves when what the visitor is about to see is ready (hero artwork + 3D character at the top; the Journey's first frames when reloading inside the Journey; just the artwork and fonts further down). It never waits for the clip and never delays the hero. A failsafe, counted from navigation start, guarantees it never sticks (11 s).
- **First visit of the browser session only** (`sessionStorage["portfolio:intro"]`, set in `app/layout.js` before first paint): the clip `public/cat/cat.mp4` plays once with its own meow. Sound is attempted; if the browser blocks autoplay with sound it plays silently. If the page is ready first, the cover fades out and the meow fades with it; if the clip ends first, the kitten stays on its last frame. Reloads and later visits show only the kitten's first frame (`cat-first.webp`, 16 KB, cut from the clip) and download no video. Reduced motion: still frame only.
- `lib/scrollMemory.js` owns scroll restoration (`history.scrollRestoration = "manual"`, set before first paint in `app/layout.js`). Reloading puts the visitor back in the same section and position; a fresh visit starts at the Hero. Set `RESTORE_SCROLL = false` there to always start at the Hero.
- The ten project screenshots load only when the Projects section is about two screens away (`ProjectsSection.js`).

## The kitten in Contact (`components/CatCard.js`)
The fourth Contact card is the sleeping kitten, built from the same clip: `cat.mp4` (forward, with the meow), `cat-reverse.mp4` (the same frames reversed, no audio track) and `cat-first.webp` (frame 0). Click: wakes up + meows once, stays awake on the last frame; click again: closes its eyes silently via the reverse clip. Nothing downloads at page load: the forward clip starts about 1.5 screens before the card (or on hover/focus/click), the reverse only after the first wake-up starts. Leaving the card puts the kitten back to sleep. To replace the animation, re-encode all three files together (reverse with `ffmpeg -i in.mp4 -vf reverse -an out.mp4`, thumbnail = frame 0) keeping the same names.

## Design system (app/globals.css)
Type: Instrument Serif (display, one weight) + Manrope (UI) via `.t-hero .t-h1 .t-h1xl .t-h2 .t-h3 .t-lead .t-body .t-meta .t-label .eyebrow`. Page 2 keeps its own Inter / Cormorant (locked).
Materials: `.glass-tint` / `.tech-glass` / `.liquid-panel` share one light source and shadow tokens `--sh-1/2/3`; radius tokens `--r-win/--r-card/--r-panel`; buttons `.btn-navy` (static gradient, no moving light).
Atmosphere: `.aurora` (Projects), `.atmo-skills`, `.atmo-contact`, all starting and ending on `--edge`.

## Contact form
Set `formEndpoint` in `data/site.js` to post to a form service. Without it, a valid submit opens the visitor's email app addressed to `contact.email`.
