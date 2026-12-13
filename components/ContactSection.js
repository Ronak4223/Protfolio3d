"use client";
import { useEffect, useRef, useState } from "react";
import { Mail, User, Pencil, ArrowUpRight, Send } from "lucide-react";
import { brand } from "@/data/brandIcons";
import Logo from "./Logo";
import CatCard from "./CatCard";
import { site } from "@/data/site";
const c = site.contact;
const FORM_ENDPOINT = "https://formsubmit.io/f/b915cd1d-9c73-4c9c-8e98-b689dcd60894";
const Brand = ({ k }) => <svg viewBox="0 0 24 24" className="h-12 w-12" fill={`#${brand[k].h}`} aria-hidden="true"><path d={brand[k].p} /></svg>;
// Real details only. Anything not provided stays "Link coming soon". The fourth card is the sleeping kitten (CatCard): click it to wake it up.
const cards = [
  { name: "Email", val: c.email, href: c.email && `mailto:${c.email}`, icon: <svg viewBox="0 0 48 48" className="h-12 w-12" fill="none" aria-hidden="true"><rect x="5" y="10" width="38" height="28" rx="5.5" fill="#ffc2a8" fillOpacity=".7" stroke="#16236b" strokeWidth="3" /><path d="m7 14 17 13 17-13" stroke="#16236b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> },
  { name: "GitHub", val: c.github && "/Ronak4223", href: c.github, icon: <Brand k="github" /> },
  { name: "LinkedIn", val: c.linkedin && "/in/ronak-singh-559541322", href: c.linkedin, icon: <Brand k="linkedin" /> },
  { name: "Kitten", cat: true },
];
const input = "ct-field w-full rounded-[22px] py-[1.15rem] pl-[3.5rem] pr-5 text-[1rem] font-medium text-navy outline-none";
const Field = ({ icon: I, error, top, children }) => (
  <label className="block"><span className="relative block"><I aria-hidden="true" strokeWidth={1.9} className={`pointer-events-none absolute left-[1.25rem] h-[1.35rem] w-[1.35rem] text-[#4a52c7] ${top ? "top-[1.2rem]" : "top-1/2 -translate-y-1/2"}`} />{children}</span>{error && <small className="mt-1.5 block pl-2 text-[0.8125rem] font-semibold text-[#c2410c]">{error}</small>}</label>
);
// strokes: [left, top, height, base angle, sway duration, sway delay, bob duration, bob delay, pointer sensitivity] inside the 48x40 box (same geometry as the original SVG lines)
const sparks = [[10.5, 7.5, 16.5, -14, 3.1, 0, 4.4, 0, 1], [20.5, 5, 17, 40, 3.7, -1.2, 5.1, -1.6, 0.8], [26.5, 14.7, 16.3, 79, 4.3, -2.4, 5.9, -3.1, 1.2]];
// Gentle 3D response, identical on every card (linked or not): a few degrees of tilt toward the pointer and a specular glint under it; it eases back on leave.
const tilt = (e) => {
  if (e.pointerType === "touch") return; const el = e.currentTarget, r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`); el.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`); el.style.setProperty("--mx", `${(x * 100).toFixed(0)}%`); el.style.setProperty("--my", `${(y * 100).toFixed(0)}%`);
};
const untilt = (e) => { const el = e.currentTarget; el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
export default function ContactSection() {
  const [err, setErr] = useState({}), [status, setStatus] = useState(null), [seen, setSeen] = useState(false), [sending, setSending] = useState(false);
  const submitting = useRef(false);
  const root = useRef(null), foot = useRef(null), nameRef = useRef(null), zone = useRef(null);
  // The section's decorative loops (accent strokes, star) only run while it is on screen; the footer tagline reveals once, the first time it is seen.
  useEffect(() => {
    const r = root.current, f = foot.current;
    const a = new IntersectionObserver(([e]) => r.classList.toggle("ct-idle", !e.isIntersecting), { rootMargin: "120px" }); a.observe(r);
    const b = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); b.disconnect(); } }, { threshold: 0.6 }); b.observe(f);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  // Accent strokes lean away from the pointer when it comes near (and when touched), then ease back. One rAF-coalesced handler on a small zone, never on the page.
  useEffect(() => {
    const z = zone.current; if (!z || matchMedia("(prefers-reduced-motion: reduce)").matches) return; let raf = 0, nx = 0, ny = 0, on = false;
    const apply = () => { raf = 0; z.style.setProperty("--dx", on ? (-nx * 3.2).toFixed(2) : 0); z.style.setProperty("--dy", on ? (-ny * 2.4).toFixed(2) : 0); z.style.setProperty("--dr", on ? (nx * 6.5 - ny * 3).toFixed(2) : 0); };
    const move = (e) => { const r = z.getBoundingClientRect(); nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5))); ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.55)) / (r.height * 0.5))); on = true; if (!raf) raf = requestAnimationFrame(apply); };
    const leave = () => { on = false; if (!raf) raf = requestAnimationFrame(apply); };
    z.addEventListener("pointermove", move); z.addEventListener("pointerdown", move); z.addEventListener("pointerleave", leave); z.addEventListener("pointerup", leave); z.addEventListener("pointercancel", leave);
    return () => { cancelAnimationFrame(raf); z.removeEventListener("pointermove", move); z.removeEventListener("pointerdown", move); z.removeEventListener("pointerleave", leave); z.removeEventListener("pointerup", leave); z.removeEventListener("pointercancel", leave); };
  }, []);
  function submit(e) {
    if (submitting.current) { e.preventDefault(); return; }
    const form = e.currentTarget, data = new FormData(form), er = {};
    const name = String(data.get("Full name") || "").trim(), email = String(data.get("Email") || "").trim(), message = String(data.get("Message") || "").trim();
    if (!name) er.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Please enter a valid email.";
    if (message.length < 10) er.message = "Message should be at least 10 characters.";
    setErr(er); setStatus(null); if (Object.keys(er).length) { e.preventDefault(); return; }
    submitting.current = true; setSending(true); setStatus({ ok: null, text: "Sending your message…" });
    dispatchEvent(new CustomEvent("character:play", { detail: "Success" }));
  }
  return (
    <section id="contact" ref={root} className="font-body atmo-contact relative isolate px-6 pb-12 pt-28 md:px-14 lg:px-[5.2vw]">
      <div className="mx-auto w-full max-w-[1680px]">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_27.5rem] lg:gap-10 xl:grid-cols-[1fr_29rem]">
        <div>
          <p className="eyebrow"><span className="font-medium opacity-70">07</span> Contact <i /></p>
          <h2 className="t-h1xl mt-6">Let’s<br /><span className="accent-coral">Connect</span></h2>
          <p className="t-lead mt-8 max-w-[26rem] text-navy/70">Have an idea, a project, or just want to say hi? I’d love to hear from you!</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-5">
            <a href="#contact-form" onClick={() => nameRef.current?.focus({ preventScroll: true })} className="btn-navy group min-h-[4rem] gap-3.5 py-2 pl-[1.4rem] pr-2 text-[1.0625rem] font-bold leading-none tracking-[-0.005em]">
              <Send aria-hidden="true" className="h-[1.45rem] w-[1.45rem] fill-white/95 text-white" strokeWidth={1.6} />
              <span>Send a Message</span>
              <span aria-hidden="true" className="grid h-[2.65rem] w-[2.65rem] place-items-center rounded-full border border-white/30 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.25)]"><ArrowUpRight className="btn-arrow h-[1.05rem] w-[1.05rem]" strokeWidth={2.2} /></span>
            </a>
            {/* hand-drawn annotation: a thin coral arrow looping back toward the button, with the note written under its tail (as in the reference) */}
            <span aria-hidden="true" className="relative ml-2 hidden h-[4.4rem] w-[11.5rem] select-none sm:block">
              <svg viewBox="0 0 120 40" className="absolute left-0 top-[0.2rem] h-[2.55rem] w-[7.6rem] text-coral" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M117 17C101 5 62 -1 12 21" /><path d="M20.5 11.2 10.6 21.4l13.6 4.4" /></svg>
              <span className="absolute left-[3.2rem] top-[1.7rem] block -rotate-[9deg] whitespace-nowrap font-hand text-[1.75rem] font-medium leading-none tracking-[0.005em] text-navy">Drop a message!</span>
            </span>
          </div>
          {c.resume && <a href={c.resume} className="mt-6 inline-block text-[0.9375rem] font-semibold underline decoration-coral underline-offset-4">Download résumé ↓</a>}
        </div>
        <div className="grid w-full max-w-[30rem] grid-cols-2 gap-4 justify-self-start md:gap-5 lg:mt-14 lg:max-w-none lg:justify-self-end">
          {cards.map(({ name, val, href, icon, cat }, i) => {
            const T = href ? "a" : "div";
            return (
              <T key={name} {...(href ? { href, ...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" }) } : {})} onPointerMove={tilt} onPointerLeave={untilt} className={`glass-tint edge ct-card tint-${i % 3} relative flex aspect-square flex-col justify-between rounded-[var(--r-card)] p-5 md:p-6${cat ? " ct-cat-card" : ""}`}>
                {cat ? <CatCard /> : <>
                  <span className="ct-icon inline-flex origin-center">{icon}</span>
                  <span><b className="block text-[1.0625rem] font-bold leading-tight tracking-[-0.005em] text-navy md:text-[1.1875rem]">{name}</b><span className="mt-1 block text-[0.8125rem] font-medium leading-snug text-navy/65 md:text-[0.9375rem]">{val || "Link coming soon"}</span></span>
                  {href && <span aria-hidden="true" className="ct-go absolute right-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy shadow-[0_1px_0_#fff_inset,0_8px_16px_-8px_rgba(40,40,140,.5)] md:right-4 md:top-4 md:h-10 md:w-10"><ArrowUpRight className="h-4 w-4" strokeWidth={2.4} /></span>}
                </>}
              </T>
            );
          })}
        </div>
      </div>
      <div className="relative mt-24 xl:mt-28">
        <div aria-hidden="true" className="liquid-panel edge absolute inset-0 rounded-[34px] md:rounded-[var(--r-panel)]" />
        <div ref={zone} className="absolute -right-8 -top-12 z-10 h-24 w-28 touch-none" aria-hidden="true">
          <div className="pointer-events-none absolute left-10 top-5 h-10 w-12">
            {sparks.map(([l, t, h, a, sd, sl, bd, bl, k], i) => (
              <i key={i} className="spk" style={{ left: l, top: t, height: h, "--a": a, "--k": k }}><b className="spark-in" style={{ "--sd": `${sd}s`, "--sl": `${sl}s`, "--bd": `${bd}s`, "--bl": `${bl}s` }} /></i>
            ))}
          </div>
        </div>
      <form id="contact-form" action={FORM_ENDPOINT} method="POST" onSubmit={submit} noValidate className="relative grid scroll-mt-28 gap-9 p-6 md:p-12 lg:grid-cols-[0.82fr_1.7fr] lg:gap-12">
        <div>
          <p className="eyebrow eyebrow-breathe !tracking-[0.14em]">Get in touch</p>
          <h3 className="t-h2 mt-6">Let’s turn<br />your ideas<br />into something<br /><span className="accent-coral relative inline-block">amazing.<svg aria-hidden="true" viewBox="0 0 170 16" className="absolute -bottom-5 left-[8%] h-4 w-[78%] text-coral" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M2 11C45 4 100 3 168 6" /><path d="M24 14.5C62 9 100 9 136 11.5" /></svg></span></h3>
        </div>
        <div className="grid content-center gap-4 md:grid-cols-2">
          <Field icon={User} error={err.name}><input ref={nameRef} name="Full name" aria-label="Your name" autoComplete="name" placeholder="Your Name" required className={input} /></Field>
          <Field icon={Mail} error={err.email}><input name="Email" type="email" aria-label="Your email" autoComplete="email" placeholder="Your Email" required className={input} /></Field>
          <div className="md:col-span-2"><Field icon={Pencil} top error={err.message}><textarea name="Message" rows={5} aria-label="Your message" placeholder="Your Message…" required className={`${input} min-h-[10rem] resize-none leading-relaxed`} /></Field></div>
          <input type="text" name="_formsubmit_id" tabIndex={-1} autoComplete="off" hidden />
          <button type="submit" disabled={sending} className="btn-navy min-h-[4rem] w-full text-[1.0625rem] font-bold tracking-[-0.005em] md:col-span-2"><span className="inline-flex items-center justify-center gap-2.5">Send Message <ArrowUpRight className="btn-arrow h-[1.1rem] w-[1.1rem]" strokeWidth={2.2} aria-hidden="true" /></span></button>
          {status && <p role="status" className={`text-[0.9375rem] font-semibold md:col-span-2 ${status.ok ? "text-green-700" : "text-navy/80"}`}>{status.text}</p>}
        </div>
      </form>
      </div>
      <footer ref={foot} data-reveal={seen ? "1" : "0"} className="mt-24 flex flex-col items-center gap-5 text-navy md:flex-row md:gap-8">
        <span className="flex items-center gap-4 whitespace-nowrap"><Logo className="text-[2.5rem] text-navy" /><span className="text-[0.875rem] font-medium text-navy/75">© 2026 {site.name}. All rights reserved.</span></span>
        <i aria-hidden="true" className="ct-rule block w-full md:flex-1" />
        <span className="flex items-center gap-5">
          <span className="inline-flex items-baseline text-[0.9375rem] font-medium tracking-[0.02em] text-navy/90"><span className="tag-word" style={{ "--d": "0s" }}>Dream</span><span aria-hidden="true" className="mx-3 text-[0.45em] text-coral">●</span><span className="tag-word" style={{ "--d": ".14s" }}>Code</span><span aria-hidden="true" className="mx-3 text-[0.45em] text-coral">●</span><span className="tag-word" style={{ "--d": ".28s" }}>Create</span></span>
          <span aria-hidden="true" className="relative grid h-10 w-10 place-items-center"><i className="star-glow absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(240,138,118,.38),transparent_64%)]" /><svg viewBox="0 0 24 24" className="relative h-8 w-8"><defs><linearGradient id="star-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc2a8" /><stop offset="1" stopColor="#f2806c" /></linearGradient></defs><path fill="url(#star-g)" d="M12 0c.7 7.6 4.4 11.3 12 12-7.6.7-11.3 4.4-12 12-.7-7.6-4.4-11.3-12-12C7.6 11.3 11.3 7.6 12 0z" /></svg></span>
        </span>
      </footer>
      </div>
    </section>
  );
}
