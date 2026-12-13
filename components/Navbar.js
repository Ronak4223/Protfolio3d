"use client";
import { useState } from "react";
import Logo from "./Logo";
const links = [["Home", "#home"], ["About", "#about"], ["Projects", "#projects"], ["Skills", "#skills"], ["Contact", "#contact"]];
// Lives inside the hero (absolute, not fixed): it is part of the opening scene and scrolls away with it, so it never follows the visitor down the page.
// No container around the logo and no pill around the links: the links sit directly on the artwork (a soft scrim in the hero keeps them legible),
// the current page is marked with a small peach light, and the only enclosed shape is the call-to-action button.
export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="font-body absolute inset-x-0 top-0 z-50 px-5 pt-5 md:px-12 md:pt-8">
      <div className="flex items-center justify-between">
        <a href="#home" aria-label="R/ Home" className="block text-[2.15rem] leading-none text-white drop-shadow-[0_2px_16px_rgba(6,10,50,.6)] md:text-[2.4rem]"><Logo /></a>
        <nav aria-label="Primary" className="hidden items-center gap-11 text-[0.875rem] font-semibold tracking-[0.015em] text-white md:flex [text-shadow:0_1px_14px_rgba(6,10,50,.7)]">
          {links.map(([l, h], i) => <a key={l} href={h} aria-current={i === 0 ? "page" : undefined} {...(l === "Projects" ? { "data-character-hover": "Thinking" } : {})} className={`relative py-1.5 transition-opacity duration-300 ${i === 0 ? "opacity-100" : "opacity-75 hover:opacity-100"}`}>{l}{i === 0 && <span aria-hidden="true" className="absolute -bottom-1 left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#ffc9a4] shadow-[0_0_10px_2px_rgba(255,201,164,.7)]" />}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#contact" className="rounded-full border border-[#ffd2b4]/45 bg-white/[0.07] px-5 py-2.5 text-[0.8125rem] font-semibold tracking-[0.015em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_10px_24px_-12px_rgba(6,10,50,.8)] backdrop-blur-md transition-[background,transform,border-color] duration-300 hover:-translate-y-px hover:border-[#ffd2b4]/80 hover:bg-white/[0.14]">Let’s Talk ↗</a>
          <button aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} className="rounded-full border border-white/30 bg-white/[0.07] px-4 py-2.5 text-[0.8125rem] font-semibold text-white backdrop-blur-md md:hidden">{open ? "Close" : "Menu"}</button>
        </div>
      </div>
      {open && <nav aria-label="Mobile" className="mt-3 grid rounded-3xl border border-white/20 bg-[#0d1544]/80 p-2 text-[0.9375rem] font-semibold text-white shadow-[0_20px_40px_-16px_rgba(0,0,0,.7)] backdrop-blur-xl md:hidden">{links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3">{l}</a>)}</nav>}
    </header>
  );
}
