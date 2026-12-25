import { useEffect, useRef, useState } from "react";
import { img, MOODS, narrow, silk, type Silk } from "../data";
import { flower, useStage, zariBand, loadImg, onNear } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { Head, Pill } from "../components/ui";
import { goTo } from "../components/Nav";

/* a cusped temple arch, in 0..1 of its box */
const ARCH = "M.03 1 V.27 C.03 .22 .07 .2 .12 .195 C.1 .14 .2 .11 .29 .11 C.31 .06 .43 .055 .5 .008 C.57 .055 .69 .06 .71 .11 C.8 .11 .9 .14 .88 .195 C.93 .2 .97 .22 .97 .27 V1 Z";

/** the curtain keeps its width: pulled aside, the same cloth gathers into tighter folds */
function Curtain({ s, open }: { s: Silk; open: boolean }) {
  const v = useRef({ x: 0, speed: 0, goal: 0 });
  v.current.goal = open ? 1 : 0;
  const ref = useStage((g, t, w, h, dt) => {
    const o = v.current;
    o.speed += ((o.goal - o.x) * 38 - o.speed * 9) * dt; o.x += o.speed * dt;
    g.clearRect(0, 0, w, h);
    const rows = 34, n = 6;
    for (const side of [0, 1]) {
      const edge = (y: number) => {
        const f = y / h, tie = Math.exp(-Math.pow((f - 0.62) / 0.24, 2));
        const pinch = 0.2 + 0.4 * Math.min(1, f * 2.1) + 0.14 * tie - (f > 0.66 ? 0.26 * (f - 0.66) / 0.34 : 0);
        const swing = Math.sin(t * 1.3 + f * 4 + side * 2) * 1.6 * f - o.speed * 14 * f * f;
        return (w / 2) * (1 - o.x * pinch) + 0.6 + swing;
      };
      g.save();
      if (side) { g.translate(w, 0); g.scale(-1, 1); }
      for (let k = 0; k < n; k++) {
        g.beginPath();
        for (let r = 0; r <= rows; r++) { const y = (r / rows) * h; g.lineTo((edge(y) * k) / n, y); }
        for (let r = rows; r >= 0; r--) { const y = (r / rows) * h; g.lineTo((edge(y) * (k + 1)) / n + 0.6, y); }
        g.closePath();
        const x0 = ((w / 2) * (1 - o.x * 0.7) * k) / n, fw = ((w / 2) * (1 - o.x * 0.7)) / n;
        const gr = g.createLinearGradient(x0, 0, x0 + fw, 0);
        gr.addColorStop(0, s.a); gr.addColorStop(0.5, s.b); gr.addColorStop(0.62, s.b); gr.addColorStop(1, s.a);
        g.fillStyle = gr; g.fill();
        const sh = g.createLinearGradient(x0, 0, x0 + fw, 0);
        sh.addColorStop(0, "rgba(20,0,8,.62)"); sh.addColorStop(0.52, "rgba(255,230,200,.2)"); sh.addColorStop(1, "rgba(20,0,8,.62)");
        g.fillStyle = sh; g.fill();
      }
      for (let r = 2; r < 15; r++) for (let k = 0; k < 3; k++) {
        const y = (r / 16) * h, e = edge(y);
        flower(g, e * ((k + 0.5 + (r % 2) * 0.4) / 3.3), y, Math.max(2, Math.min(w * 0.028, 5)), "rgba(240,206,120,.8)");
      }
      // zari on the free edge and along the foot
      g.strokeStyle = "#e9c56a"; g.lineWidth = Math.max(3, w * 0.035); g.beginPath();
      for (let r = 0; r <= rows; r++) { const y = (r / rows) * h; g.lineTo(edge(y) - g.lineWidth / 2, y); }
      g.stroke();
      g.save(); g.beginPath(); g.rect(0, h * 0.86, edge(h * 0.93), h * 0.14); g.clip();
      zariBand(g, s, 0, h * 0.885, w / 2, h * 0.095); g.restore();
      if (o.x > 0.4) { const y = h * 0.62, e = edge(y); g.fillStyle = "#e9c56a"; g.fillRect(0, y - 3, e + 2, 6); }
      g.restore();
    }
  });
  return <canvas ref={ref} className="curtain" />;
}

export default function Arches() {
  const [open, setOpen] = useState(-1);
  const [near, setNear] = useState(false);
  const root = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null);
  const hands = useRef(0);
  const touch = (i: number) => { hands.current = performance.now(); setOpen(i); };

  useEffect(() => onNear(root.current!, () => { setNear(true); MOODS.forEach((m) => loadImg(silk(m.id).zari)); }), []);
  useEffect(() => {
    actions.arch = (i = 0) => touch(i);
    let on = false;
    const io = new IntersectionObserver((e) => { on = e[e.length - 1].intersectionRatio > 0.5; if (on && !hands.current) setOpen((v) => (v < 0 ? 0 : v)); }, { threshold: [0, 0.55] });
    io.observe(root.current!);
    // left alone, they open one after another
    const auto = window.setInterval(() => { if (on && performance.now() - hands.current > 7000 && !document.querySelector("html.reel-mode") && !narrow()) setOpen((v) => (v + 1) % 6); }, 2600);
    return () => { io.disconnect(); clearInterval(auto); };
  }, []);
  // on phones it is a row to swipe, and the arch in the middle opens
  const onScroll = () => {
    const r = row.current!;
    if (!narrow()) return;
    const mid = r.scrollLeft + r.clientWidth / 2;
    const i = [...r.children].findIndex((c) => { const e = c as HTMLElement; return mid >= e.offsetLeft && mid < e.offsetLeft + e.offsetWidth; });
    if (i >= 0) touch(i);
  };
  useEffect(() => {
    const r = row.current!;
    if (narrow() && open >= 0) { const c = r.children[open] as HTMLElement; const goal = c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2; if (Math.abs(r.scrollLeft - goal) > c.offsetWidth * 0.6) r.scrollTo({ left: goal, behavior: "smooth" }); }
  }, [open]);

  return (
    <section id="moods" ref={root} className="scene light moods">
      <svg width="0" height="0" aria-hidden><clipPath id="arch" clipPathUnits="objectBoundingBox"><path d={ARCH} /></clipPath></svg>
      <Head eyebrow="The Kaveriya archive, since 1968" a="Six moods." b="Timeless drapes." sub="Six windows, six silks. Draw a curtain aside to see who is wearing it." />
      <div className="arches" ref={row} onScroll={onScroll} data-lenis-prevent-horizontal>
        {MOODS.map((m, i) => (
          <div key={m.id} className={`arch ${open === i ? "open" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && touch(i)} onClick={() => touch(i)}
            onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5)); }}>
            <div className="arch-window">
              <div className="arch-room">
                <div className="arch-wall" /><div className="arch-door" />
                {near ? <img src={img(`w-${m.id}`)} alt={`${m.title}: woman in ${silk(m.id).name}`} /> : null}
              </div>
              {near ? <Curtain s={silk(m.id)} open={open === i} /> : null}
              <div className="arch-cta">
                <p>{m.line}</p>
                <Pill tone="white" onClick={() => goTo(m.to.slice(1))}>Step inside</Pill>
              </div>
            </div>
            <svg className="arch-frame" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden><path d={ARCH} /><path d={ARCH} className="in" /></svg>
            <button className="arch-name" onFocus={() => touch(i)}>{m.title}</button>
          </div>
        ))}
      </div>
    </section>
  );
}
