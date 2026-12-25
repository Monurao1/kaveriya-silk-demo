import { useEffect, useRef, useState } from "react";
import { inr, silk, WOMEN, type Who } from "../data";
import { loadImg, loaded, make, useStage } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Wish } from "../components/ui";

const BRIDES: { id: Who; name: string; price: number }[] = [
  { id: "crimson", name: "Sindoor Muhurtham Silk", price: 38500 }, { id: "mustard", name: "Manjal Kalyanam Silk", price: 42000 },
  { id: "magenta", name: "Rani Nischayam Silk", price: 36800 }, { id: "ivory", name: "Temple Vow Ivory", price: 34200 },
  { id: "emerald", name: "Pachai Muhurtham Silk", price: 39600 }, { id: "saffron", name: "Arakku Paithani", price: 44800 },
  { id: "violet", name: "Reception Brocade", price: 41200 },
];

/** the stone corridor before dawn, drawn once per size */
function corridor(w: number, h: number) {
  const c = make(w, h), g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#2a1a10"); bg.addColorStop(0.7, "#4a2f1b"); bg.addColorStop(1, "#22140b");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const cx = w / 2, vy = h * 0.5;
  for (let i = 6; i >= 0; i--) {
    const k = Math.pow(0.76, i), aw = Math.max(w * 0.62, h * 0.62) * k, top = vy - h * 0.46 * k, foot = vy + h * 0.44 * k;
    const tone = 56 + (6 - i) * 10;
    for (const side of [-1, 1]) {
      const x = cx + side * aw, pw = 62 * k;
      const col = g.createLinearGradient(x - pw / 2, 0, x + pw / 2, 0);
      col.addColorStop(0, `rgb(${tone * 0.6},${tone * 0.42},${tone * 0.3})`); col.addColorStop(0.45, `rgb(${tone * 1.9},${tone * 1.4},${tone})`); col.addColorStop(1, `rgb(${tone * 0.5},${tone * 0.34},${tone * 0.24})`);
      g.fillStyle = col; g.fillRect(x - pw / 2, top + aw * 0.28, pw, foot - top - aw * 0.28);
      for (let y = top + aw * 0.3; y < foot; y += 46 * k) { g.fillStyle = "rgba(15,8,4,.5)"; g.fillRect(x - pw * 0.66, y, pw * 1.32, 7 * k); g.fillStyle = "rgba(255,210,150,.14)"; g.fillRect(x - pw * 0.66, y - 3 * k, pw * 1.32, 3 * k); }
      g.fillStyle = `rgb(${tone},${tone * 0.7},${tone * 0.48})`; g.fillRect(x - pw * 0.8, foot - 16 * k, pw * 1.6, 22 * k);
    }
    g.strokeStyle = `rgb(${tone * 1.3},${tone * 0.95},${tone * 0.66})`; g.lineWidth = 34 * k;
    g.beginPath(); g.moveTo(cx - aw, top + aw * 0.3); g.quadraticCurveTo(cx - aw * 0.8, top - h * 0.02 * k, cx, top - h * 0.06 * k); g.quadraticCurveTo(cx + aw * 0.8, top - h * 0.02 * k, cx + aw, top + aw * 0.3); g.stroke();
    g.strokeStyle = "rgba(20,10,4,.45)"; g.lineWidth = 3 * k; g.stroke();
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? "255,220,170" : "0,0,0"},.06)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  return c;
}

function lamp(g: CanvasRenderingContext2D, x: number, y: number, s: number, lit: number, t: number) {
  const brass = g.createLinearGradient(x - s * 0.3, 0, x + s * 0.3, 0);
  brass.addColorStop(0, "#5a3d10"); brass.addColorStop(0.4, lit ? "#ffe39a" : "#b08a3a"); brass.addColorStop(1, "#4a310c");
  g.fillStyle = brass;
  const oval = (dy: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y + dy * s, rx * s, ry * s, 0, 0, 7); g.fill(); };
  oval(0, 0.3, 0.09); oval(-0.1, 0.18, 0.07); g.fillRect(x - s * 0.04, y - s * 1.05, s * 0.08, s);
  oval(-0.45, 0.1, 0.05); oval(-0.7, 0.07, 0.04); oval(-1.08, 0.28, 0.1);
  g.fillStyle = "#2a1a08"; oval(-1.1, 0.2, 0.05);
  if (lit > 0.02) {
    const fx = x, fy = y - s * 1.16, f = lit * (1 + Math.sin(t * 13 + x) * 0.08 + Math.sin(t * 7.3 + x * 2) * 0.06);
    const gl = g.createRadialGradient(fx, fy - s * 0.15, 0, fx, fy - s * 0.15, s * 0.9);
    gl.addColorStop(0, `rgba(255,190,80,${0.55 * lit})`); gl.addColorStop(1, "rgba(255,150,40,0)");
    g.fillStyle = gl; g.fillRect(fx - s, fy - s, s * 2, s * 2);
    const flame = (r: number, hh: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(fx, fy - s * hh * f); g.bezierCurveTo(fx + s * r, fy - s * hh * 0.35, fx + s * r, fy + s * 0.04, fx, fy + s * 0.04); g.bezierCurveTo(fx - s * r, fy + s * 0.04, fx - s * r, fy - s * hh * 0.35, fx, fy - s * hh * f); g.fill(); };
    flame(0.15, 0.5, "#ff9b22"); flame(0.085, 0.32, "#ffe27a"); flame(0.04, 0.16, "#fffbe8");
  }
}

export default function Bridal() {
  const [lit, setLit] = useState<number[]>([]);
  const [last, setLast] = useState(-1);
  const state = useRef({ lit: [] as number[], glow: Array(7).fill(0), last: -1, reveal: 0, hand: { x: -999, y: -999 }, base: null as HTMLCanvasElement | null, dark: make(2, 2), tmp: make(2, 2), petals: Array.from({ length: 34 }, () => [Math.random(), Math.random(), Math.random()]), size: "" });
  const root = useRef<HTMLElement>(null);

  const light = (i: number) => {
    const o = state.current;
    if (o.last !== i) o.reveal = 0;
    o.last = i; setLast(i);
    if (!o.lit.includes(i)) { o.lit = [...o.lit, i]; setLit(o.lit); }
  };
  useEffect(() => {
    actions.lamp = (i = 0) => light(i);
    BRIDES.forEach((b) => loadImg(`w-${b.id}`));
    // the first lamp lights itself when the room comes into view
    const io = new IntersectionObserver((e) => { if (e[0].intersectionRatio > 0.6 && !state.current.lit.length) setTimeout(() => !state.current.lit.length && light(3), 500); }, { threshold: [0, 0.65] });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  const lampAt = (i: number, w: number, h: number) => {
    const phone = w < 800, span = phone ? w * 0.94 : Math.min(w * 0.46, 660), cx = phone ? w / 2 : w * 0.5;
    return { x: cx - span / 2 + (span * (i + 0.5)) / 7, y: h * (phone ? 0.74 : 0.95) - Math.sin((i / 6) * Math.PI) * -h * 0.012, s: Math.min(phone ? w * 0.11 : h * 0.1, 76) };
  };

  const ref = useStage((g, t, w, h, dt) => {
    const o = state.current, phone = w < 800;
    const key = `${w}x${h}`;
    if (o.size !== key) { o.size = key; o.base = corridor(w, h); o.dark = make(w / 3, h / 3); }
    g.drawImage(o.base!, 0, 0, w, h);
    const cx = w / 2, floor = h * (phone ? 0.73 : 0.9), tall = h * (phone ? 0.5 : 0.76), top = floor - tall;
    // marigold arch
    const rx = Math.min(w * (phone ? 0.36 : 0.15), tall * 0.36), springY = top + rx * 0.8;
    const bead = (x: number, y: number, r: number, i: number) => { g.fillStyle = ["#e8760c", "#f79a10", "#c95a08"][i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,220,120,.5)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, 7); g.fill(); };
    for (let i = 0; i <= 80; i++) {
      const a = Math.PI + (i / 80) * Math.PI;
      bead(cx + Math.cos(a) * rx, springY + Math.sin(a) * rx * 0.95, rx * 0.062 + (i % 2) * 2, i);
    }
    for (let y = springY; y < floor; y += rx * 0.1) { bead(cx - rx, y, rx * 0.062, Math.round(y)); bead(cx + rx, y, rx * 0.062, Math.round(y / 2)); }
    // the bride steps out of the dark
    o.reveal = Math.min(1, o.reveal + dt * 0.8);
    if (o.last >= 0) {
      const b = BRIDES[o.last], p = loaded[`w-${b.id}`];
      if (p?.width) {
        const bh = tall * 0.92, bw = bh * WOMEN[b.id].r, k = 0.965 + 0.035 * o.reveal;
        g.save(); g.globalAlpha = o.reveal; g.shadowColor = "rgba(10,4,0,.6)"; g.shadowBlur = 40;
        g.drawImage(p, cx - (bw * k) / 2, floor - bh * k, bw * k, bh * k);
        g.restore();
      }
    }
    // darkness, with a hole for every flame
    const d = o.dark, dg = d.getContext("2d")!;
    dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, d.width, d.height);
    dg.fillStyle = "rgba(8,4,8,.74)"; dg.fillRect(0, 0, d.width, d.height);
    dg.globalCompositeOperation = "destination-out";
    const hole = (x: number, y: number, r: number, a: number) => { const gr = dg.createRadialGradient(x / 3, y / 3, 0, x / 3, y / 3, r / 3); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)"); dg.fillStyle = gr; dg.fillRect(0, 0, d.width, d.height); };
    const reach = Math.max(w * 0.2, h * 0.34);
    for (let i = 0; i < 7; i++) {
      o.glow[i] += ((o.lit.includes(i) ? 1 : 0) - o.glow[i]) * Math.min(1, dt * 3);
      const l = lampAt(i, w, h);
      if (o.glow[i] > 0.01) hole(l.x, l.y - l.s, reach * (1 + Math.sin(t * 9 + i * 3) * 0.02), 0.62 * o.glow[i]);
    }
    if (o.last >= 0) hole(cx, top + tall * 0.42, tall * 0.7, 0.92 * o.reveal);
    hole(o.hand.x, o.hand.y, Math.max(150, w * 0.13), 0.9);
    g.drawImage(d, 0, 0, w, h);
    g.save(); g.globalCompositeOperation = "soft-light";
    g.fillStyle = `rgba(255,150,50,${0.25 + 0.05 * o.lit.length})`; g.fillRect(0, 0, w, h); g.restore();
    for (let i = 0; i < 7; i++) { const l = lampAt(i, w, h); lamp(g, l.x, l.y, l.s, o.glow[i], t); }
    for (const [px, py, ph] of o.petals) {
      const y = ((py + t * (0.025 + ph * 0.03)) % 1.1) * h, x = (px + Math.sin(t * 0.7 + ph * 9) * 0.02) * w;
      g.save(); g.translate(x, y); g.rotate(t * (ph - 0.5) * 3 + ph * 6); g.fillStyle = `rgba(242,${120 + ph * 80},30,.75)`; g.beginPath(); g.ellipse(0, 0, 5, 2.6 + Math.sin(t * 3 + ph * 9) * 1.4, 0, 0, 7); g.fill(); g.restore();
    }
    if (o.hand.x > 0) { const s = 26; g.fillStyle = "#c79b45"; g.beginPath(); g.ellipse(o.hand.x, o.hand.y + 10, s * 0.6, s * 0.2, 0, 0, 7); g.fill(); g.fillStyle = "#ffb23a"; g.beginPath(); g.ellipse(o.hand.x, o.hand.y - 2, 5, 11 + Math.sin(t * 15) * 1.5, 0, 0, 7); g.fill(); g.fillStyle = "#fff6c8"; g.beginPath(); g.ellipse(o.hand.x, o.hand.y + 2, 2.4, 5, 0, 0, 7); g.fill(); }
  });

  const move = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    state.current.hand = { x, y };
    for (let i = 0; i < 7; i++) { const l = lampAt(i, r.width, r.height); if (Math.hypot(x - l.x, y - (l.y - l.s * 1.1)) < l.s * 0.55) light(i); }
  };
  const b = last >= 0 ? BRIDES[last] : null;
  return (
    <section id="bridal" ref={root} className="scene dark bridal">
      <canvas ref={ref} className="fill" onPointerMove={move} onPointerDown={move} onPointerLeave={() => (state.current.hand = { x: -999, y: -999 })} />
      <header className="head">
        <h2>The Bridal <span className="shine">Collection.</span></h2>
        <p className="sub">Carry the flame. Touch a lamp and its bride steps into the light.</p>
        <p className="flames">{BRIDES.map((_, i) => <i key={i} className={lit.includes(i) ? "on" : ""} />)}<small>{lit.length} of 7 lamps</small></p>
      </header>
      <div className="lamp-buttons">
        {BRIDES.map((x, i) => <button key={x.id} aria-label={`Light lamp ${i + 1}: ${x.name}`} onClick={() => light(i)} onFocus={() => light(i)} style={{ ["--i" as string]: i }} />)}
      </div>
      {b ? (
        <div className="bride-info" key={b.id}>
          <h3>{b.name}</h3><p>{silk(b.id).kind} · {silk(b.id).note}</p><strong>{inr(b.price)}</strong>
          <div className="row"><AddPill item={{ id: `bridal-${b.id}`, name: b.name, price: b.price, image: `w-${b.id}`, pos: "50% 15%" }} /><Wish id={`bridal-${b.id}`} /></div>
        </div>
      ) : null}
    </section>
  );
}
