import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { img, inr, narrow, LOOKS, PIECES, silk, WOMEN, type PieceKind, type Who } from "../data";
import { loadImg, make, weave, zariBand, folds, onNear } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, swipe, Wish } from "../components/ui";

/* place in the line: how far aside (in stage widths), how small, how high, how soft, how visible */
const PLACE = [[0, 1, 0, 0, 1], [0.27, 0.74, 0.04, 0, 1], [0.43, 0.6, 0.09, 1, 0.95], [0.53, 0.5, 0.13, 1, 0.6], [0.58, 0.42, 0.15, 1, 0]];
const mix = (a: number, k: number) => { const i = Math.min(3, Math.floor(a)), f = a - i; return PLACE[i][k] + (PLACE[i + 1][k] - PLACE[i][k]) * f; };
/* where she wears each piece, as fractions of her own picture: [dx from head, y, zoom] */
const SPOT: Record<PieceKind, [number, number, number]> = { saree: [0.1, 0.62, 1.55], blouse: [0.02, 0.22, 2.7], jhumka: [0.0, 0.085, 3.8], bangles: [0.03, 0.37, 3.1], belt: [0.05, 0.4, 2.6] };

const folded: Record<string, string> = {};
export function foldedSaree(id: Who) {
  if (folded[id]) return folded[id];
  const s = silk(id), c = make(420, 420), g = c.getContext("2d")!;
  const stack = (x: number, y: number, w: number, h: number, shade: number) => {
    g.save(); g.shadowColor = "rgba(40,10,0,.25)"; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = s.a; g.fillRect(x, y, w, h); g.restore();
    g.save(); g.translate(x, y); g.fillStyle = g.createPattern(weave(s), "repeat")!; g.fillRect(0, 0, w, h); g.fillStyle = `rgba(0,0,0,${shade})`; g.fillRect(0, 0, w, h); g.restore();
  };
  g.save(); g.translate(210, 210); g.rotate(-0.06); g.translate(-210, -210);
  stack(70, 52, 300, 300, 0.28); stack(55, 68, 300, 300, 0.12); stack(40, 84, 300, 300, 0);
  g.save(); g.translate(118, 84); g.rotate(Math.PI / 2); zariBand(g, s, 0, -62, 300, 58); g.restore();
  zariBand(g, s, 40, 310, 300, 74);
  folds(g, 40, 84, 300, 300, 3, 0.22);
  g.restore();
  const url = c.toDataURL("image/webp", 0.9);
  if (loadedZari[id]) folded[id] = url;
  return url;
}
const loadedZari: Record<string, boolean> = {};

export default function Look() {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState<PieceKind | null>(null);
  const [phonePick, setPhonePick] = useState<PieceKind>("saree");
  const [near, setNear] = useState(false);
  const [, setTick] = useState(0);
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), zoom = useRef<HTMLDivElement>(null);
  const turn = useRef({ v: 0 }), target = useRef(0), release = useRef(0);
  const look = LOOKS[at], s = silk(look.id);

  const render = useCallback(() => {
    const el = stage.current!, W = el.clientWidth, H = el.clientHeight, phone = narrow(), n = LOOKS.length;
    [...zoom.current!.children].forEach((c, i) => {
      let d = ((((i - turn.current.v) % n) + n * 1.5) % n) - n / 2;
      const a = Math.min(4, Math.abs(d)), sign = Math.sign(d);
      const e = c as HTMLElement, who = LOOKS[i].id;
      const tall = H * (phone ? 0.96 : 0.9) * mix(a, 1), wide = tall * WOMEN[who].r;
      const x = W * (phone ? 0.5 : 0.6) + sign * mix(a, 0) * W * (phone ? 1.22 : 1) - wide / 2;
      const y = H * (0.985 - mix(a, 2)) - tall;
      e.style.height = tall + "px"; e.style.width = wide + "px";
      e.style.transform = `translate3d(${x}px,${y}px,0)`;
      e.style.opacity = String(mix(a, 4)); e.style.zIndex = String(100 - Math.round(a * 10));
      e.style.setProperty("--soft", String(mix(a, 3)));
      e.dataset.front = a < 0.5 ? "1" : "";
    });
  }, []);

  const go = useCallback((delta: number) => {
    setHeld(null);
    target.current += delta;
    const n = LOOKS.length;
    setAt(((target.current % n) + n) % n);
    gsap.to(turn.current, { v: target.current, duration: 0.9, ease: "power3.out", onUpdate: render, overwrite: true });
  }, [render]);

  useEffect(() => onNear(root.current!, () => {
    setNear(true);
    Promise.all(LOOKS.map((l) => loadImg(silk(l.id).zari))).then(() => { LOOKS.forEach((l) => (loadedZari[l.id] = true)); setTick((t) => t + 1); });
  }), []);
  useEffect(() => {
    const ro = new ResizeObserver(render); ro.observe(stage.current!);
    actions.lookGo = (i = 0) => go(i - (((target.current % 8) + 8) % 8));
    actions.lookHold = (i = 0) => setHeld(PIECES[i]?.kind ?? null);
    render();
    return () => ro.disconnect();
  }, [render, go, near]);

  // hold a piece and the picture glides in to where she wears it
  useEffect(() => {
    const el = stage.current!, z = zoom.current!;
    if (!held) { z.style.transform = ""; el.classList.remove("close"); return; }
    const front = [...z.children].find((c) => (c as HTMLElement).dataset.front) as HTMLElement | undefined;
    if (!front) return;
    const [dx, y, k] = SPOT[held], meta = WOMEN[look.id];
    const m = new DOMMatrix(getComputedStyle(front).transform);
    const px = m.m41 + front.offsetWidth * (meta.hx + dx), py = m.m42 + front.offsetHeight * y;
    z.style.transform = `translate(${el.clientWidth / 2 - px * k}px, ${el.clientHeight * 0.45 - py * k}px) scale(${k})`;
    el.classList.add("close");
  }, [held, look.id]);

  const hold = (kind: PieceKind | null) => { clearTimeout(release.current); if (kind) setHeld(kind); else release.current = window.setTimeout(() => setHeld(null), 160); };
  const items = PIECES.map((p) => {
    const name = p.kind === "saree" ? `${s.name}` : p.kind === "blouse" ? `${s.tone} ${p.name}` : p.name;
    const image = p.kind === "saree" ? `w-${look.id}` : p.kind === "blouse" || p.kind === "bangles" ? `p-${p.kind}-${look.id}` : `p-${p.kind}`;
    return { kind: p.kind, name, price: p.price || s.price, image };
  });
  const full = items.reduce((t, i) => t + i.price, 0), deal = Math.round(full * 0.9);
  const bagItem = (i: (typeof items)[number]) => ({ id: `${i.kind}-${look.id}`, name: i.name, price: i.price, image: i.image });
  const src = (i: (typeof items)[number]) => (i.kind === "saree" ? (near ? foldedSaree(look.id) : "") : img(i.image));
  const picked = items.find((i) => i.kind === phonePick)!;

  return (
    <section id="looks" ref={root} className={`scene light looks ${held ? "holding" : ""}`}>
      <div className="head"><p className="eyebrow">Styled head to toe</p><h2>Try the <span className="shine">Look.</span></h2><p className="sub">Hold a piece to see how she wears it.</p></div>
      <div className="line-up" ref={stage} {...swipe(go)}>
        <div className="zoom" ref={zoom}>
          {LOOKS.map((l, i) => (
            <figure key={l.id} onClick={() => { let d = i - (((target.current % 8) + 8) % 8); if (d > 4) d -= 8; if (d < -4) d += 8; if (d) go(d); }}>
              {near ? <><img className="sharp" src={img(`w-${l.id}`)} alt={l.name} draggable={false} /><img className="soft" src={img(`soft-${l.id}`)} alt="" draggable={false} /></> : null}
            </figure>
          ))}
        </div>
      </div>
      <div className="look-nav">
        <button aria-label="Previous look" className="dot-btn" onClick={() => go(-1)}><ChevronLeft size={19} /></button>
        <div><h3>{look.name}</h3><p>{at + 1} of {LOOKS.length}</p></div>
        <button aria-label="Next look" className="dot-btn" onClick={() => go(1)}><ChevronRight size={19} /></button>
      </div>
      <div className="pieces">
        {items.map((i) => (
          <article key={i.kind} className={`${i.kind} ${held === i.kind ? "on" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && hold(i.kind)} onPointerLeave={(e) => e.pointerType === "mouse" && hold(null)}>
            {near ? <img src={src(i)} alt={i.name} draggable={false} /> : <span />}
            <div><h4>{i.name}</h4><p>{inr(i.price)}</p></div>
            <AddPill compact item={bagItem(i)} label={`Add ${i.name}`} />
          </article>
        ))}
      </div>
      <div className="phone-pieces">
        <div className="icons">
          {items.map((i) => (
            <button key={i.kind} aria-label={i.name} aria-pressed={phonePick === i.kind}
              onClick={() => { setPhonePick(i.kind); }}
              onPointerDown={() => hold(i.kind)} onPointerUp={() => hold(null)} onPointerCancel={() => hold(null)} onPointerLeave={() => hold(null)}>
              {near ? <img src={src(i)} alt="" draggable={false} /> : null}
            </button>
          ))}
        </div>
        <div className="picked"><span>{picked.name}</span><b>{inr(picked.price)}</b><AddPill compact item={bagItem(picked)} label={`Add ${picked.name}`} /></div>
      </div>
      <div className="look-total">
        <div><strong>{inr(deal)}</strong> <del>{inr(full)}</del><p>Five pieces, 10% less</p></div>
        <AddPill label="Add full look to bag" item={{ id: `look-${look.id}`, name: `${look.name}, full look`, price: deal, image: `w-${look.id}`, pos: "50% 12%" }} />
        <Wish id={`look-${look.id}`} />
      </div>
    </section>
  );
}
