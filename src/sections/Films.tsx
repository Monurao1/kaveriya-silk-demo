import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { img, inr, silk, type Who } from "../data";
import { onNear } from "../lib/cloth";
import { actions, lenis } from "../lib/scroll";
import { AddPill, Head } from "../components/ui";

/* motion studies: a camera moving over our own photographs, told in three shots */
const FILMS: { id: Who; title: string; line: string }[] = [
  { id: "crimson", title: "Sindoor Vow", line: "Banarasi jaal in lamp light" }, { id: "teal", title: "Monsoon Walk", line: "Teal that turns with the rain" },
  { id: "mustard", title: "Marigold Morning", line: "Muhurtham gold, crimson edge" }, { id: "violet", title: "Violet Hour", line: "Silver gold on royal violet" },
  { id: "rose", title: "Rose Organza", line: "Sheer silk, antique border" }, { id: "ivory", title: "Temple Ivory", line: "Cream silk and broad kasavu" },
];
const SHOTS = [["50% 30%", 1, 1.12], ["46% 16%", 2.1, 2.35], ["55% 72%", 2.2, 1.7]] as const;

function Film({ id, play, shot }: { id: Who; play: boolean; shot?: number }) {
  if (shot === undefined) return <img src={img(`saree-hero-${id}`)} alt="" draggable={false} className={play ? "drift" : ""} />;
  const [o, a, b] = SHOTS[shot];
  return <img key={shot} src={img(`saree-hero-${id}`)} alt="" draggable={false} className="shot" style={{ transformOrigin: o, objectPosition: o, ["--a" as string]: a, ["--b" as string]: b }} />;
}

export default function Films() {
  const [near, setNear] = useState(false);
  const [mid, setMid] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [shot, setShot] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null), strip = useRef<HTMLDivElement>(null);
  const m = useRef({ pos: 0, to: 0, x: null as number | null, start: 0, moved: 0, idle: 0 });
  const n = FILMS.length, o = m.current;

  const step = useCallback((d: number) => { m.current.to = Math.round(m.current.to) + d; m.current.idle = performance.now(); }, []);
  useEffect(() => onNear(root.current!, () => setNear(true)), []);
  useEffect(() => {
    actions.film = (i = 0) => { setShot(0); setOpen(i); };
    actions.filmClose = () => setOpen(null);
    let raf = 0, on = false, last = 0;
    const io = new IntersectionObserver((e) => (on = e[e.length - 1].isIntersecting), { threshold: 0.2 }); io.observe(root.current!);
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      const s = strip.current;
      if (!on || !s || document.hidden) return;
      const o = m.current;
      if (o.x === null) {
        if (ms - o.idle > 3200) { o.to = Math.round(o.to) + 1; o.idle = ms; }
        o.pos += (o.to - o.pos) * Math.min(1, dt * 5);
      }
      const cards = s.children as HTMLCollectionOf<HTMLElement>, total = cards.length, W = s.clientWidth, cw = cards[0].offsetWidth;
      for (let i = 0; i < total; i++) {
        const d = ((((i - o.pos) % total) + total * 1.5) % total) - total / 2, a = Math.abs(d);
        const k = 1 - Math.min(a, 3) * 0.085;
        cards[i].style.transform = `translate3d(${W / 2 - cw / 2 + d * cw * 0.98}px,0,0) perspective(900px) rotateY(${-Math.max(-2.5, Math.min(2.5, d)) * 7}deg) scale(${k})`;
        cards[i].style.filter = `brightness(${1 - Math.min(a, 3) * 0.1})`;
        cards[i].style.zIndex = String(20 - Math.round(a * 3));
      }
      const c = ((Math.round(o.pos) % total) + total) % total;
      setMid(c);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const change = useCallback((d: number) => { setShot(0); setOpen((v) => (v === null ? v : (v + d + FILMS.length) % FILMS.length)); }, []);
  useEffect(() => {
    if (open === null) return;
    lenis?.stop();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") change(1); if (e.key === "ArrowLeft") change(-1); };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); lenis?.start(); };
  }, [open === null, change]);

  const two = [...FILMS, ...FILMS];
  const press = useRef({ t: 0, x: 0, y: 0 });
  const up = () => { if (o.x !== null) { o.x = null; o.to = Math.round(o.pos); o.idle = performance.now(); } };
  return (
    <section id="films" ref={root} className="scene light films">
      <Head eyebrow="The films" a="Silk," b="in motion." sub="Six drapes, seen the way they move. Tap the middle one to open it." />
      <div className="strip"
        onPointerDown={(e) => { o.x = e.clientX; o.start = o.pos; o.moved = 0; }}
        onPointerMove={(e) => { if (o.x !== null) { o.moved = Math.abs(e.clientX - o.x); o.pos = o.start - (e.clientX - o.x) / (strip.current!.children[0] as HTMLElement).offsetWidth; } }}
        onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
        <div ref={strip}>
          {two.map((f, i) => (
            <button key={i} className="film" aria-label={`Play ${f.title}`} onClick={() => { if (o.moved > 8) return; const total = two.length; const d = ((((i - mid) % total) + total * 1.5) % total) - total / 2; if (d === 0) { setShot(0); setOpen(i % n); } else step(d); }}>
              {near ? <Film id={f.id} play={Math.abs(((((i - mid) % two.length) + two.length * 1.5) % two.length) - two.length / 2) < 2} /> : null}
              <span><b>{f.title}</b><small>{f.line}</small></span>
              <i><Play size={16} fill="currentColor" /></i>
            </button>
          ))}
        </div>
      </div>
      <div className="wheel-nav">
        <button aria-label="Previous film" className="dot-btn" onClick={() => step(-1)}><ChevronLeft size={19} /></button>
        <button aria-label="Next film" className="dot-btn" onClick={() => step(1)}><ChevronRight size={19} /></button>
      </div>
      {open !== null ? createPortal(
        <div className={`story ${paused ? "paused" : ""}`} role="dialog" aria-modal="true" aria-label={FILMS[open].title} data-lenis-prevent>
          <div className="story-frame"
            onPointerDown={(e) => { press.current = { t: performance.now(), x: e.clientX, y: e.clientY }; setPaused(true); }}
            onPointerUp={(e) => {
              setPaused(false);
              if ((e.target as HTMLElement).closest("button")) return;
              const r = e.currentTarget.getBoundingClientRect();
              if (e.clientY - press.current.y > 90) return setOpen(null);
              if (performance.now() - press.current.t < 260) change(e.clientX - r.left < r.width * 0.35 ? -1 : 1);
            }}
            onPointerCancel={() => setPaused(false)}>
            <Film id={FILMS[open].id} play shot={shot} />
            <div className="bars">
              {SHOTS.map((_, i) => <b key={i}><i key={`${open}-${i}-${i === shot}`} className={i < shot ? "full" : i === shot ? "run" : ""} onAnimationEnd={() => (shot < SHOTS.length - 1 ? setShot(shot + 1) : change(1))} /></b>)}
            </div>
            <button className="dot-btn story-x" aria-label="Close" onClick={() => setOpen(null)}><X size={18} /></button>
            <div className="story-buy" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
              <h3>{FILMS[open].title}</h3><p>{silk(FILMS[open].id).name} · {inr(silk(FILMS[open].id).price)}</p>
              <AddPill item={{ id: `saree-${FILMS[open].id}`, name: silk(FILMS[open].id).name, price: silk(FILMS[open].id).price, image: `w-${FILMS[open].id}`, pos: "50% 15%" }} />
            </div>
          </div>
        </div>, document.body) : null}
    </section>
  );
}
