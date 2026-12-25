import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Lock } from "lucide-react";
import { img, inr, LOOK, SILKS } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

export default function Look() {
  const [sel, setSel] = useState<Record<string, boolean>>({ "look-saree": true });
  const [m, setM] = useState(3); // which silk the model wears
  const silk = SILKS[m];
  const items = LOOK.map((p) => (p.locked ? { ...p, name: `${silk.name.replace(" Silk", "")} Silk Saree`, price: silk.price, image: `saree-hero-${silk.id}`, id: `look-${silk.id}` } : p));
  const [shown, setShown] = useState(LOOK[0].price);
  const num = useRef({ v: LOOK[0].price });
  const picked = items.filter((p) => p.locked || sel[p.id]);
  const total = picked.reduce((s, p) => s + p.price, 0);
  const { add, notify } = useBag();
  useEffect(() => {
    const t = gsap.to(num.current, { v: total, duration: 0.6, ease: "power2.out", onUpdate: () => setShown(num.current.v) });
    return () => { t.kill(); };
  }, [total]);
  const addAll = () => {
    picked.forEach((p) => add({ id: p.id, name: p.name, price: p.price, image: p.image, pos: p.pos }));
    notify(`${picked.length} ${picked.length > 1 ? "pieces" : "piece"} added to your bag`);
  };
  const addRef = useRef(addAll);
  addRef.current = addAll;
  useEffect(() => {
    actions.lookPick = (n = 1) => setSel((s) => ({ ...s, [LOOK[n].id]: true }));
    actions.lookAdd = () => addRef.current();
    actions.lookReset = () => { setSel({ "look-saree": true }); setM(3); };
    actions.lookModel = (n = 3) => setM(n);
  }, []);
  return (
    <section id="looks" data-nav="light" className="screen flex h-[100svh] min-h-[700px] flex-col justify-center bg-[#f3ece0] px-4 pt-16 pb-4 md:px-[7vw]">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[2fr_3fr] gap-3 md:grid-cols-[1fr_1.1fr] md:gap-14">
        <div className="col-span-2 md:hidden">
          <h2 className="m-0 font-serif text-5xl font-medium">Try the <em className="text-emerald-silk">Look.</em></h2>
        </div>
        {/* the lineup: tap any model to try that silk */}
        <div className="relative h-[34svh] overflow-hidden rounded-t-full rounded-b-2xl bg-[radial-gradient(ellipse_at_50%_35%,#fffdf9,#e6d9c2)] shadow-[0_30px_50px_-20px_rgba(40,20,10,0.5)] md:h-[80svh] [container-type:size]">
          {SILKS.map((c, n) => {
            const slot = (n - m + 4) % 4; // 0 front, 1 right, 2 far left, 3 left
            const [x, scale] = [[0, 1], [27, 0.76], [-41, 0.62], [-25, 0.76]][slot];
            return (
              <button key={c.id} aria-label={`Try ${c.name}`} aria-pressed={slot === 0} onClick={() => setM(n)}
                className="absolute bottom-0 left-1/2 h-[96%] border-0 bg-transparent p-0 transition-all duration-1000 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ transform: `translateX(calc(-50% + ${x}cqw)) scale(${scale})`, transformOrigin: "bottom", zIndex: slot === 0 ? 5 : slot === 2 ? 1 : 3, filter: slot === 0 ? "drop-shadow(0 16px 18px rgba(40,20,10,.4))" : "blur(1.5px) saturate(.75) opacity(.82)" }}>
                <img src={img(`saree-hero-${c.id}-cut`)} alt="" loading="lazy" className="h-full w-auto max-w-none" />
              </button>
            );
          })}
        </div>
        <div className="contents md:flex md:min-w-0 md:flex-col md:justify-center">
          <h2 className="m-0 hidden font-serif text-7xl font-medium md:block">Try the <em className="text-emerald-silk">Look.</em></h2>
          <div className="relative self-center overflow-hidden rounded-2xl md:mt-5 md:w-full md:max-w-[min(100%,46svh)]" style={{ aspectRatio: "4 / 3" }}>
            <img src={img("saree-flatlay-pieces")} alt="Blouse, choker and bangles" loading="lazy" className="h-full w-full object-cover" />
            {LOOK.filter((p) => p.box).map((p) => {
              const [x0, y0, x1, y1] = p.box!;
              return (
                <button key={p.id} aria-label={`Toggle ${p.name}`} aria-pressed={!!sel[p.id]} onClick={() => setSel((s) => ({ ...s, [p.id]: !s[p.id] }))}
                  className={`absolute rounded-xl border-2 transition-all duration-500 ${sel[p.id] ? "border-gold shadow-[0_0_0_3px_rgba(77,8,20,0.55),0_0_24px_rgba(212,175,55,0.8)]" : "border-transparent hover:border-gold/60"}`}
                  style={{ left: `${x0 / 20}%`, top: `${y0 / 15}%`, width: `${(x1 - x0) / 20}%`, height: `${(y1 - y0) / 15}%` }} />
              );
            })}
          </div>
          <div className="col-span-2 md:mt-4">
            {items.map((p) => (
              <button key={p.locked ? "saree" : p.id} disabled={p.locked} aria-pressed={!!sel[p.id]} onClick={() => setSel((s) => ({ ...s, [p.id]: !s[p.id] }))}
                className="flex w-full items-center gap-3 border-b border-ink/10 py-2.5 text-left disabled:cursor-default md:py-3">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${(p.locked || sel[p.id]) ? "border-emerald-silk bg-emerald-silk text-ivory" : "border-ink/30"}`}>
                  {p.locked ? <Lock size={11} /> : sel[p.id] ? <Check size={13} /> : null}
                </span>
                <span className="flex-1 text-[13px] font-semibold md:text-[15px]">{p.name}{p.locked ? <span className="ml-2 text-[11px] font-normal text-ink/50">included</span> : null}</span>
                <span className="text-[13px] font-bold tabular-nums md:text-[15px]">{p.locked ? "" : "+"}{inr(p.price)}</span>
              </button>
            ))}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <div className="eyebrow text-ink/50">Your look</div>
                <div className="font-serif text-4xl font-semibold tabular-nums">{inr(shown)}</div>
              </div>
              <button className="btn-velvet !px-5" onClick={addAll}>Add Complete Look to Bag</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
