import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource/caveat/latin-500.css";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import Loader from "@/components/Loader";
import { RESTORE_SCROLL, STORAGE_KEY } from "@/lib/scrollMemory";
import { SCROLL_SCREENS } from "@/lib/timeline";
// Runs before first paint: we own scroll restoration (the browser's runs before the pinned Journey exists and lands in the wrong place). If the visitor reloads from inside the
// Journey, its frames start downloading immediately instead of waiting for the hero's 3D model ("early" is truthy for FrameSequence; the hero later sets "1"). The 3D model is only preloaded for visitors who will actually land on the hero.
const boot = `var deep=0;try{history.scrollRestoration="manual";${RESTORE_SCROLL ? `var t=performance.getEntriesByType("navigation")[0];t=t&&t.type;if(t==="reload"||t==="back_forward"){var s=JSON.parse(sessionStorage.getItem("${STORAGE_KEY}")||"null");if(s&&Number.isFinite(s.y)){var r=document.documentElement;r.dataset.scrollBoot="1";r.style.setProperty("--scroll-boot-gap",(innerHeight*${SCROLL_SCREENS})+"px");r.style.minHeight=(Math.max(s.max||0,s.y)+innerHeight)+"px";window.__portfolioRestoreY=s.y}if(s&&s.sec&&s.sec!=="home")document.documentElement.dataset.heroReady="early";if(s&&s.sec&&s.sec!=="home")deep=1}` : ""}}catch(e){}if(!deep){var l=document.createElement("link");l.rel="preload";l.as="fetch";l.href="/models/character_hero_medium.glb";l.crossOrigin="anonymous";l.setAttribute("fetchpriority","low");document.head.appendChild(l)}`;
import "./globals.css";
// First visit of the browser session only: the opening cat plays once (sessionStorage, so internal navigation and reloads never replay it). The clip starts downloading from here, before React
// hydrates, so it is as far along as possible when the loader mounts and adopts it (window.__catIntro). Reloads and later visits never create it, so they never download the clip.
const INTRO_KEY = "portfolio:intro";
const intro = `var il=0;try{if(!sessionStorage.getItem("${INTRO_KEY}")){sessionStorage.setItem("${INTRO_KEY}","1");il=1}else{document.documentElement.dataset.skipLoader="1"}}catch(e){}if(il){document.documentElement.dataset.intro="1";try{var cv=document.createElement("video");cv.setAttribute("playsinline","");cv.playsInline=true;cv.preload="auto";cv.muted=true;cv.src="/cat/cat.mp4";window.__catIntro=cv}catch(e){}}`;
// A body-start script restores after the head script has reserved enough scroll range for the saved position.
const restoreBoot = `try{if(Number.isFinite(window.__portfolioRestoreY))scrollTo(0,window.__portfolioRestoreY)}catch(e){}`;
export const metadata = { title: "Ronak Singh — Creative Web Designer & Frontend Developer", description: "Portfolio of Ronak Singh, a BCA Artificial Intelligence student growing into a creative web designer and frontend developer.", openGraph: { title: "Ronak Singh — Creative Web Designer & Frontend Developer", description: "Portfolio of Ronak Singh, a BCA Artificial Intelligence student growing into a creative web designer and frontend developer.", type: "website" }, twitter: { card: "summary", title: "Ronak Singh — Creative Web Designer & Frontend Developer", description: "Portfolio of Ronak Singh, a BCA Artificial Intelligence student growing into a creative web designer and frontend developer." } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0c1240" };
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-loading="1">
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot + intro }} />
        <style dangerouslySetInnerHTML={{ __html: 'html[data-intro="1"][data-loading="1"]{background:radial-gradient(ellipse 30% 26% at 0% 0%,rgba(150,140,255,.2),transparent),radial-gradient(ellipse 30% 24% at 100% 100%,rgba(255,170,140,.2),transparent),#fdfdfd}' }} />
        <link rel="preload" href="/hero-bg.webp" as="image" fetchPriority="high" />
        <noscript><style>{".hero-wrap,.mqtrack{opacity:1!important}.ldr{display:none!important}"}</style></noscript>
      </head>
      <body><script dangerouslySetInnerHTML={{ __html: restoreBoot }} /><Loader />{children}</body>
    </html>
  );
}
