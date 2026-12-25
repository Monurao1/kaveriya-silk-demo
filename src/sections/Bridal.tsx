import { useEffect, useRef } from "react";
import gsap from "gsap";
import { img, inr } from "../data";
import { useBag } from "../store";

export default function Bridal() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { add, notify } = useBag();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".bridal-photo", { scale: 1, yPercent: -3 }, { scale: 1.12, yPercent: 3, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(".bridal-line", { x: -60, opacity: 0, stagger: 0.14, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 55%" } });
    }, root);
    // drifting diya dust
    const c = canvas.current!, g = c.getContext("2d")!;
    const dot = document.createElement("canvas"); dot.width = dot.height = 64;
    const dg = dot.getContext("2d")!, grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,214,130,1)"); grad.addColorStop(0.3, "rgba(255,180,70,0.45)"); grad.addColorStop(1, "rgba(255,150,40,0)");
    dg.fillStyle = grad; dg.fillRect(0, 0, 64, 64);
    const motes = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 2 + Math.random() ** 3 * 22, v: 0.012 + Math.random() * 0.03, p: i }));
    let raf = 0, visible = false;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }); io.observe(c);
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (c.width !== c.clientWidth || c.height !== c.clientHeight) { c.width = c.clientWidth; c.height = c.clientHeight; }
      g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = "lighter";
      const t = ms / 1000;
      motes.forEach((m) => {
        const y = (((m.y - t * m.v) % 1) + 1) % 1;
        g.globalAlpha = (0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 1.7 + m.p))) * (m.r > 9 ? 0.45 : 1);
        g.drawImage(dot, m.x * c.width + Math.sin(t * 0.5 + m.p) * 22 - m.r, y * c.height - m.r, m.r * 2, m.r * 2);
      });
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ctx.revert(); };
  }, []);
  return (
    <section ref={root} id="bridal" data-nav="dark" className="screen h-[100svh] min-h-[620px] bg-espresso text-ivory">
      <img src={img("saree-bridal-temple")} alt="Bride seated in a carved temple corridor lit by oil lamps" loading="lazy" className="bridal-photo absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "52% 50%" }} />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(14,5,2,.85),rgba(14,5,2,.2)_38%,transparent_55%),linear-gradient(180deg,rgba(14,5,2,.7),transparent_32%,transparent_62%,rgba(14,5,2,.75))]" />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <h2 className="absolute left-5 top-20 m-0 font-serif text-[clamp(52px,8vw,128px)] font-medium leading-[0.92] drop-shadow-[0_8px_24px_rgba(0,0,0,0.7)] md:left-[5vw] md:top-[24svh]">
        <span className="bridal-line block">The</span><span className="bridal-line block">Bridal</span><em className="bridal-line block text-goldsoft">Collection.</em>
      </h2>
      <div className="absolute inset-x-4 bottom-20 rounded-2xl bg-ivory/95 p-5 text-ink shadow-2xl md:inset-x-auto md:bottom-14 md:right-[5vw] md:w-[340px]">
        <div className="eyebrow text-[#8d6a1c]">Muhurtham edit</div>
        <div className="mt-1 font-serif text-3xl font-semibold leading-tight">Manjal Kalyanam Pattu</div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xl font-bold text-velvet">{inr(42500)}</span>
          <button className="btn-velvet !py-2.5" onClick={() => { add({ id: "bridal-manjal", name: "Manjal Kalyanam Pattu", price: 42500, image: "saree-bridal-temple", pos: "52% 40%" }); notify("Manjal Kalyanam Pattu added to your bag"); }}>Add to Bag</button>
        </div>
      </div>
    </section>
  );
}
