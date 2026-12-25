import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";
import { img, inr, RAIL } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";
import RailCloseup from "../components/RailCloseup";

const FILTERS = [
  ["all", "All Silks"], ["temple", "Temple Border"], ["bridal", "Bridal"], ["under", "Under ₹25,000"],
] as const;
type Filter = (typeof FILTERS)[number][0];
const match = (r: (typeof RAIL)[number], f: Filter) => f === "all" || (f === "temple" && r.temple) || (f === "bridal" && r.bridal) || (f === "under" && r.price < 25000);
const thumb = (r: (typeof RAIL)[number]) => `${(((r.x0 + r.x1) / 2 / 2000) * 100).toFixed(0)}% 70%`;

export default function Rail() {
  const [filter, setFilter] = useState<Filter>("all");
  const [pick, setPick] = useState<number | null>(null);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(false);
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const { add, notify } = useBag();
  const sel = pick === null ? null : RAIL[pick];
  const addSel = (n: number) => {
    const r = RAIL[n];
    add({ id: r.id, name: r.name, price: r.price, image: "saree-rail-flat", pos: thumb(r) });
    setAdded(true); notify(`${r.name} added to your bag`);
  };
  const addRef = useRef(addSel);
  addRef.current = addSel;
  const choose = (n: number | null) => {
    setPick(n); setAdded(false);
    const el = scroller.current;
    if (n !== null && el) el.scrollTo({ left: ((RAIL[n].x0 + RAIL[n].x1) / 4000) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" });
  };
  const chooseRef = useRef(choose);
  chooseRef.current = choose;
  useEffect(() => {
    actions.railPick = (n = 0) => chooseRef.current(n);
    actions.railAdd = () => addRef.current(0);
    actions.railReset = () => { chooseRef.current(null); setFilter("all"); setZoom(false); };
    actions.railZoom = () => setZoom(true);
  }, []);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".rail-photo", { y: 36 }, { y: -36, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="rail" data-nav="light" className="screen flex min-h-[100svh] flex-col justify-center bg-gradient-to-b from-[#f1e9dc] to-[#dfd2bd] pt-20 pb-6">
      <h2 className="m-0 px-4 text-center font-serif text-[clamp(40px,6vw,86px)] font-medium leading-none">Every silk, <em className="text-velvet">on the rail.</em></h2>
      <div className="mt-5 flex flex-wrap justify-center gap-2 px-4">
        {FILTERS.map(([id, label]) => (
          <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); choose(null); }}
            className={`rounded-full px-3 py-2 text-[11px] md:px-4 font-semibold transition md:text-sm ${filter === id ? "bg-velvet text-ivory" : "bg-white/60 text-ink hover:bg-white"}`}>{label}</button>
        ))}
      </div>
      <div ref={scroller} data-lenis-prevent-touch className="mt-2 overflow-x-auto [scrollbar-width:none]">
        <div className="rail-photo relative mx-auto w-[210vw] md:w-[min(100%,1280px,104svh)]" style={{ aspectRatio: "16 / 9" }} onMouseLeave={() => window.matchMedia("(hover: hover)").matches && !added && setPick(null)}>
          <div className="absolute inset-0 transition-transform duration-1000 ease-[cubic-bezier(.22,1,.36,1)] [mask-composite:intersect] [mask-image:linear-gradient(transparent,#000_9%,#000_90%,transparent),linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
            style={{ transform: sel ? "scale(1.14)" : "none", transformOrigin: `${sel ? (sel.x0 + sel.x1) / 40 : 50}% 62%` }}>
            <img src={img("saree-rail-flat")} alt="Six silk sarees on a walnut rail" loading="lazy" className="absolute inset-0 h-full w-full" />
            {/* a warm spotlight on the chosen silk, or on the ones the filter keeps */}
            <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-700" style={{ opacity: sel ? 1 : 0, background: `radial-gradient(ellipse 17% 52% at ${sel ? (sel.x0 + sel.x1) / 40 : 50}% 60%, rgba(30,12,4,0) 60%, rgba(30,12,4,0.42) 150%)` }} />
            {RAIL.map((r) => (
              <div key={r.id} aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-700" style={{ opacity: !sel && !match(r, filter) ? 1 : 0, background: `radial-gradient(ellipse ${(r.x1 - r.x0) / 34}% 36% at ${(r.x0 + r.x1) / 40}% 60%, rgba(30,12,4,0.6) 55%, rgba(30,12,4,0) 100%)` }} />
            ))}
          </div>
          {RAIL.map((r, n) => {
            return (
              <button key={r.id} aria-label={`${r.name}, ${inr(r.price)}`} onMouseEnter={() => window.matchMedia("(hover: hover)").matches && choose(n)} onFocus={() => choose(n)} onClick={() => choose(n)}
                className="absolute outline-offset-0" style={{ left: `${r.x0 / 20}%`, width: `${(r.x1 - r.x0) / 20}%`, top: "26%", height: "60%" }}>
                <span className={`absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-velvet transition ${pick === n ? "scale-150" : "opacity-0"}`} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative mx-4 min-h-[150px] md:min-h-[112px]">
        <p className={`absolute inset-x-0 top-6 m-0 text-center text-sm text-ink/55 transition-opacity ${sel ? "opacity-0" : "opacity-100"}`}>Select a saree on the rail to see its weave and price.</p>
        <div className={`mx-auto flex max-w-[720px] flex-col gap-3 rounded-2xl border border-white/70 bg-white/55 p-4 shadow-[0_24px_50px_-24px_rgba(60,30,10,0.6)] backdrop-blur-xl transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] md:flex-row md:items-center md:justify-between md:p-5 ${sel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-10 opacity-0"}`}>
          {(() => {
            const r = sel ?? RAIL[0];
            return (
              <>
                <div>
                  <div className="font-serif text-[27px] font-semibold leading-tight md:text-3xl">{r.name}</div>
                  <div className="text-sm text-ink/65"><b className="mr-3 text-base text-ink">{inr(r.price)}</b>{r.silk}</div>
                </div>
                <div className="flex shrink-0 gap-2">
                <button className="rounded-full border border-velvet/40 px-4 text-sm font-semibold text-velvet" onClick={() => setZoom(true)}>Close-up</button>
                <button className={`btn-velvet flex flex-1 items-center justify-center gap-2 ${added ? "!bg-emerald-silk" : ""}`} onClick={() => addSel(pick ?? 0)}>
                  {added ? <><Check size={16} /> Added</> : "Add to Bag"}
                </button>
                </div>
              </>
            );
          })()}
        </div>
      </div>
      {zoom && sel ? <RailCloseup key={sel.id} r={sel} added={added} onAdd={() => addSel(pick ?? 0)} onBack={() => setZoom(false)} /> : null}
    </section>
  );
}
