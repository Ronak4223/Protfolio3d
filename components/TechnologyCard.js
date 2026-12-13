import TechIcon from "./TechIcon";
// One layout for every card, anchored from the top so icons, names and captions sit on shared baselines whatever the glyph: a fixed icon box, then name, then a short caption.
// The top ~24px sits under the hanging clip. (Lift / tilt / glare on hover is driven by TechCarousel.)
export default function TechnologyCard({ t, tint = 0 }) {
  return (
    <div className={`glass-tint tech-glass edge tint-${tint} relative flex h-[11.25rem] flex-col items-center rounded-[var(--r-card)] px-5 pt-[2.15rem] text-center md:h-[12rem] md:pt-[2.3rem]`}>
      <span className="grid h-[3.4rem] w-[3.4rem] shrink-0 place-items-center"><TechIcon icon={t.icon} color={t.color} className={t.icon === "custom:figma" ? "h-[3rem] w-[1.9rem]" : "h-[3rem] w-[3rem]"} /></span>
      <h3 className="t-h3 mt-3 text-navy">{t.name}</h3>
      <p className="t-meta mt-1.5 text-navy/70">{t.line}</p>
      <span className="tech-glare" aria-hidden="true" />
    </div>
  );
}
