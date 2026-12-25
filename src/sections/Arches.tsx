import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ARCHES, img, inr } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

export default function Arches() {
  const [on, setOn] = useState(0);
  const { add, notify } = useBag();
  useEffect(() => { actions.arch = (n = 0) => setOn(n); }, []);
  return (
    <section id="moods" data-nav="light" className="screen flex h-[100svh] min-h-[640px] flex-col bg-ivory px-4 pt-20 pb-6 md:px-[5vw] md:pt-24 md:pb-10">
      {/* scalloped arch, drawn once and shared by all six cards */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <clipPath id="kv-arch" clipPathUnits="objectBoundingBox">
            <path d="M0 1 L0 .24 Q0 .17 .11 .155 Q.07 .09 .28 .078 Q.34 .02 .5 0 Q.66 .02 .72 .078 Q.93 .09 .89 .155 Q1 .17 1 .24 L1 1 Z" />
          </clipPath>
        </defs>
      </svg>
      <header className="text-center">
        <h2 className="m-0 font-serif text-[clamp(40px,6vw,86px)] font-medium leading-[0.98]">
          Six moods. <em className="block text-velvet md:inline">Timeless drapes.</em>
        </h2>
      </header>
      <div className="mt-5 flex min-h-0 flex-1 gap-1.5 md:gap-3">
        {ARCHES.map((a, n) => {
          const open = n === on;
          return (
            <article key={a.id} tabIndex={0} onMouseEnter={() => setOn(n)} onFocus={() => setOn(n)} onClick={() => setOn(n)}
              className="relative min-w-0 cursor-pointer transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)]" style={{ flexGrow: open ? (window.innerWidth < 768 ? 5.5 : 3.4) : 1, flexBasis: 0 }}>
              <div className="arch-clip absolute inset-0 bg-gold" />
              <div className="arch-clip absolute inset-[3px] overflow-hidden bg-velvet">
                <img src={img(`saree-hero-${a.id}`)} alt={`${a.title} saree`} loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-1000 ease-out" style={{ objectPosition: "50% 45%", transform: open ? "scale(1.02)" : window.innerWidth < 768 ? "scale(1)" : "scale(1.18)" }} />
                {/* silk curtains with their own woven hem; the chosen arch draws them back */}
                {[-1, 1].map((side) => (
                  <div key={side} aria-hidden className={`absolute top-0 h-full w-[52%] transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)] ${open ? "" : "max-md:hidden"}`}
                    style={{ [side < 0 ? "left" : "right"]: 0, transformOrigin: side < 0 ? "left" : "right", transform: open ? `translateX(${side * 104}%) scaleX(.5)` : `translateX(${side * 56}%)`, background: `repeating-linear-gradient(90deg, rgba(0,0,0,.42) 0, rgba(255,255,255,.14) 11px, rgba(0,0,0,.05) 17px, rgba(0,0,0,.42) 26px), url(${img("zari-butta")}) 0 0 / 38px 48px, ${a.silk}`, boxShadow: `${-side * 8}px 0 18px rgba(0,0,0,.4)` }}>
                    <div className="absolute inset-x-0 bottom-0 h-[17%] border-y-2 border-gold" style={{ background: `url(${img(a.zari)}) 0 0 / auto 100% repeat-x` }} />
                  </div>
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              </div>
              {/* gold hairline that follows the scallops */}
              <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-[9px] h-[calc(100%-18px)] w-[calc(100%-18px)] max-md:hidden">
                <path d="M0 1 L0 .24 Q0 .17 .11 .155 Q.07 .09 .28 .078 Q.34 .02 .5 0 Q.66 .02 .72 .078 Q.93 .09 .89 .155 Q1 .17 1 .24 L1 1 Z" fill="none" stroke="#e2c25a" strokeOpacity={open ? 0.85 : 0.4} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="absolute inset-x-0 bottom-0 overflow-hidden p-2 text-ivory md:p-5">
                <h3 className={`m-0 font-serif font-semibold leading-none ${open ? "text-3xl md:text-4xl" : "text-[15px] max-md:[writing-mode:vertical-rl] max-md:rotate-180 max-md:mx-auto md:text-xl md:leading-tight"}`}>{a.title}</h3>
                <div className={`grid transition-all duration-700 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="mt-1.5 text-[11px] font-semibold text-goldsoft md:text-[13px]">{a.origin}</div>
                    <p className="my-2 max-w-[30ch] text-[12px] leading-snug text-ivory/85 md:text-sm">{a.meta}</p>
                    <div className="eyebrow !text-[9px] text-goldsoft">{a.days}</div>
                    <button className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-goldsoft/70 px-3.5 py-2 text-xs font-semibold"
                      onClick={(e) => { e.stopPropagation(); add({ id: `hero-${a.id}`, name: `${a.title} Drape`, price: a.price, image: `saree-hero-${a.id}`, pos: "50% 45%" }); notify(`${a.title} added · ${inr(a.price)}`); }}>
                      View Drape <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
