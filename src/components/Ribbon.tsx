import { useEffect, useRef, type MutableRefObject } from "react";
import { img, RIBBON } from "../data";

const N = RIBBON.length, DEG = 360 / N;
export type Spin = { scroll: number; drag: number };

/**
 * A ring of ten woven panels in CSS 3D. Deliberately not WebGL: plain images on the GPU
 * compositor cannot lose a context or come up blank on a phone or a screen recorder.
 */
export default function Ribbon({ spin, onFront }: { spin: MutableRefObject<Spin>; onFront: (i: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, front = -1, visible = false, angle: number | null = null;
    const start = performance.now();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const t = (performance.now() - start) / 1000;
      const target = (spin.current.scroll * 1.7 + spin.current.drag * 1.6 + t * 0.22) * DEG;
      angle = angle === null ? target : angle + (target - angle) * 0.09;
      ring.current!.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${-angle}deg)`;
      const i = ((Math.round(angle / DEG) % N) + N) % N;
      if (i !== front) { front = i; onFront(i); }
    };
    draw();
    // the last entry is the current state; earlier ones in the same batch are stale
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; });
    io.observe(stage.current!);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [spin, onFront]);
  return (
    <div ref={stage} aria-hidden className="ribbon-stage">
      <div className="ribbon-tilt">
        <div ref={ring} className="ribbon-ring" style={{ transform: "translateZ(calc(var(--r) * -1))" }}>
          {RIBBON.map((f, i) => (
            <div key={f.img} className="ribbon-face" style={{ transform: `rotateY(${i * DEG}deg) translateZ(var(--r))` }}>
              <div className="ribbon-zari" style={{ backgroundImage: `url(${img("zari-crimson")})` }} />
              <div className="ribbon-shot">
                <img src={img(f.img.replace("saree-hero", "ring"))} fetchPriority="high" alt="" draggable={false} style={{ objectPosition: `50% ${f.pos * 100}%` }} />
              </div>
              <div className="ribbon-zari -scale-y-100" style={{ backgroundImage: `url(${img("zari-crimson")})` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
