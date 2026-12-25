import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import Silk from "../components/Silk";
import { img, inr, SILKS } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

export default function Hero() {
  const [i, setI] = useState(0);
  const { add, notify } = useBag();
  const s = SILKS[i];
  useEffect(() => { actions.hero = (n = 0) => setI(n); }, []);
  return (
    <section id="hero" data-nav="dark" className="screen h-[100svh] min-h-[620px] text-ivory">
      <Silk base={s.base} lit={s.lit} gold={s.gold} zari={s.zari} />
      <div aria-hidden className="absolute left-1/2 top-[20svh] h-[100svh] w-[min(640px,86vw)] -translate-x-1/2 rounded-t-full border border-gold/35 shadow-[inset_0_0_0_14px_rgba(212,175,55,0.07)]" />
      <h1 className="pointer-events-none absolute inset-0 m-0 font-serif font-semibold leading-[0.86] drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
        <span className="gold-text absolute left-4 top-[84px] pr-3 pb-3 text-[clamp(68px,min(13vw,23svh),240px)] md:left-[3.5vw] md:top-[15svh]">Silk <br className="hidden md:block" />for the</span>
        <span className="gold-text absolute right-4 top-[calc(84px+clamp(60px,11.5vw,80px))] pr-3 pb-4 text-[clamp(84px,min(14vw,26svh),262px)] italic md:right-[3vw] md:top-[32svh]">divine.</span>
      </h1>
      {SILKS.map((c, n) => (
        <img key={c.id} src={img(`saree-hero-${c.id}-cut`)} alt={n === i ? `Model draped in ${c.name}` : ""}
          className="pointer-events-none absolute bottom-0 left-1/2 h-[74svh] max-w-none drop-shadow-[0_22px_30px_rgba(0,0,0,0.45)] transition-all duration-1000 ease-[cubic-bezier(.22,1,.36,1)] md:h-[94svh]"
          style={{ opacity: n === i ? 1 : 0, transform: `translateX(calc(-52% + ${n === i ? 0 : n < i ? -46 : 46}px))` }} />
      ))}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/70 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 overflow-hidden whitespace-nowrap border-t border-gold/50 bg-[#2a0309]/90 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-goldsoft">
        <div className="inline-block animate-[ticker_28s_linear_infinite]">
          {[0, 1].map((k) => <span key={k}>Pure Kanjivaram · Banarasi brocade · Korvai temple borders · Handloom since 1968 · Free insured delivery across India ·&nbsp;</span>)}
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-20 flex flex-col gap-3 md:inset-x-[4vw] md:bottom-20 md:flex-row md:items-end md:justify-between">
        <div className="order-2 flex items-end justify-between gap-4 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-xl md:order-1 md:w-[370px] md:p-5">
          <div key={s.id} className="min-w-0 animate-[fadein_.7s_ease]">
            <div className="eyebrow text-goldsoft">{s.weave.split(" · ")[0]}</div>
            <div className="mt-1 font-serif text-[26px] font-semibold leading-tight md:text-3xl">{s.name}</div>
            <div className="mt-1 text-lg font-semibold">{inr(s.price)}</div>
          </div>
          <button aria-label={`Add ${s.name} to bag`} className="flex shrink-0 items-center gap-2 rounded-full bg-ivory px-4 py-3 text-[13px] font-bold text-velvet"
            onClick={() => { add({ id: `hero-${s.id}`, name: s.name, price: s.price, image: `saree-hero-${s.id}`, pos: "50% 45%" }); notify(`${s.name} added to your bag`); }}>
            Add <ArrowRight size={15} />
          </button>
        </div>
        <div role="radiogroup" aria-label="Silk colour" className="order-1 flex flex-wrap items-center justify-center gap-2 md:order-2 md:max-w-[330px] md:justify-end">
          {SILKS.map((c, n) => (
            <button key={c.id} role="radio" aria-checked={n === i} aria-label={c.name} onClick={() => setI(n)}
              className={`flex items-center gap-2 rounded-full border p-2.5 text-xs font-semibold backdrop-blur-md transition md:px-3 md:py-2 ${n === i ? "border-goldsoft bg-black/45 px-3.5 text-ivory" : "border-white/20 bg-black/20 text-ivory/70"}`}>
              <span className="h-3.5 w-3.5 rounded-full ring-1 ring-white/40" style={{ background: c.dot }} />
              <span className={n === i ? "" : "max-md:hidden"}>{c.pill}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
