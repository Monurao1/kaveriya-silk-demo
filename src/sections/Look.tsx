import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Plus } from "lucide-react";
import { img, inr, LOOK, LOOK_MODELS } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

const ALL = Object.fromEntries(LOOK.map((p) => [p.id, true])) as Record<string, boolean>;

export default function Look() {
  const [sel, setSel] = useState<Record<string, boolean>>(ALL);
  const [m, setM] = useState(0); // which saree the model wears
  const silk = LOOK_MODELS[m];
  const saree = { id: `look-${silk.id}`, name: silk.name, price: silk.price, image: `saree-hero-${silk.id}`, pos: "50% 45%" };
  const picked = LOOK.filter((p) => sel[p.id]);
  const total = picked.reduce((s, p) => s + p.price, silk.price);
  const [shown, setShown] = useState(total);
  const num = useRef({ v: total });
  const { add, notify } = useBag();
  useEffect(() => {
    const t = gsap.to(num.current, { v: total, duration: 0.6, ease: "power2.out", onUpdate: () => setShown(num.current.v) });
    return () => { t.kill(); };
  }, [total]);
  const addAll = () => {
    [saree, ...picked.map((p) => ({ ...p, pos: "50% 50%" }))].forEach((p) => add(p));
    notify(`${picked.length + 1} ${picked.length ? "pieces" : "piece"} added to your bag`);
  };
  const addRef = useRef(addAll);
  addRef.current = addAll;
  useEffect(() => {
    actions.lookPick = (n = 0) => setSel((s) => ({ ...s, [LOOK[n].id]: true }));
    actions.lookAdd = () => addRef.current();
    actions.lookReset = () => { setSel({}); setM(0); };
    actions.lookModel = (n = 0) => setM(n);
  }, []);
  return (
    <section id="looks" data-nav="light" className="screen flex h-[100svh] min-h-[700px] flex-col justify-center bg-[#f3ece0] px-4 pt-16 pb-3 md:px-[6vw] md:pt-20 md:pb-6">
      <div className="mx-auto grid min-h-0 w-full max-w-[1180px] gap-3 md:h-full md:grid-cols-[1fr_1.15fr] md:gap-12">
        <h2 className="m-0 font-serif text-[44px] font-medium leading-none md:hidden">Try the <em className="text-emerald-silk">Look.</em></h2>
        {/* model preview with a switcher for the saree */}
        <div className="flex min-h-0 gap-2 md:flex-col md:gap-3">
          <div className="relative h-[31svh] min-w-0 flex-1 overflow-hidden rounded-t-[999px] rounded-b-2xl border border-gold/60 bg-[radial-gradient(ellipse_at_50%_35%,#fffdf9,#e3d5bb)] shadow-[0_30px_50px_-22px_rgba(40,20,10,0.55)] md:h-auto">
            {LOOK_MODELS.map((c, n) => (
              <img key={c.id} src={img(`saree-hero-${c.id}-cut`)} alt={n === m ? `Model wearing ${c.name}` : ""} loading="lazy"
                className="absolute bottom-[1%] left-1/2 h-[96%] max-w-none drop-shadow-[0_14px_16px_rgba(40,20,10,0.35)] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ opacity: n === m ? 1 : 0, transform: `translateX(calc(-52% + ${n === m ? 0 : n < m ? -30 : 30}px))` }} />
            ))}
          </div>
          <div role="radiogroup" aria-label="Saree on the model" className="flex flex-col justify-center gap-2 md:flex-row">
            {LOOK_MODELS.map((c, n) => (
              <button key={c.id} role="radio" aria-checked={n === m} aria-label={c.name} onClick={() => setM(n)}
                className={`h-[6.6svh] w-[6.6svh] overflow-hidden rounded-full border-2 p-0 transition md:h-[7.5svh] md:w-[7.5svh] ${n === m ? "scale-105 border-gold shadow-[0_0_0_3px_rgba(77,8,20,0.5)]" : "border-white opacity-75"}`}>
                <img src={img(`saree-hero-${c.id}`)} alt="" loading="lazy" className="h-full w-full scale-[2.1] object-cover" style={{ objectPosition: "50% 30%", transformOrigin: "50% 38%" }} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-col justify-center">
          <h2 className="m-0 hidden font-serif text-[clamp(48px,5vw,76px)] font-medium leading-none md:block">Try the <em className="text-emerald-silk">Look.</em></h2>
          <div className="grid grid-cols-2 gap-2 md:mt-4 md:gap-3">
            {LOOK.map((p) => {
              const on = !!sel[p.id];
              return (
                <button key={p.id} aria-pressed={on} aria-label={`${p.name}, ${inr(p.price)}`} onClick={() => setSel((s) => ({ ...s, [p.id]: !s[p.id] }))}
                  className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-ivory p-2 text-left transition-all duration-500 ${on ? "border-gold shadow-[0_14px_24px_-14px_rgba(60,30,10,0.55),inset_0_0_0_1px_#d4af37]" : "border-ink/10 hover:border-gold/70"}`}>
                  <img src={img(p.image)} alt={p.name} loading="lazy" className={`mx-auto aspect-square h-[11svh] object-contain mix-blend-multiply transition-transform duration-500 md:h-[19svh] ${on ? "scale-105" : ""}`} />
                  <span className="mt-1 block text-[11.5px] font-semibold leading-tight md:text-[14px]">{p.name}</span>
                  <span className="block text-[12px] font-bold text-emerald-silk md:text-[14px]">+{inr(p.price)}</span>
                  <span className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full border transition ${on ? "border-emerald-silk bg-emerald-silk text-ivory" : "border-ink/25 bg-white/80 text-ink/60"}`}>{on ? <Check size={13} /> : <Plus size={13} />}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-ink/10 bg-ivory/70 p-2 md:mt-3">
            <img src={img("saree-flatlay-pieces")} alt="Folded saree set" loading="lazy" className="h-11 w-14 shrink-0 rounded-lg object-cover md:h-14 md:w-[74px]" />
            <span className="min-w-0 flex-1 text-[12px] font-semibold leading-tight md:text-[15px]">{silk.name}<span className="block text-[11px] font-normal text-ink/50">included in the look</span></span>
            <span className="text-[13px] font-bold tabular-nums md:text-[15px]">{inr(silk.price)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <div className="eyebrow text-ink/50">Your look</div>
              <div className="font-serif text-[34px] font-semibold leading-none tabular-nums md:text-4xl">{inr(shown)}</div>
            </div>
            <button className="btn-velvet !px-5" onClick={addAll}>Add Complete Look</button>
          </div>
        </div>
      </div>
    </section>
  );
}
