"use client";
import { useEffect, useRef } from "react";
// The Projects background light. Its drift only runs while the section covers the top of the screen; anywhere else (e.g. while the pinned walk above it plays)
// two huge animating gradient layers would be re-composited every frame for nothing, which is what made the walk stutter.
export default function Aurora({ className = "" }) {
  const r = useRef(null);
  useEffect(() => {
    const el = r.current;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("aurora-paused", !e.isIntersecting), { rootMargin: "0px 0px -85% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={r} aria-hidden className={`aurora aurora-paused ${className}`} />;
}
