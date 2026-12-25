import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { HERO, img, inr, WOMEN, type Silk } from "../data";
import { HangingSilk, type Line } from "../lib/hang";
import { loadImg, weave } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Pill, swipe, Wish } from "../components/ui";
import { goTo } from "../components/Nav";

const headline = (w: number, h: number): Line[] => w / h < 0.85
  ? [
    { text: "Silk", x: 0.05, y: 0.19, size: 0.085, maxW: 0.42 }, { text: "for the", x: 0.05, y: 0.265, size: 0.068, maxW: 0.43 },
    { text: "woven", x: 0.95, y: 0.19, size: 0.075, align: "right", maxW: 0.45 }, { text: "divine.", x: 0.95, y: 0.265, size: 0.075, align: "right", maxW: 0.45 },
  ]
  : [
    { text: "Silk", x: 0.045, y: 0.34, size: 0.215, maxW: 0.33 }, { text: "for the", x: 0.045, y: 0.535, size: 0.19, maxW: 0.34 },
    { text: "woven", x: 0.965, y: 0.34, size: 0.205, align: "right", maxW: 0.35 }, { text: "divine.", x: 0.965, y: 0.535, size: 0.205, align: "right", maxW: 0.35 },
  ];

let swatchCache: Record<string, string> = {};
export const swatch = (s: Silk) => (swatchCache[s.id] ??= weave(s, 96).toDataURL());

export default function Hero() {
  const [index, setIndex] = useState(1);
  const host = useRef<HTMLDivElement>(null), oldW = useRef<HTMLImageElement>(null), newW = useRef<HTMLImageElement>(null), box = useRef<HTMLDivElement>(null);
  const hang = useRef<HangingSilk | null>(null);
  const cur = useRef(1), touched = useRef(false), tween = useRef<gsap.core.Tween | null>(null);

  const show = useCallback((next: number, dir = 1) => {
    const n = (next + HERO.length) % HERO.length;
    if (n === cur.current) return;
    tween.current?.progress(1);
    const s = HERO[n], h = hang.current, a = oldW.current!, b = newW.current!;
    cur.current = n; setIndex(n);
    loadImg(`w-${s.id}`).then(() => {
      if (cur.current !== n) return;
      b.src = img(`w-${s.id}`);
      h?.next(s);
      const f = { v: dir > 0 ? -0.18 : 1.18 };
      if (h) h.u.uDir.value = dir;
      tween.current = gsap.to(f, {
        v: dir > 0 ? 1.18 : -0.18, duration: 1.15, ease: "power2.inOut",
        onUpdate: () => {
          if (h) h.u.uFold.value = f.v;
          // the woman changes along the same line as the cloth
          const x = f.v * box.current!.clientWidth;
          for (const [el, isNew] of [[a, false], [b, true]] as const) {
            const cut = Math.min(el.clientWidth, Math.max(0, x - el.offsetLeft + el.clientWidth / 2));
            const left = (dir > 0) === isNew;
            el.style.clipPath = left ? `inset(0 ${el.clientWidth - cut}px 0 0)` : `inset(0 0 0 ${cut}px)`;
          }
        },
        onComplete: () => { a.src = b.src; a.style.clipPath = ""; b.style.clipPath = "inset(0 100% 0 0)"; h?.settle(s); },
      });
    });
  }, []);

  useEffect(() => {
    const el = host.current!, root = box.current!;
    try { hang.current = new HangingSilk(el, HERO[1]); } catch { el.style.background = HERO[1].a; }
    const h = hang.current;
    let raf = 0, on = true;
    const size = () => {
      if (!h) return;
      const w = root.clientWidth, t = root.clientHeight;
      h.size(w, t);
      h.u.uBand.value = w / t < 0.85 ? 0.09 : 0.125;
      h.u.uCell.value = w / t < 0.85 ? 0.115 : 0.17;
      h.write(headline(w, t), w, t);
    };
    const ro = new ResizeObserver(size); ro.observe(root);
    document.fonts.load('900 40px "Inter"').then(size);
    const io = new IntersectionObserver((e) => (on = e[e.length - 1].isIntersecting)); io.observe(root);
    const target = { x: 0.5, y: 0.6 };
    const move = (e: PointerEvent) => { const r = root.getBoundingClientRect(); target.x = (e.clientX - r.left) / r.width; target.y = 1 - (e.clientY - r.top) / r.height; };
    root.addEventListener("pointermove", move);
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!on || document.hidden || !h) return;
      const m = h.u.uMouse.value;
      m.x += (target.x - m.x) * 0.04; m.y += (target.y - m.y) * 0.04;
      h.draw(ms / 1000);
    };
    raf = requestAnimationFrame(loop);
    // until someone touches it, it shows its silks once by itself
    let shown = 0;
    const auto = window.setInterval(() => {
      if (touched.current || shown >= HERO.length || !on || document.hidden || document.querySelector(".intro, html.reel-mode")) return;
      shown++; show(cur.current + 1);
    }, 4200);
    actions.hero = (i = 0) => { touched.current = true; show(i); };
    return () => { cancelAnimationFrame(raf); clearInterval(auto); ro.disconnect(); io.disconnect(); root.removeEventListener("pointermove", move); h?.dispose(); };
  }, [show]);

  const step = (d: number) => { touched.current = true; show(cur.current + d, d); };
  const s = HERO[index];
  return (
    <section id="hero" className="scene hero" ref={box} {...swipe(step)}>
      <div ref={host} className="fill" />
      <h1 className="sr">Silk woven for the divine. Kaveriya handloom silk house.</h1>
      <div className="hero-woman" style={{ ["--r" as string]: WOMEN.magenta.r }}>
        <img ref={oldW} src={img("w-magenta")} alt={`Woman wearing ${s.name}`} />
        <img ref={newW} src={img("w-magenta")} alt="" style={{ clipPath: "inset(0 100% 0 0)" }} />
      </div>
      <div className="hero-left">
        <p>Handwoven silk sarees from the temple looms, bordered in zari.</p>
        <div>
          <Pill onClick={() => goTo("looks")}>Try the look</Pill>
          <Pill tone="white" onClick={() => goTo("rail")}>Browse the rack</Pill>
        </div>
      </div>
      <div className="hero-right">
        <div className="swatches">
          <button aria-label="Previous silk" className="arrow" onClick={() => step(-1)}><ChevronLeft size={20} /></button>
          {HERO.map((x, i) => <button key={x.id} aria-label={x.name} aria-pressed={i === index} className="sw" style={{ backgroundImage: `url(${swatch(x)})` }} onClick={() => { touched.current = true; show(i, i > cur.current ? 1 : -1); }} />)}
          <button aria-label="Next silk" className="arrow" onClick={() => step(1)}><ChevronRight size={20} /></button>
        </div>
        <div className="hero-buy" key={s.id}>
          <div><h3>{s.name}</h3><p>{s.note} <b>{inr(s.price)}</b></p></div>
          <div className="row">
            <Wish id={s.id} />
            <AddPill tone="white" item={{ id: `saree-${s.id}`, name: s.name, price: s.price, image: `w-${s.id}`, pos: "50% 15%" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
