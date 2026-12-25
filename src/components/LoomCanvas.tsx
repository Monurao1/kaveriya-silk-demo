import { useEffect, useRef } from "react";
import { img } from "../data";

const W = 900, H = 640, X = 110, Y = 92, CW = 680, CH = 470;
const load = (src: string) => new Promise<HTMLImageElement>((done) => { const i = new Image(); i.onload = () => done(i); i.src = src; });
export type Dye = { hex: string; zari: string };

/** the finished length of cloth: body, both borders and the pallu, in real zari */
function cloth(body: Dye, border: Dye, pallu: Dye, art: Record<string, HTMLImageElement>) {
  const c = document.createElement("canvas"); c.width = CW; c.height = CH;
  const g = c.getContext("2d")!;
  const butta = (x: number, y: number, w: number) => g.drawImage(art.butta, x - w / 2, y - w * 0.64, w, w * 1.28);
  g.fillStyle = body.hex; g.fillRect(0, 0, CW, CH);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) butta(116 + k * 70 + (r % 2) * 35, 36 + r * 68, 30);
  // side borders: the zari strip turned to run along the warp
  const z = art[border.zari], bw = 70, row = z.height * 0.36; // only the floral row, so it reads as one continuous border
  for (const left of [true, false]) {
    g.save(); g.translate(left ? bw : CW - bw, 0); g.rotate(Math.PI / 2);
    const tile = bw * (z.width / row);
    for (let x = 0; x < CH; x += tile) g.drawImage(z, 0, 0, z.width, row, x, left ? 0 : -bw, tile + 1, bw);
    g.restore();
  }
  // pallu, woven first, so it sits at the bottom of the loom
  const top = CH - 128, p = art[pallu.zari];
  g.fillStyle = pallu.hex; g.fillRect(0, top, CW, 128);
  for (let x = 0; x < CW; x += 136) g.drawImage(p, 0, 0, p.width, p.height * 0.36, x, top + 4, 137, 52);
  for (let x = 40; x < CW; x += 75) butta(x, top + 92, 38);
  g.fillStyle = "#d9b64a"; for (const y of [top, top + 60, CH - 8]) g.fillRect(0, y, CW, 3);
  g.globalAlpha = 0.16; g.fillStyle = "#000"; for (let y = 0; y < CH; y += 3) g.fillRect(0, y, CW, 1);
  g.fillStyle = "#fff"; for (let x = 0; x < CW; x += 3) g.fillRect(x, 0, 1, CH);
  g.globalAlpha = 1;
  return c;
}

export default function LoomCanvas({ body, border, pallu }: { body: Dye; border: Dye; pallu: Dye }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const art = useRef<Record<string, HTMLImageElement> | null>(null);
  const weave = useRef<{ img: HTMLCanvasElement | null; from: number; at: number }>({ img: null, from: 0, at: 0 });
  const dyes = useRef({ body, border, pallu });
  dyes.current = { body, border, pallu };

  const rethread = (from: number) => {
    if (!art.current) return;
    const d = dyes.current;
    weave.current = { img: cloth(d.body, d.border, d.pallu, art.current), from, at: performance.now() };
  };
  useEffect(() => { rethread(0.3); }, [body.hex, border.hex, pallu.hex]);

  useEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d")!;
    let raf = 0, visible = false, alive = true, hand: number | null = null;
    Promise.all(["butta", "crimson", "emerald", "violet", "teal"].map((n) => load(img(`zari-${n}`)))).then(([butta, crimson, emerald, violet, teal]) => {
      if (!alive) return;
      art.current = { butta, crimson, emerald, violet, teal };
      rethread(0);
    });
    const beam = (x: number, y: number, w: number, h: number) => {
      const gr = g.createLinearGradient(x, y, w > h ? x : x + w, w > h ? y + h : y);
      gr.addColorStop(0, "#4a2510"); gr.addColorStop(0.4, "#9a5b2c"); gr.addColorStop(1, "#3a1c0b");
      g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, 9); g.fill();
    };
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const s = weave.current;
      if (!visible || !s.img) return;
      const now = performance.now();
      const k = Math.min(1, (now - s.at) / 3200), p = s.from + (1 - s.from) * (1 - (1 - k) ** 2);
      const line = Y + CH * (1 - p);
      g.clearRect(0, 0, W, H);
      beam(36, 20, 34, 600); beam(830, 20, 34, 600);
      g.strokeStyle = "rgba(150,110,70,.55)"; g.lineWidth = 1.2;
      for (let x = X; x <= X + CW; x += 7) { g.beginPath(); g.moveTo(x, 50); g.lineTo(x + Math.sin(x + now / 160) * (k < 1 ? 1.6 : 0.3), line); g.stroke(); }
      const sh = Math.max(1, CH * p);
      g.drawImage(s.img, 0, CH - sh, CW, sh, X, line, CW, sh);
      beam(20, 30, 860, 40); beam(20, Y + CH + 4, 860, 46);
      beam(X - 46, line - 17, CW + 92, 15); // the beater
      const sway = hand ?? 0.5 + 0.5 * Math.sin(now / (k < 1 ? 130 : 700));
      const sx = X + sway * (CW - 130);
      g.save(); g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 12; g.shadowOffsetY = 6;
      g.fillStyle = "#c98f4e"; g.beginPath(); g.ellipse(sx + 65, line - 28, 74, 13, 0, 0, 7); g.fill(); g.restore();
      g.fillStyle = "#d4af37"; g.fillRect(sx + 35, line - 33, 60, 9);
      g.strokeStyle = "#d4af37"; g.lineWidth = 2; g.beginPath(); g.moveTo(X, line - 2); g.lineTo(sx + 40, line - 27); g.stroke();
    };
    draw();
    const io = new IntersectionObserver((e) => {
      const on = e[e.length - 1].isIntersecting;
      if (on && !visible) rethread(0);
      visible = on;
    }, { threshold: 0.25 });
    io.observe(cv);
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); hand = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)); };
    const leave = () => { hand = null; };
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerleave", leave);
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerleave", leave); };
  }, []);

  return <canvas ref={ref} width={W} height={H} role="img" aria-label="Your custom weave being woven on the loom" className="block h-auto max-h-[34svh] w-full object-contain md:max-h-[68svh]" />;
}
