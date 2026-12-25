import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { inr, SILKS, type Silk } from "../data";
import { flower, folds, loadImg, make, onNear, useStage, weave, zariBand } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Head } from "../components/ui";

type Piece = { id: string; name: string; price: number; s: Silk; type: "saree" | "blouse" };
const NAMES = ["Temple Border", "Jaal Weave", "Butta Drape", "Korvai Silk"];
function rail(type: "All" | "Sarees" | "Blouses"): Piece[] {
  const sarees = [...SILKS, ...SILKS.slice(0, 8).map((s, i) => ({ ...s, pattern: (["check", "stripe", "butta", "plain"] as const)[(i + 1) % 4], a: SILKS[(i + 3) % 10].a, b: s.b, zari: SILKS[(i + 5) % 10].zari }))]
    .map((s, i) => ({ id: `rail-${i}`, name: `${s.tone} ${NAMES[i % 4]}`, price: s.price - (i % 5) * 700, s, type: "saree" as const }));
  const blouses = SILKS.map((s, i) => ({ id: `blouse-${i}`, name: `${s.tone} Brocade Blouse`, price: 2600 + (i % 4) * 400, s, type: "blouse" as const }));
  return type === "Sarees" ? sarees : type === "Blouses" ? blouses : [...sarees, ...blouses.slice(0, 6)].sort((a, b) => ((a.id.length * 7 + a.price) % 11) - ((b.id.length * 7 + b.price) % 11));
}

const W = 300, H = 520;
const drawn: Record<string, HTMLCanvasElement> = {};
/** a folded saree or a blouse on its wooden hanger */
function hung(p: Piece, back = false) {
  const key = p.id + p.name + back;
  if (drawn[key]) return drawn[key];
  const c = make(W, H), g = c.getContext("2d")!, s = p.s;
  g.lineCap = "round";
  g.strokeStyle = "#b9a06a"; g.lineWidth = 5; g.beginPath(); g.arc(150, 26, 17, Math.PI * 0.85, Math.PI * 2.25); g.lineTo(150, 62); g.stroke();
  const wood = g.createLinearGradient(0, 55, 0, 100); wood.addColorStop(0, "#c58a55"); wood.addColorStop(1, "#6d3f1f");
  const body = () => {
    g.beginPath();
    if (p.type === "blouse") {
      g.moveTo(96, 84); g.quadraticCurveTo(150, 150, 204, 84); g.lineTo(262, 104); g.lineTo(292, 196); g.lineTo(240, 214); g.lineTo(224, 176); g.lineTo(218, 318); g.quadraticCurveTo(150, 334, 82, 318); g.lineTo(76, 176); g.lineTo(60, 214); g.lineTo(8, 196); g.lineTo(38, 104);
    } else {
      g.moveTo(46, 90); g.quadraticCurveTo(150, 72, 254, 90); g.lineTo(272, 490); for (let x = 272; x >= 28; x -= 30.5) g.quadraticCurveTo(x - 15, 506 + (x % 3) * 3, x - 30.5, 492); g.closePath();
    }
  };
  g.save(); body(); g.clip();
  g.fillStyle = g.createPattern(weave(s, 120), "repeat")!; g.fillRect(0, 0, W, H);
  if (p.type === "saree") {
    zariBand(g, s, 0, 436 - (+p.id.split("-")[1] % 3) * 34, W, 44 + (+p.id.split("-")[1] % 3) * 12);
    const n = +p.id.split("-")[1];
    g.save(); g.translate(back ? 244 : 92 + ((n * 53) % 150), 60); g.rotate(Math.PI / 2); zariBand(g, s, 20, 0, 420, 18 + (n % 4) * 9); g.restore();
    if (back) zariBand(g, s, 0, 150, W, 120);
    folds(g, 20, 0, 260, H, 5, 0.34, back ? 2 : 0);
    const top = g.createLinearGradient(0, 78, 0, 130); top.addColorStop(0, "rgba(255,240,215,.35)"); top.addColorStop(0.35, "rgba(0,0,0,.28)"); top.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = top; g.fillRect(0, 70, W, 70);
  } else {
    zariBand(g, s, 0, 290, W, 30);
    if (back) { g.fillStyle = "#fbf7f0"; g.beginPath(); g.ellipse(150, 150, 44, 62, 0, 0, 7); g.fill(); }
    else for (let y = 150; y < 290; y += 22) flower(g, 150, y, 5, "#f2d27e");
    folds(g, 0, 0, W, H, 3, 0.25, 1);
  }
  g.restore();
  g.strokeStyle = wood; g.lineWidth = 13; g.beginPath(); g.moveTo(42, 100); g.quadraticCurveTo(150, 48, 258, 100); g.stroke();
  drawn[key] = c;
  return c;
}

export default function Rail() {
  const [type, setType] = useState<"All" | "Sarees" | "Blouses">("All");
  const [sel, setSel] = useState<number | null>(null);
  const [back, setBack] = useState(false), [fit, setFit] = useState("");
  const items = useMemo(() => rail(type), [type]);
  const root = useRef<HTMLElement>(null);
  const sim = useRef({ a: [] as number[], v: [] as number[], in: 0, off: 0, max: 0, x: 0, px: -999, down: null as number | null, moved: 0, gap: 40, size: 1, top: 0, hover: -1, grow: 0 });
  const selRef = useRef(sel); selRef.current = sel;

  useEffect(() => onNear(root.current!, () => { Promise.all(SILKS.map((s) => loadImg(s.zari))).then(() => { for (const k in drawn) delete drawn[k]; }); }), []);
  useEffect(() => { const o = sim.current; o.a = []; o.v = []; o.off = 0; o.in = 0; setSel(null); }, [type]);
  useEffect(() => {
    actions.railPick = (i = 3) => { setSel(i); setBack(false); setFit(""); };
    actions.railFlip = () => setBack((b) => !b);
    actions.railReset = () => setSel(null);
  }, []);

  const canvas = useStage((g, t, w, h, dt) => {
    g.clearRect(0, 0, w, h);
    const o = sim.current, n = items.length, phone = w < 800;
    const ph = Math.min(h * 0.86, phone ? w * 1.15 : 560), k = ph / H, pw = W * k;
    const gap = phone ? Math.max(34, pw * 0.27) : Math.max(46, (w - pw) / (n * 0.92));
    o.gap = gap; o.size = k; o.top = h * 0.06; o.max = Math.max(0, (n - 1) * gap + pw * 0.7 - w);
    o.off = Math.max(0, Math.min(o.max, o.off));
    o.in = Math.min(1, o.in + dt * 0.8);
    const slide = Math.pow(1 - o.in, 3) * w;
    // the brass rail
    const y = o.top + 26 * k;
    const br = g.createLinearGradient(0, y - 6, 0, y + 6); br.addColorStop(0, "#f7e3a6"); br.addColorStop(0.5, "#b8862f"); br.addColorStop(1, "#6e4c17");
    g.fillStyle = br; g.fillRect(0, y - 9, w, 8);
    o.grow += ((selRef.current !== null ? 1 : 0) - o.grow) * Math.min(1, dt * 7);
    const start = Math.max(pw * 0.36, (w - ((n - 1) * gap)) / 2);
    for (let i = 0; i < n; i++) {
      const x = start + i * gap - o.off + slide;
      if (x < -pw || x > w + pw) continue;
      o.a[i] ??= -0.25 - Math.random() * 0.2; o.v[i] ??= 0;
      const d = x - o.px;
      if (Math.abs(d) < gap * 1.3) o.v[i] += (d > 0 ? 1 : -1) * Math.min(2.4, Math.abs(o.x) * 0.012) * (1 - Math.abs(d) / (gap * 1.3)) * 0.4 + o.x * 0.0012;
      o.v[i] += (Math.sin(t * 0.9 + i) * 0.05 - o.a[i] * 16 - o.v[i] * 2.4) * dt;
      if (i + 1 < n && o.a[i] - (o.a[i + 1] ?? 0) > 0.16) { const p = (o.a[i] - o.a[i + 1]) * 0.8; o.v[i] -= p * dt * 10; o.v[i + 1] = (o.v[i + 1] ?? 0) + p * dt * 10; }
      o.a[i] += o.v[i] * dt;
      if (selRef.current === i) continue;
      const hot = o.hover === i ? 1 : 0;
      g.save();
      g.translate(x, y - 9);
      g.rotate(o.a[i] * 0.55);
      g.globalAlpha = 1 - o.grow * 0.82;
      // seen at an angle, so the clothes overlap like on a real rail
      const sq = hot ? 0.82 : 0.5 + 0.06 * Math.sin(i * 1.7);
      g.transform(sq, hot ? 0 : 0.06, -o.v[i] * 0.04, 1, 0, 0);
      g.shadowColor = "rgba(50,20,5,.28)"; g.shadowBlur = 14; g.shadowOffsetX = 6;
      g.drawImage(hung(items[i]), -pw / 2, -10 * k, pw, ph);
      g.restore();
    }
    o.x *= 0.85;
    const s = selRef.current;
    if (s !== null && items[s]) {
      const gx = phone ? w / 2 : w * 0.33, e = o.grow;
      const from = start + s * gap - o.off, x = from + (gx - from) * e;
      g.save(); g.translate(x, y - 9 + e * 4); g.rotate(Math.sin(t * 1.4) * 0.025);
      g.shadowColor = "rgba(50,20,5,.3)"; g.shadowBlur = 30; g.shadowOffsetY = 16;
      const sc = (0.5 + 0.5 * e) * (phone ? 0.9 : 1.08);
      g.transform(sc, 0, 0, phone ? 0.9 : 1, 0, 0);
      g.drawImage(hung(items[s], back), -pw / 2, -10 * k, pw, ph);
      g.restore();
    }
  });

  const at = (x: number) => { const o = sim.current, w = canvas.current!.clientWidth, n = items.length, pw = W * o.size; const start = Math.max(pw * 0.36, (w - (n - 1) * o.gap) / 2); const i = Math.round((x + o.off - start) / o.gap); return i >= 0 && i < n ? i : -1; };
  const move = (e: React.PointerEvent) => {
    const o = sim.current, r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left;
    o.x = o.px === -999 ? 0 : x - o.px; o.px = x;
    if (o.down !== null) { o.off -= o.x; o.moved += Math.abs(o.x); } else if (e.pointerType === "mouse") o.hover = at(x);
  };
  const o = sim.current;
  const p = sel !== null ? items[sel] : null;
  const shift = (d: number) => (p ? setSel((v) => ((v! + d) % items.length + items.length) % items.length) : (o.off += d * o.gap * 4, o.x = -d * 60, o.px = canvas.current!.clientWidth / 2));
  return (
    <section id="rail" ref={root} className={`scene light rack ${p ? "taken" : ""}`}>
      <Head a="Every silk," b="on the rail." sub="Brush your hand through the silks, or take one off the rail." />
      <div className="rail-area">
        <canvas ref={canvas} className="fill drag"
          onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); o.down = e.clientX; o.px = e.clientX - r.left; o.moved = 0; }}
          onPointerMove={move}
          onPointerUp={(e) => { const x = e.clientX - e.currentTarget.getBoundingClientRect().left; if (o.moved < 8) { if (p) setSel(null); else { const i = at(x); if (i >= 0) { setSel(i); setBack(false); setFit(""); } } } o.down = null; if (e.pointerType !== "mouse") o.px = -999; }}
          onPointerLeave={() => { o.down = null; o.px = -999; o.hover = -1; }} />
        {p ? (
          <div className="rail-card">
            <p className="eyebrow">{p.type === "saree" ? p.s.kind : "Ready to wear"}</p>
            <h3>{p.name}</h3><strong>{inr(p.price)}</strong>
            <div className="seg">{["Front", "Back"].map((v, i) => <button key={v} className={back === !!i ? "on" : ""} onClick={() => setBack(!!i)}>{v}</button>)}</div>
            <div className="sizes">{(p.type === "saree" ? ["5.5 m", "6.3 m with blouse"] : ["34", "36", "38", "40", "42"]).map((v) => <button key={v} className={fit === v ? "on" : ""} onClick={() => setFit(v)}>{v}</button>)}</div>
            <AddPill item={{ id: p.id + (fit ? `-${fit}` : ""), name: p.name + (fit ? `, ${fit}` : ""), price: p.price, image: p.type === "saree" ? `w-${p.s.id}` : `p-blouse-${p.s.id}`, pos: "50% 30%" }} />
          </div>
        ) : null}
        {p ? <button className="dot-btn rail-close" aria-label="Put it back" onClick={() => setSel(null)}><X size={18} /></button> : null}
      </div>
      <div className="rail-tabs">
        <button aria-label="Earlier" className="dot-btn" onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
        <div className="chips">{(["All", "Sarees", "Blouses"] as const).map((v) => <button key={v} className={type === v ? "on" : ""} onClick={() => setType(v)}>{v}</button>)}</div>
        <button aria-label="Later" className="dot-btn" onClick={() => shift(1)}><ChevronRight size={18} /></button>
      </div>
    </section>
  );
}
