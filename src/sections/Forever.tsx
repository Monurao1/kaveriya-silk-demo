import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img, inr, SILKS, WOMEN, type Silk } from "../data";
import { loadImg, make, onNear, weave, zariBand, flower } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Head, Wish } from "../components/ui";

const PAIR = ["#0f7a78", "#5a1a80", "#1d6b3a", "#8e1b2c", "#24308a", "#b0650a", "#7a1450", "#0b5563", "#a8243a", "#4a2a7a"];
const arts: Record<string, string> = {};
function art(s: Silk, i: number) {
  if (arts[s.id]) return arts[s.id];
  const c = make(420, 540), g = c.getContext("2d")!;
  g.fillStyle = PAIR[i % PAIR.length]; g.fillRect(0, 0, 420, 540);
  g.save(); g.globalAlpha = 0.1; g.fillStyle = g.createPattern(weave(s, 160), "repeat")!; g.fillRect(0, 0, 420, 540); g.restore();
  g.strokeStyle = "rgba(246,214,130,.55)"; g.lineWidth = 2;
  for (const r of [70, 104, 150, 196]) { g.beginPath(); g.arc(210, 200, r, 0, 7); g.stroke(); }
  for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.283; flower(g, 210 + Math.cos(a) * 173, 200 + Math.sin(a) * 173, 16, "rgba(246,214,130,.75)"); }
  for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283; g.beginPath(); g.ellipse(210 + Math.cos(a) * 126, 200 + Math.sin(a) * 126, 24, 9, a, 0, 7); g.stroke(); }
  zariBand(g, s, 0, 372, 420, 70);
  return (arts[s.id] = c.toDataURL("image/webp", 0.85));
}

const KINDS = ["All", "Kanjivaram", "Banarasi", "Paithani", "Soft silk"];
const PRICES: [string, (p: number) => boolean][] = [["Any price", () => true], ["Under ₹20,000", (p) => p < 20000], ["₹20,000 to ₹25,000", (p) => p >= 20000 && p <= 25000], ["Above ₹25,000", (p) => p > 25000]];
const TONES = ["Any colour", ...new Set(SILKS.map((s) => s.tone))];

export default function Forever() {
  const [kind, setKind] = useState("All"), [tone, setTone] = useState(TONES[0]), [price, setPrice] = useState(0);
  const [near, setNear] = useState(false);
  const fits = (k: string, t: string, p: number) => SILKS.filter((s) => (k === "All" || s.kind === k) && (t === TONES[0] || s.tone === t) && PRICES[p][1](s.price));
  const list = fits(kind, tone, price);
  const root = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  const m = useRef({ pos: 0, to: 0, x: null as number | null, start: 0, moved: 0, rise: 0, idle: 0 });
  const len = useRef(list.length); len.current = list.length;

  const step = useCallback((d: number) => { const o = m.current; o.to = Math.round(o.to) + d; o.idle = performance.now(); }, []);
  useEffect(() => onNear(root.current!, () => { Promise.all(SILKS.map((s) => loadImg(s.zari))).then(() => setNear(true)); }), []);
  useEffect(() => { const o = m.current; o.pos = o.to = 0; o.rise = 0; }, [kind, tone, price, near]);
  useEffect(() => {
    actions.forever = (d = 1) => step(d);
    let raf = 0, on = false, last = 0;
    const io = new IntersectionObserver((e) => (on = e[e.length - 1].isIntersecting), { threshold: 0.2 }); io.observe(root.current!);
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      const t = track.current;
      if (!on || !t || document.hidden) return;
      const o = m.current, n = len.current;
      if (o.x === null && n > 2 && ms - o.idle > 2800) { o.to = Math.round(o.to) + 1; o.idle = ms; }
      if (o.x === null) o.pos += (o.to - o.pos) * Math.min(1, dt * 6);
      o.rise = Math.min(1, o.rise + dt * 1.6);
      const cards = t.children as HTMLCollectionOf<HTMLElement>;
      const cw = cards[0]?.offsetWidth ?? 300, W = t.clientWidth;
      for (let i = 0; i < n && i < cards.length; i++) {
        const d = n > 2 ? ((((i - o.pos) % n) + n * 1.5) % n) - n / 2 : i - o.pos - (n - 1) / 2;
        const x = W / 2 + d * cw * 1.08 - cw / 2, a = Math.abs(d);
        const y = d * d * cw * 0.05 + (1 - o.rise) * (80 + a * 60);
        cards[i].style.transform = `translate3d(${x}px,${y}px,0) rotate(${d * 5.5}deg) scale(${1 - Math.min(a, 2) * 0.05})`;
        cards[i].style.opacity = String(o.rise);
        cards[i].style.zIndex = String(50 - Math.round(a * 4));
        cards[i].classList.toggle("mid", a < 0.5);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [step]);

  const o = m.current;
  const up = () => { if (o.x !== null) { o.x = null; o.to = Math.round(o.pos); o.idle = performance.now(); } };
  return (
    <section id="forever" ref={root} className="scene light forever">
      <Head eyebrow="All sarees" a="Find your" b="forever saree." />
      <div className="filters">
        <div className="chips">
          {KINDS.map((k) => <button key={k} className={kind === k ? "on" : ""} disabled={!fits(k, tone, price).length} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <div className="selects">
          <select aria-label="Colour" value={tone} onChange={(e) => setTone(e.target.value)}>{TONES.map((t) => <option key={t} disabled={!fits(kind, t, price).length}>{t}</option>)}</select>
          <select aria-label="Price" value={price} onChange={(e) => setPrice(+e.target.value)}>{PRICES.map(([p], i) => <option key={p} value={i} disabled={!fits(kind, tone, i).length}>{p}</option>)}</select>
        </div>
      </div>
      <div className="wheel" tabIndex={0} aria-label="Sarees. Use the arrow keys to move."
        onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}
        onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; o.x = e.clientX; o.start = o.pos; }}
        onPointerMove={(e) => { if (o.x !== null) o.pos = o.start - (e.clientX - o.x) / ((track.current!.children[0] as HTMLElement)?.offsetWidth ?? 300); }}
        onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
        <div ref={track}>
          {list.map((s) => (
            <article key={s.id} className="card" style={{ ["--c" as string]: PAIR[SILKS.indexOf(s) % PAIR.length] }}>
              <div className="card-art" style={near ? { backgroundImage: `url(${art(s, SILKS.indexOf(s))})` } : undefined} />
              {near ? <div className="card-woman" style={{ aspectRatio: `${WOMEN[s.id].r}` }}><img src={img(`w-${s.id}`)} alt={`Woman in ${s.name}`} draggable={false} /></div> : null}
              <Wish id={s.id} />
              <footer>
                <div><h3>{s.name}</h3><p>{inr(s.price)}</p></div>
                <AddPill compact item={{ id: `saree-${s.id}`, name: s.name, price: s.price, image: `w-${s.id}`, pos: "50% 15%" }} />
              </footer>
            </article>
          ))}
        </div>
      </div>
      <div className="wheel-nav">
        <button aria-label="Previous saree" className="dot-btn" onClick={() => step(-1)}><ChevronLeft size={19} /></button>
        <button aria-label="Next saree" className="dot-btn" onClick={() => step(1)}><ChevronRight size={19} /></button>
      </div>
    </section>
  );
}
