import { useEffect, useRef, useState } from "react";
import { BRAND, SILKS, YEAR } from "../data";
import { HangingSilk } from "../lib/hang";
import { loadImg, onNear } from "../lib/cloth";
import { goTo } from "../components/Nav";

const red = { ...SILKS[0], a: "#4a0410", b: "#7d0c1c" };

export default function Footer() {
  const [sent, setSent] = useState(false);
  const root = useRef<HTMLElement>(null), host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let h: HangingSilk | null = null, raf = 0, on = false, ro: ResizeObserver | null = null, io: IntersectionObserver | null = null;
    const el = root.current!;
    const target = { x: 0.5, y: 0.6 };
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); target.x = (e.clientX - r.left) / r.width; target.y = 1 - (e.clientY - r.top) / r.height; };
    const unwatch = onNear(el, () => {
      Promise.all([loadImg(red.zari), document.fonts.load('900 40px "Inter"')]).then(() => {
        try { h = new HangingSilk(host.current!, red); } catch { return; }
        const size = () => {
          const w = el.clientWidth, t = el.clientHeight, phone = w / t < 0.85;
          h!.size(w, t); h!.u.uBand.value = phone ? 0.08 : 0.13; h!.u.uCell.value = 0.2;
          h!.write([{ text: BRAND, x: 0.5, y: phone ? 0.21 : 0.4, size: phone ? 0.11 : 0.34, align: "center", maxW: 0.9 }], w, t);
        };
        h.u.uReveal.value = 0;
        ro = new ResizeObserver(size); ro.observe(el); size();
        io = new IntersectionObserver((e) => (on = e[e.length - 1].isIntersecting), { threshold: 0.12 }); io.observe(el);
        let last = 0;
        const loop = (ms: number) => {
          raf = requestAnimationFrame(loop);
          const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
          if (!on || document.hidden) return;
          h!.u.uReveal.value = Math.min(1, h!.u.uReveal.value + dt * 0.45);
          const m = h!.u.uMouse.value; m.x += (target.x - m.x) * 0.04; m.y += (target.y - m.y) * 0.04;
          h!.draw(ms / 1000);
        };
        raf = requestAnimationFrame(loop);
      });
    });
    el.addEventListener("pointermove", move);
    return () => { unwatch(); cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); h?.dispose(); el.removeEventListener("pointermove", move); };
  }, []);
  const link = (id: string, label: string) => <a href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id); }}>{label}</a>;
  return (
    <section id="footer" ref={root} className="scene dark footer">
      <div ref={host} className="fill" />
      <div className="foot">
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h3>Woven with heritage.<br />Draped for today.</h3>
          {sent ? <p className="thanks">Thank you. This is a demo, so nothing was saved.</p> : <label><input type="email" required placeholder="Your email address" aria-label="Email address" /><button>Subscribe</button></label>}
        </form>
        <nav><h4>Shop</h4>{link("forever", "All sarees")}{link("rail", "The rack")}{link("looks", "Full looks")}{link("loom", "Weave your own")}</nav>
        <nav><h4>Explore</h4>{link("moods", "Six moods")}{link("endless", "The muse")}{link("films", "Films")}{link("bridal", "Bridal")}</nav>
        <p className="fine">{BRAND} · Handloom silk house since {YEAR} · Demo store<br />Crafted by Brandzivio · brandzivio.com</p>
      </div>
    </section>
  );
}
