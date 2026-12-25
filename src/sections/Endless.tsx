import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Ribbon, { type Spin } from "../components/Ribbon";
import { inr, RIBBON } from "../data";
import { useBag } from "../store";

export default function Endless() {
  const [i, setI] = useState(0);
  const spin = useRef<Spin>({ scroll: 0, drag: 0 });
  const root = useRef<HTMLElement>(null);
  const last = useRef<number | null>(null);
  const { add, notify } = useBag();
  const onFront = useCallback((n: number) => setI(n), []);
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", scrub: true, onUpdate: (s) => { spin.current.scroll = s.progress * 2.6; } });
    return () => st.kill();
  }, []);
  const f = RIBBON[i];
  return (
    <section ref={root} id="endless" data-nav="dark" className="screen h-[100svh] min-h-[620px] touch-pan-y text-ivory"
      onPointerDown={(e) => { last.current = e.clientX; }}
      onPointerMove={(e) => { if (last.current !== null) { spin.current.drag -= (e.clientX - last.current) / 260; last.current = e.clientX; } }}
      onPointerUp={() => { last.current = null; }} onPointerLeave={() => { last.current = null; }}>
      <Ribbon spin={spin} onFront={onFront} />
      <h2 className="pointer-events-none absolute left-5 top-20 m-0 font-serif text-[clamp(46px,7vw,110px)] font-medium leading-[0.94] md:left-[5vw] md:top-24">
        One endless<br /><em className="gold-text pr-2">saree.</em>
      </h2>
      <div className="absolute inset-x-4 bottom-20 mx-auto flex max-w-[560px] items-center justify-between gap-4 rounded-2xl border border-gold/50 bg-black/50 p-4 backdrop-blur-xl md:bottom-10 md:p-5">
        <div key={f.title} className="animate-[fadein_.5s_ease]" aria-live="polite">
          <div className="font-serif text-[26px] font-semibold leading-tight md:text-3xl">{f.title}</div>
          <div className="text-lg font-semibold text-goldsoft">{inr(f.price)}</div>
        </div>
        <button className="shrink-0 rounded-full bg-gold px-5 py-3 text-[13px] font-bold text-espresso"
          onClick={() => { add({ id: `ribbon-${i}`, name: f.title, price: f.price, image: f.img, pos: "50% 45%" }); notify(`${f.title} added to your bag`); }}>
          Add to Bag
        </button>
      </div>
    </section>
  );
}
