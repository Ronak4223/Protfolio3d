import { Webhook, LayoutTemplate, MousePointerClick, MoveVertical, Code2 } from "lucide-react";
import { brand } from "@/data/brandIcons";
const L = { Webhook, LayoutTemplate, MousePointerClick, MoveVertical, Code2 };
const custom = {
  js: (c) => <svg viewBox="0 0 64 64" className={c} aria-hidden="true"><rect width="64" height="64" rx="6" fill="#F7DF1E" /><text x="58" y="56" textAnchor="end" fontSize="30" fontWeight="800" fontFamily="Arial" fill="#000">JS</text></svg>,
  react: (c) => <svg viewBox="-12 -12 24 24" className={c} fill="none" stroke="#00D8FF" strokeWidth="1" aria-hidden="true"><circle r="2" fill="#00D8FF" stroke="none" /><ellipse rx="10" ry="4" /><ellipse rx="10" ry="4" transform="rotate(60)" /><ellipse rx="10" ry="4" transform="rotate(120)" /></svg>,
  figma: (c) => <svg viewBox="0 0 38 57" className={c} aria-hidden="true"><path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" /><path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 0 1-19 0z" /><path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 0 0 0-19z" /><path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" /><path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" /></svg>,
};
const FIX = { c: "#4a79b0", greensock: "#5fa300", express: "#1d2433" }; // readable on pale glass
export default function TechIcon({ icon, color, className = "h-11 w-11" }) {
  const [kind, key] = icon.split(":");
  if (kind === "custom") return custom[key](className);
  if (kind === "brand") { const b = brand[key]; return <svg viewBox="0 0 24 24" className={className} fill={FIX[key] || `#${b.h}`} aria-hidden="true"><path d={b.p} /></svg>; }
  const C = L[key]; return <C className={className} color={color} strokeWidth={1.6} aria-hidden="true" />;
}
