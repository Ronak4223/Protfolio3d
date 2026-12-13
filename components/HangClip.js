// The hardware a technology card hangs from: a steel ring threaded over the cable, a swivel neck, and a polished bulldog-clip body that grips the card's top edge.
// 56x56 units, the cable passes through the ring centre at (28,10); the card's top edge is at y=24. Gradients come from <ClipDefs/>, rendered once per carousel.
export function ClipDefs() {
  return (
    <svg width="0" height="0" className="pointer-events-none absolute" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hc-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2f4ff" /><stop offset=".35" stopColor="#a9b0dc" /><stop offset=".7" stopColor="#5b629e" /><stop offset="1" stopColor="#2c3166" /></linearGradient>
        <linearGradient id="hc-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b83c6" /><stop offset=".18" stopColor="#434b97" /><stop offset=".62" stopColor="#252c72" /><stop offset="1" stopColor="#161b52" /></linearGradient>
        <linearGradient id="hc-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dfe3ff" stopOpacity=".95" /><stop offset=".5" stopColor="#8f97d8" stopOpacity=".25" /><stop offset="1" stopColor="#0e1240" stopOpacity=".7" /></linearGradient>
        <radialGradient id="hc-shade"><stop offset="0" stopColor="#141858" stopOpacity=".4" /><stop offset="1" stopColor="#141858" stopOpacity="0" /></radialGradient>
        <radialGradient id="hc-plate" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#c7cdf2" /><stop offset="1" stopColor="#8088c8" /></radialGradient>
        <filter id="hc-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
    </svg>
  );
}

export default function HangClip({ hookRef }) {
  return (
    <svg viewBox="0 0 56 56" width="56" height="56" className="pointer-events-none absolute left-1/2 -top-6 z-10 -ml-[28px] overflow-visible" aria-hidden="true" focusable="false">
      <ellipse cx="28" cy="49" rx="21" ry="3.6" fill="url(#hc-shade)" />
      {/* ring over the cable: only the front strand is drawn, so the cable reads as passing through it */}
      <g ref={hookRef} style={{ transformOrigin: "28px 10px", transformBox: "view-box" }}>
        <ellipse cx="28" cy="10" rx="3.9" ry="7" fill="none" stroke="#1d2260" strokeOpacity=".5" strokeWidth="3" />
        <ellipse cx="28" cy="10" rx="3.9" ry="7" fill="none" stroke="url(#hc-steel)" strokeWidth="2.1" />
        <path d="M24.8 7Q24.9 4.2 27.2 3.6" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth=".9" strokeLinecap="round" />
      </g>
      {/* bulldog clip: two wire handles fold down from the ring to a wide, flared jaw; the dark slit is where the card slides in, with the lower lip under it */}
      <path d="M26.6 16.6C24 20 19.5 21.6 16.5 24.6M29.4 16.6C32 20 36.5 21.6 39.5 24.6" fill="none" stroke="#1d2260" strokeOpacity=".45" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M26.6 16.6C24 20 19.5 21.6 16.5 24.6M29.4 16.6C32 20 36.5 21.6 39.5 24.6" fill="none" stroke="url(#hc-steel)" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 23H39L49.6 43.6Q51.4 48 46.8 48H9.2Q4.6 48 6.4 43.6Z" fill="url(#hc-body)" />
      <path d="M17.6 23.6H38.4L48.6 43" fill="none" stroke="url(#hc-edge)" strokeWidth="1" strokeLinecap="round" />
      <path d="M19 26.4h18l3.2 6.4H15.8z" fill="#fff" opacity=".24" />
      <path d="M6.3 40.6h43.4" stroke="#080b30" strokeOpacity=".8" strokeWidth="1.7" strokeLinecap="round" /><path d="M6.2 42.1h43.6" stroke="#fff" strokeOpacity=".3" strokeWidth=".9" strokeLinecap="round" />
      <circle cx="28" cy="33" r="2.6" fill="url(#hc-steel)" stroke="#12175a" strokeWidth=".9" /><circle cx="27.2" cy="32.2" r=".85" fill="#fff" opacity=".9" />
    </svg>
  );
}
