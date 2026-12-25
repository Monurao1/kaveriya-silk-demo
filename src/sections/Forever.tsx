import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { img, inr } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

type Card = { id: string; name: string; price: number; kind: string; bg: string; zari: string; image: string; cut?: boolean; pos?: string; size?: string };
const CARDS: Card[] = [
  { id: "f-magenta", name: "Kanchi Rani Silk", price: 18900, kind: "Kanjivaram", bg: "#b98416", zari: "crimson", image: "saree-hero-magenta-cut", cut: true },
  { id: "f-teal", name: "Mayil Monsoon", price: 19800, kind: "Soft Silk", bg: "#7a1a4d", zari: "violet", image: "saree-hero-teal-cut", cut: true },
  { id: "f-crimson", name: "Sindoor Banarasi", price: 24500, kind: "Banarasi", bg: "#0e5b66", zari: "teal", image: "saree-hero-crimson-cut", cut: true },
  { id: "f-bridal", name: "Manjal Kalyanam", price: 42500, kind: "Bridal", bg: "#4d0814", zari: "crimson", image: "saree-bridal-temple", pos: "52% 40%" },
  { id: "f-emerald", name: "Pachai Temple Silk", price: 22400, kind: "Kanjivaram", bg: "#a3401a", zari: "emerald", image: "saree-hero-emerald-cut", cut: true },
  { id: "f-violet", name: "Nilavu Violet Butta", price: 23800, kind: "Banarasi", bg: "#e9dcc3", zari: "violet", image: "saree-rail-flat", pos: "90% 62%", size: "auto 165%" },
  { id: "f-mustard", name: "Manjal Zari Brocade", price: 27600, kind: "Bridal", bg: "#e9dcc3", zari: "emerald", image: "saree-rail-flat", pos: "56% 62%", size: "auto 165%" },
];
const FILTERS = ["All", "Kanjivaram", "Banarasi", "Bridal", "Under ₹25,000"];

export default function Forever() {
  const [filter, setFilter] = useState("All");
  const [at, setAt] = useState(0);
  const hold = useRef(false), drag = useRef<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const { add, notify } = useBag();
  const list = CARDS.filter((c) => filter === "All" || c.kind === filter || (filter.startsWith("Under") && c.price < 25000));
  const n = list.length;
  const step = (d: number) => setAt((v) => (v + d + n * 10) % n);
  useEffect(() => {
    const id = window.setInterval(() => {
      const r = root.current!.getBoundingClientRect();
      if (!hold.current && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4) setAt((v) => v + 1);
    }, 2200);
    actions.foreverReset = () => { setFilter("All"); setAt(0); };
    return () => window.clearInterval(id);
  }, []);
  return (
    <section ref={root} id="forever" data-nav="light" className="screen flex h-[100svh] min-h-[660px] flex-col items-center justify-center bg-ivory pt-16">
      <h2 className="m-0 px-4 text-center font-serif text-[clamp(40px,6vw,86px)] font-medium leading-none">Find your <em className="text-velvet">forever saree.</em></h2>
      <div className="mt-4 flex flex-wrap justify-center gap-2 px-3">
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setAt(0); }}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition md:px-4 md:text-sm ${filter === f ? "border-velvet bg-velvet text-ivory" : "border-ink/15 bg-white/70"}`}>{f}</button>
        ))}
      </div>
      <div className="relative mt-5 h-[58svh] w-full touch-pan-y select-none"
        onMouseEnter={() => { hold.current = window.matchMedia("(hover: hover)").matches; }} onMouseLeave={() => { hold.current = false; drag.current = null; }}
        onPointerDown={(e) => { drag.current = e.clientX; }}
        onPointerUp={(e) => { if (drag.current !== null && Math.abs(e.clientX - drag.current) > 40) step(e.clientX < drag.current ? 1 : -1); drag.current = null; }}>
        {list.map((c, i) => {
          let d = (((i - at) % n) + n) % n;
          if (d > n / 2) d -= n;
          return (
            <article key={c.id} onClick={() => setAt(i)} className="absolute top-0 left-1/2 h-full w-[min(62vw,37svh)] overflow-hidden rounded-[22px] border-2 border-gold shadow-[0_28px_40px_-22px_rgba(50,20,10,0.75)] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{ transform: `translateX(calc(-50% + ${d * 104}%)) rotate(${d * 3.5}deg) translateY(${Math.abs(d) * 22}px) scale(${d ? 0.9 : 1})`, opacity: Math.abs(d) > 2 ? 0 : 1, zIndex: 10 - Math.abs(d), background: c.size ? `url(${img(c.image)}) ${c.pos} / ${c.size}` : `url(${img("zari-butta")}) 0 0 / 46px 58px, radial-gradient(circle at 50% 30%, rgba(255,255,255,.22), transparent 70%), ${c.bg}` }}>
              {!c.size ? <img src={img(c.image)} alt={c.name} draggable={false} loading="lazy" className={c.cut ? "absolute bottom-[15%] left-1/2 h-[82%] max-w-none -translate-x-1/2 drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)]" : "absolute inset-0 h-full w-full object-cover"} style={{ objectPosition: c.pos }} /> : null}
              <div className="absolute inset-x-0 bottom-0 border-t-2 border-gold bg-velvet/95 p-3 pb-6 text-ivory">
                <div className="truncate font-serif text-xl font-semibold leading-tight">{c.name}</div>
                <div className="mt-0.5 flex items-center justify-between text-sm font-bold text-goldsoft">
                  {inr(c.price)}
                  <button aria-label={`Add ${c.name} to bag`} className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-espresso"
                    onClick={(e) => { e.stopPropagation(); add({ id: c.id, name: c.name, price: c.price, image: c.image.replace("-cut", ""), pos: c.pos ?? "50% 45%" }); notify(`${c.name} added to your bag`); }}><Plus size={16} /></button>
                </div>
              </div>
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-4" style={{ background: `url(${img(`zari-${c.zari}`)}) 0 24% / auto 420% repeat-x` }} />
            </article>
          );
        })}
      </div>
      <div className="mt-6 mb-4 flex gap-3">
        <button aria-label="Previous saree" onClick={() => step(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-white/70"><ChevronLeft size={18} /></button>
        <button aria-label="Next saree" onClick={() => step(1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-white/70"><ChevronRight size={18} /></button>
      </div>
    </section>
  );
}
