import { BOXES } from "../lib/content";

// Desktop: left/right of the walker. Mobile: top of the screen so boy + cat stay clear.
export default function ContentBoxes() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {BOXES.map((b, i) => (
        <div key={i} className={`absolute inset-0 flex items-start px-[5vw] pt-[4.5rem] md:items-center md:pt-0 ${b.side === "left" ? "justify-start" : "justify-end"}`}>
          <article data-box className="w-full max-w-[26rem] rounded-sm border border-sky-100/25 bg-[rgba(6,10,26,0.42)] p-4 opacity-0 shadow-[0_18px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl will-change-transform md:w-[min(26rem,32vw)] md:p-7">
            {b.title && <h2 className="font-display text-xl font-medium leading-tight text-slate-50 md:text-4xl">{b.title}</h2>}
            {b.lead && <p className="mt-2 whitespace-pre-line font-display text-lg italic leading-snug text-slate-50/95 md:mt-3 md:text-[1.7rem]">{b.lead}</p>}
            {b.body && <p className="mt-2 text-[13px] leading-snug md:mt-3 md:leading-relaxed text-slate-200/85 md:text-[15px]">{b.body}</p>}
          </article>
        </div>
      ))}
    </div>
  );
}
