import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { inr, silk, SILKS, type Who } from "../data";
import { loadImg, make, onNear, useStage, weave, zariBand, folds } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Head } from "../components/ui";
import { swatch } from "./Hero";

const PARTS = ["Border", "Body", "Pallu"] as const;
const RAW: Who = "ivory";
type Row = [Who, Who, Who | null];

export default function Loom() {
  const [picks, setPicks] = useState<Who[]>([]);
  const [near, setNear] = useState(false);
  const root = useRef<HTMLElement>(null);
  const o = useRef({ picks: [] as Who[], rows: [] as Row[], shuttle: 0, goal: 0, beat: 0, travel: 0, lastX: 0, pallu: 0, idle: 0, lift: 0, tiles: {} as Record<string, { body: HTMLCanvasElement; border: HTMLCanvasElement }> });
  o.current.picks = picks;

  const tile = (id: Who) => (o.current.tiles[id] ??= (() => {
    const s = silk(id), border = make(240, 60);
    zariBand(border.getContext("2d")!, s, 0, 6, 240, 54);
    return { body: weave(s), border };
  })());
  const throwRow = useCallback(() => {
    const s = o.current, [a, b, c] = s.picks;
    s.shuttle = s.shuttle ? 0 : 1; s.beat = 1;
    for (let i = 0; i < 3; i++) s.rows.unshift([a ?? RAW, b ?? RAW, c ?? null]);
    if (s.rows.length > 90) s.rows.length = 90;
  }, []);
  const pick = useCallback((id: Who) => setPicks((p) => (p.length < 3 && !p.includes(id) ? [...p, id] : p)), []);
  const reset = useCallback(() => { setPicks([]); o.current.lift = 0; o.current.rows = []; }, []);

  useEffect(() => onNear(root.current!, () => { Promise.all(SILKS.map((s) => loadImg(s.zari))).then(() => { o.current.tiles = {}; setNear(true); }); }), []);
  useEffect(() => { actions.loomPick = (i = 0) => pick((["crimson", "teal", "mustard"] as Who[])[i]); actions.loomReset = reset; }, [pick, reset]);
  useEffect(() => { if (picks.length === 3) o.current.pallu = 26; else if (picks.length) o.current.pallu = 10; }, [picks]);

  const ref = useStage((g, t, w, h, dt) => {
    const s = o.current;
    g.clearRect(0, 0, w, h);
    if (!s.rows.length) { s.shuttle = 0; for (let i = 0; i < 90; i++) s.rows.push([s.picks[0] ?? RAW, s.picks[1] ?? RAW, null]); }
    s.idle += dt;
    if (s.pallu > 0 && s.idle > 0.07) { s.idle = 0; s.pallu--; throwRow(); }
    else if (s.idle > 1.1 && s.picks.length < 3) { s.idle = 0; throwRow(); }
    s.lift += ((s.picks.length === 3 && s.pallu === 0 ? 1 : 0) - s.lift) * Math.min(1, dt * 1.6);
    s.beat *= Math.exp(-dt * 7);
    s.goal += (s.shuttle - s.goal) * Math.min(1, dt * 9);
    const cx = w / 2, cw = Math.min(w * 0.9, h * 0.9), far = h * 0.04, beam = h * 0.46, L = 1 - s.lift;
    g.save(); g.globalAlpha = 1 - s.lift * 0.75;
    const wood = (x: number, y: number, ww: number, hh: number) => { const gr = g.createLinearGradient(x, y, ww > hh ? x : x + ww, ww > hh ? y + hh : y); gr.addColorStop(0, "#a5673a"); gr.addColorStop(0.5, "#7c4520"); gr.addColorStop(1, "#4f2a12"); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, ww, hh, 3); g.fill(); };
    // uprights and far frame
    for (const d of [-1, 1]) { wood(cx + d * cw * 0.34 - 6, far, 12, beam); wood(cx + d * cw * 0.55 - 9, h * 0.2, 18, h * 0.8); }
    wood(cx - cw * 0.37, far + 14, cw * 0.74, 12); wood(cx - cw * 0.37, far + h * 0.12, cw * 0.74, 9);
    // warp threads running into the room
    const [bd, by] = [s.picks[0] ?? RAW, s.picks[1] ?? RAW];
    for (let i = 0; i <= 110; i++) {
      const u = i / 110 - 0.5, edge = Math.abs(u) > 0.39;
      g.strokeStyle = silk(edge ? bd : by)[i % 2 ? "a" : "b"]; g.lineWidth = 1.1; g.globalAlpha = (1 - s.lift * 0.75) * 0.85;
      g.beginPath(); g.moveTo(cx + u * cw * 0.62, h * 0.1 + Math.sin(i * 1.3 + t) * 0.6); g.lineTo(cx + u * cw, beam); g.stroke();
    }
    g.globalAlpha = 1 - s.lift * 0.75;
    // reed
    const reed = beam - h * 0.11 + s.beat * h * 0.07;
    wood(cx - cw * 0.56, reed, cw * 1.12, 10); wood(cx - cw * 0.56, reed - h * 0.05, cw * 1.12, 6);
    // shuttle
    const sx = cx - cw * 0.42 + s.goal * cw * 0.84;
    g.fillStyle = "#8d5327"; g.beginPath(); g.ellipse(sx, beam - 12, cw * 0.07, 8, 0, 0, 7); g.fill(); g.fillStyle = silk(by).a; g.fillRect(sx - cw * 0.025, beam - 16, cw * 0.05, 7);
    g.restore();
    // the cloth: every row remembers the silks it was woven with
    g.save();
    g.translate(cx, beam - s.lift * h * 0.3); g.rotate(Math.sin(t * 1.2) * 0.02 * s.lift);
    const full = h - beam - h * 0.03, rh = Math.max(3, full / 60);
    const bw = cw * 0.1;
    for (let r = 0; r < s.rows.length; r++) {
      const y = r * rh; if (y > full) break;
      const [a, b, c] = s.rows[r], wave = Math.sin(t * 2 + r * 0.14) * s.lift * 9 * (r / 40);
      const x = -cw / 2 + wave, body = c ? tile(c).body : tile(b).body;
      g.drawImage(body, 0, (r * rh) % 230, 240, Math.min(rh, 240), x + bw, y, cw / 2 - bw, rh + 0.8);
      g.drawImage(body, 0, (r * rh) % 230, 240, Math.min(rh, 240), x + cw / 2, y, cw / 2 - bw, rh + 0.8);
      if (c && r % 9 < 3) { g.fillStyle = "rgba(242,207,119,.85)"; g.fillRect(x + bw, y, cw - bw * 2, rh * 0.6); }
      const bt = tile(a).border;
      for (const [bx, flip] of [[x, 1], [x + cw - bw, -1]] as const) {
        g.save(); g.translate(bx + bw / 2, y); g.scale(flip, 1);
        g.drawImage(bt, ((r * rh * 2) % 230), 0, 10, 60, -bw / 2, 0, bw, rh + 0.8);
        g.fillStyle = silk(a).border; g.fillRect(-bw / 2, 0, bw * 0.28, rh + 0.8);
        g.fillStyle = "#eecb73"; g.fillRect(-bw * 0.22, 0, bw * 0.08, rh + 0.8);
        if (r % 4 < 2) g.fillRect(bw * 0.02, 0, bw * 0.34, rh * 0.8);
        g.restore();
      }
    }
    folds(g, -cw / 2, 0, cw, Math.min(full, s.rows.length * rh), 6, 0.1 + 0.22 * s.lift, t * s.lift);
    zariBand(g, silk(s.picks[2] ?? bd), -cw / 2, Math.min(full, s.rows.length * rh) - h * 0.075, cw, h * 0.06);
    g.restore();
    g.save(); g.globalAlpha = L; wood(cx - cw * 0.6, beam - 8, cw * 1.2, 17); g.restore();
  });

  const total = picks.reduce((a, id) => a + silk(id).price, 0), deal = Math.round(total * 0.9 / 10) * 10;
  return (
    <section id="loom" ref={root} className="scene light loom">
      <div className="loom-copy">
        <Head eyebrow="Weave your own" a="Three silks," b="one weave." sub="Move across the loom to throw the shuttle. Choose any three silks and take them home at 10% off." />
        <p className="loom-ask">{picks.length < 3 ? `Now a silk for the ${PARTS[picks.length].toLowerCase()}` : "Your saree, fresh off the loom"}</p>
        <div className="skeins">
          {SILKS.map((s) => { const i = picks.indexOf(s.id); return <button key={s.id} aria-label={s.name} aria-pressed={i >= 0} disabled={picks.length === 3 && i < 0} style={near ? { backgroundImage: `url(${swatch(s)})` } : { background: s.a }} onClick={() => (i >= 0 ? setPicks(picks.filter((x) => x !== s.id)) : pick(s.id))}>{i >= 0 ? <em>{i + 1}</em> : null}</button>; })}
        </div>
        <div className="parts">
          {PARTS.map((p, i) => <div key={p} className={picks[i] ? "set" : i === picks.length ? "next" : ""}><small>{p}{picks[i] ? <button aria-label={`Remove ${p}`} onClick={() => setPicks(picks.filter((x) => x !== picks[i]))}><X size={12} /></button> : null}</small><b>{picks[i] ? silk(picks[i]).name : "Waiting for a silk"}</b></div>)}
        </div>
        <div className="loom-total">
          {picks.length ? <><strong>{inr(deal)}</strong> <del>{inr(total)}</del></> : <strong>Pick a silk</strong>}
          {picks.length < 3 ? <span>{3 - picks.length} more to weave</span> : null}
        </div>
        {picks.length === 3 ? (
          <div className="row">
            <AddPill label="Add all three to bag" item={picks.map((id, i) => ({ id: `loom-${id}-${PARTS[i]}`, name: `${silk(id).name} (${PARTS[i]} weave)`, price: Math.round(silk(id).price * 0.9 / 10) * 10, image: `w-${id}`, pos: "50% 30%" }))} />
            <button className="pill white" onClick={reset}><span>Weave another</span><i><RotateCcw size={14} /></i></button>
          </div>
        ) : null}
      </div>
      <canvas ref={ref} className="loom-canvas" onPointerMove={(e) => { const s = o.current; if (Math.abs(e.clientX - s.lastX) > e.currentTarget.clientWidth * 0.22 && picks.length < 3) { s.lastX = e.clientX; s.idle = 0; throwRow(); } }} />
    </section>
  );
}
