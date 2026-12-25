import { useEffect, useState, type CSSProperties } from "react";
import { Play, X } from "lucide-react";
import { img, inr } from "../data";
import { actions, lenis } from "../lib/scroll";
import { useBag } from "../store";

/* each story is a slow camera move across one photograph */
const STORIES = [
  { id: "s-violet", title: "Violet Banarasi", price: 26200, image: "saree-hero-violet", from: ["46% 18%", 1.45], to: ["56% 46%", 1.14] },
  { id: "s-ivory", title: "Temple Kasavu", price: 21600, image: "saree-hero-ivory", from: ["56% 48%", 1.14], to: ["44% 18%", 1.48] },
  { id: "s-saffron", title: "Kesari Paithani", price: 28900, image: "saree-hero-saffron", from: ["62% 40%", 1.2], to: ["42% 24%", 1.36] },
  { id: "s-navy", title: "Neelambari Zari", price: 25400, image: "saree-hero-navy", from: ["42% 24%", 1.36], to: ["60% 44%", 1.16] },
  { id: "s-rose", title: "Gulabi Organza", price: 17800, image: "saree-hero-rose", from: ["58% 46%", 1.15], to: ["44% 20%", 1.42] },
  { id: "s-mustard", title: "Golden Muhurtham", price: 27400, image: "saree-hero-mustard", from: ["52% 18%", 1.46], to: ["46% 45%", 1.15] },
] as const;
const motion = (s: (typeof STORIES)[number], seconds: number) => ({
  "--o0": s.from[0], "--s0": s.from[1], "--o1": s.to[0], "--s1": s.to[1], animation: `drift ${seconds}s ease-in-out ${-seconds * 0.35}s infinite alternate`,
}) as unknown as CSSProperties;

export default function Stories() {
  const [open, setOpen] = useState<number | null>(null);
  const { add, notify } = useBag();
  useEffect(() => {
    actions.story = (n = 1) => setOpen(n);
    actions.storyClose = () => setOpen(null);
  }, []);
  useEffect(() => {
    if (open === null) return;
    lenis?.stop();
    const next = window.setTimeout(() => setOpen((v) => (v === null ? v : (v + 1) % STORIES.length)), 4000);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", key);
    return () => { window.clearTimeout(next); window.removeEventListener("keydown", key); lenis?.start(); };
  }, [open]);
  const s = open === null ? null : STORIES[open];
  return (
    <section id="stories" data-nav="dark" className="screen flex h-[100svh] min-h-[620px] flex-col justify-center bg-espresso text-ivory">
      <h2 className="m-0 px-4 text-center font-serif text-[clamp(44px,6vw,86px)] font-medium leading-none">Silk, <em className="gold-text pr-2">in motion.</em></h2>
      <div data-lenis-prevent-touch className="mt-8 flex snap-x gap-3 overflow-x-auto px-[10vw] pb-3 [scrollbar-width:none] md:justify-center md:gap-5 md:px-6">
        {STORIES.map((c, n) => (
          <button key={c.id} aria-label={`Play ${c.title}`} onClick={() => setOpen(n)} className="relative aspect-[9/16] h-[52svh] shrink-0 snap-center overflow-hidden rounded-2xl border border-gold/50 p-0 text-left text-ivory transition-transform hover:-translate-y-2 md:h-[min(56svh,24vw)]">
            <img src={img(c.image)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={motion(c, 6 + n * 0.6)} />
            <span aria-hidden className="sheen" style={{ animationDelay: `${-n * 0.7}s` }} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent to-50%" />
            <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 backdrop-blur-md"><Play size={18} fill="currentColor" /></span>
            <span className="absolute inset-x-2.5 bottom-3 whitespace-nowrap font-serif text-xl font-semibold leading-tight md:text-[clamp(13px,1.2vw,19px)]">{c.title}<span className="block font-sans text-xs text-goldsoft">{inr(c.price)}</span></span>
          </button>
        ))}
      </div>
      {s && open !== null ? (
        <div role="dialog" aria-label={s.title} className="fixed inset-0 z-[70] flex animate-[fadein_.4s_ease] items-center justify-center bg-black/90 backdrop-blur-xl" onClick={() => setOpen(null)}>
          <div className="relative h-[92svh] max-w-[94vw] overflow-hidden rounded-3xl" style={{ aspectRatio: "9 / 16" }} onClick={(e) => e.stopPropagation()}>
            <img key={s.id} src={img(s.image)} alt={s.title} className="absolute inset-0 h-full w-full object-cover" style={{ ...motion(s, 4), animationIterationCount: 1, animationFillMode: "forwards" }} />
            <div aria-hidden className="sheen" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent to-40%" />
            <div className="absolute inset-x-3 top-3 flex gap-1">
              {STORIES.map((c, n) => <span key={c.id} className="h-1 flex-1 overflow-hidden rounded bg-white/30"><span key={`${open}-${n}`} className="block h-full bg-white" style={n === open ? { animation: "fill 4s linear forwards" } : { width: n < open ? "100%" : 0 }} /></span>)}
            </div>
            <button aria-label="Close story" onClick={() => setOpen(null)} className="absolute top-7 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/40"><X size={18} /></button>
            <button aria-label="Next story" onClick={() => setOpen((open + 1) % STORIES.length)} className="absolute top-20 right-0 bottom-28 w-1/2 bg-transparent" />
            <div className="absolute inset-x-4 bottom-5 flex items-end justify-between gap-3">
              <div><div className="font-serif text-3xl font-semibold leading-tight">{s.title}</div><div className="font-bold text-goldsoft">{inr(s.price)}</div></div>
              <button className="shrink-0 rounded-full bg-gold px-5 py-3 text-xs font-bold text-espresso" onClick={() => { add({ id: s.id, name: s.title, price: s.price, image: s.image, pos: "50% 45%" }); notify(`${s.title} added to your bag`); }}>Add to Bag</button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
