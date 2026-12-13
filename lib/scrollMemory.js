// Reload / back-forward scroll memory.
//
// Why this exists: the browser's own scroll restoration runs before the page's pinned Journey spacer and the later sections exist, so it clamps to the end of the (still short)
// document: reloading from Projects, Skills or Contact used to land inside the Journey, and the Journey then showed its own loading overlay. We take restoration over
// (history.scrollRestoration = "manual", set before first paint in layout.js), remember where the visitor was, and put them back only once the layout is final and the
// loader is about to leave (see Loader.js / Smooth.js).
//
// Set RESTORE_SCROLL to false to make every reload start at the Hero instead.
export const RESTORE_SCROLL = true;
export const STORAGE_KEY = "portfolio:scroll";

let armed = false; // nothing is saved until the saved position has been restored (reloading mid-load must not overwrite it with 0)
const reloaded = () => { try { const t = performance.getEntriesByType("navigation")[0]?.type; return t === "reload" || t === "back_forward"; } catch { return false; } };

export function readSaved() {
  if (!RESTORE_SCROLL || !reloaded()) return null;
  try { const s = JSON.parse(sessionStorage.getItem(STORAGE_KEY)); return s && Number.isFinite(s.y) ? s : null; } catch { return null; }
}

// which section a scroll position belongs to (the Journey is the pinned scene between the Hero and Projects)
export function sectionAt(y) {
  const top = (id) => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : Infinity; }, vh = innerHeight;
  if (y >= top("contact") - 0.5 * vh) return "contact";
  if (y >= top("skills") - 0.5 * vh) return "skills";
  if (y >= top("projects") - 0.2 * vh) return "projects";
  return y < (document.getElementById("home")?.offsetHeight || 0) ? "home" : "about";
}

function save() {
  if (!armed) return;
  try {
    const y = Math.round(scrollY), sec = sectionAt(y), home = document.getElementById("home");
    const top = sec === "home" ? 0 : sec === "about" ? home?.offsetHeight || 0 : (() => { const el = document.getElementById(sec); return el ? el.getBoundingClientRect().top + scrollY : y; })();
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ y, w: innerWidth, h: innerHeight, max: document.documentElement.scrollHeight - innerHeight, sec, offset: y - top }));
  } catch {}
}
let listening = false;
function listen() {
  if (listening) return; listening = true;
  addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
}

// Put the visitor back where they were. Called twice behind the loader: early (so the off-screen hero stops rendering and stops competing with what is actually needed), and
// finally, with the layout settled, just before the loader leaves: that call also starts remembering again.
export function restoreScroll(lenis, final = true) {
  listen();
  const s = readSaved();
  if (s) {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight), same = Math.abs(s.w - innerWidth) < 2 && Math.abs(s.h - innerHeight) < 2;
    let target = same ? s.y : s.max ? (s.y / s.max) * max : s.y;
    if (same && Number.isFinite(s.offset)) {
      const home = document.getElementById("home"), el = document.getElementById(s.sec);
      const top = s.sec === "home" ? 0 : s.sec === "about" ? home?.offsetHeight || 0 : el ? el.getBoundingClientRect().top + scrollY : null;
      if (top !== null) target = top + s.offset;
    }
    const y = Math.min(max, Math.max(0, target));
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
  }
  if (final) armed = true;
}
