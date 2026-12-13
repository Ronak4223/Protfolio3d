// The portfolio mark: a heavy italic R with a slimmer slash, matching the original design reference (R/). Set in Manrope ExtraBold (oblique) so it belongs to the same
// type system as the interface; the slash is lighter and a touch taller so the pair reads as one deliberate lockup. Both glyphs share one baseline.
export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-baseline font-body italic leading-none ${className}`} role="img" aria-label="R slash">
      <span aria-hidden="true" className="font-extrabold tracking-[-0.07em]">R</span>
      <span aria-hidden="true" className="-ml-[0.1em] inline-block font-semibold opacity-90 [transform:translateY(.035em)_scaleY(1.14)]">/</span>
    </span>
  );
}
