/** every woven thing on the page is drawn from the same recipe: threads, butta, zari, folds */
import { useEffect, useRef } from "react";
import { img, type Silk } from "../data";

const cache: Record<string, Promise<HTMLImageElement>> = {};
export const loaded: Record<string, HTMLImageElement> = {};
export const loadImg = (name: string) =>
  (cache[name] ??= new Promise((done) => {
    const i = new Image();
    i.onload = () => { loaded[name] = i; done(i); };
    i.onerror = () => done(i);
    i.src = img(name);
  }));

export const make = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
};

/** body cloth of one silk, seamless in both directions at 240px */
export function weave(s: Silk, size = 240) {
  const c = make(size, size), g = c.getContext("2d")!, u = size / 240;
  g.fillStyle = s.a; g.fillRect(0, 0, size, size);
  const band = (x: number, y: number, w: number, h: number, col: string, al: number) => { g.globalAlpha = al; g.fillStyle = col; g.fillRect(x * u, y * u, w * u, h * u); };
  if (s.pattern === "check") for (let i = 0; i < 240; i += 60) { band(i, 0, 26, 240, s.b, 0.75); band(0, i, 240, 26, s.b, 0.55); band(i + 34, 0, 3, 240, "#f2cf77", 0.8); band(0, i + 34, 240, 3, "#f2cf77", 0.6); }
  if (s.pattern === "stripe") for (let i = 0; i < 240; i += 30) { band(i, 0, 11, 240, s.b, 0.8); band(i + 17, 0, 2, 240, "#f2cf77", 0.7); }
  if (s.pattern === "shot") for (let i = 0; i < 240; i += 48) band(i, 0, 22, 240, s.b, 0.5);
  g.globalAlpha = 0.13;
  for (let i = 0; i < size; i += 3) { g.fillStyle = i % 2 ? "#000" : "#fff"; g.fillRect(i, 0, 1, size); g.fillRect(0, i, size, 1); }
  g.globalAlpha = 1;
  if (s.pattern === "butta" || s.pattern === "shot" || s.pattern === "plain") {
    const gold = s.pattern === "plain" ? "#a9822f" : "#efcb72";
    for (const [x, y] of [[60, 60], [180, 180]]) flower(g, x * u, y * u, (s.pattern === "plain" ? 6 : 13) * u, gold);
  }
  return c;
}

export function flower(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  g.fillStyle = col;
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate(x, y); g.rotate((k * Math.PI) / 4);
    g.beginPath(); g.ellipse(0, -r * 0.66, r * 0.22, r * 0.4, 0, 0, 7); g.fill(); g.restore();
  }
  g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill();
}

/** a temple zari border of height h across width w; uses the real zari photo once it is in */
export function zariBand(g: CanvasRenderingContext2D, s: Silk, x: number, y: number, w: number, h: number) {
  g.fillStyle = s.border; g.fillRect(x, y, w, h);
  const z = loaded[s.zari];
  if (z && z.width) {
    const tw = (z.width / z.height) * h;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0, k = 0; i < w; i += tw, k++) {
      g.save(); g.translate(x + i + (k % 2 ? tw : 0), y); g.scale(k % 2 ? -1 : 1, 1); g.drawImage(z, 0, 0, tw + 0.5, h); g.restore();
    }
    g.restore();
  }
  g.fillStyle = "#eecb73";
  g.fillRect(x, y, w, Math.max(1, h * 0.04)); g.fillRect(x, y + h * 0.96, w, Math.max(1, h * 0.04));
  const step = h * 0.24;
  for (let i = 0; i < w; i += step) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + step / 2, y - step * 0.7); g.lineTo(x + i + step, y); g.fill(); }
}

/** soft vertical folds laid over whatever is already drawn */
export function folds(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, n: number, depth = 0.45, phase = 0) {
  const step = w / n;
  for (let i = 0; i < n; i++) {
    const x0 = x + i * step, shift = Math.sin(i * 2.3 + phase) * 0.12;
    const gr = g.createLinearGradient(x0, 0, x0 + step, 0);
    gr.addColorStop(0, `rgba(10,0,6,${depth})`);
    gr.addColorStop(0.42 + shift, `rgba(255,236,205,${depth * 0.42})`);
    gr.addColorStop(0.6 + shift, "rgba(255,255,255,0)");
    gr.addColorStop(1, `rgba(10,0,6,${depth})`);
    g.fillStyle = gr; g.fillRect(x0, y, step + 1, h);
  }
}

/** size a canvas to its box and draw only while it is on screen and the tab is open */
export function useStage(
  draw: (g: CanvasRenderingContext2D, t: number, w: number, h: number, dt: number) => void,
  setup?: (canvas: HTMLCanvasElement) => void | (() => void),
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!;
    let w = 1, h = 1, raf = 0, on = false, last = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio, 1.7);
      w = c.clientWidth || 1; h = c.clientHeight || 1;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const io = new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; }, { rootMargin: "80px" });
    io.observe(c);
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      if (on && !document.hidden) fn.current(g, ms / 1000, w, h, dt);
    };
    raf = requestAnimationFrame(loop);
    const undo = setup?.(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); undo?.(); };
  }, []);
  return ref;
}

/** true once the element has come near the screen; heavy sections wake up only then */
export function onNear(el: Element, fn: () => void) {
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: "700px" });
  io.observe(el);
  return () => io.disconnect();
}
