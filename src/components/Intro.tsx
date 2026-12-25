import { useEffect, useRef } from "react";
import gsap from "gsap";
import Curtain from "./Curtain";
import { lenis } from "../lib/scroll";
import { gate } from "../lib/preload";

const THREAD = "M-20 330 C 140 200, 230 430, 350 320 S 470 90, 340 120 S 300 260, 430 300 S 640 390, 720 260 S 880 150, 1020 230";

/** thread and crest on ivory, then the velvet curtain parts. ~2.6s */
export default function Intro({ full, onDone }: { full: boolean; onDone: () => void }) {
  const need = useRef(full); // fixed at mount: cancelling the tour must not restart the curtain
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const open = useRef({ v: 0 });
  useEffect(() => {
    let dead = false;
    let tl: gsap.core.Timeline | undefined;
    lenis?.stop();
    lenis?.scrollTo(0, { immediate: true, force: true });
    const curtain = root.current!.querySelector(".curtain");
    gsap.set(curtain, { opacity: 0 });
    // the crest draws at once; the curtain waits until the photos behind it have loaded
    const head = gsap.timeline()
      .fromTo(".thread", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.05, ease: "power2.inOut" }, 0)
      .fromTo(".crest", { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 0.15);
    gate(need.current).then(() => {
      if (dead) return;
      tl = gsap.timeline({ onComplete: () => { lenis?.start(); onDone(); } });
      tl.to(curtain, { opacity: 1, duration: 0.3, ease: "power1.inOut" }, 0)
        .set(card.current, { display: "none" }, 0.35)
        .to(open.current, { v: 1, duration: 1.05, ease: "power3.out" }, 0.45);
    });
    return () => { dead = true; head.kill(); tl?.kill(); lenis?.start(); };
  }, [onDone]);
  return (
    <div ref={root} className="fixed inset-0 z-[80]">
      <div ref={card} className="absolute inset-0 flex items-center justify-center bg-ivory">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path className="thread" d={THREAD} fill="none" stroke="#7a1020" strokeWidth="2.4" pathLength={1} strokeDasharray={1} strokeDashoffset={1} />
          <path className="thread" d={THREAD} fill="none" stroke="#d4af37" strokeWidth="1.2" pathLength={1} strokeDasharray={1} strokeDashoffset={1} transform="translate(0,5)" />
        </svg>
        <div className="crest relative rounded-t-[160px] rounded-b-2xl border-2 border-gold bg-velvet px-10 pt-12 pb-8 text-center opacity-0 shadow-2xl sm:px-16">
          <div className="gold-text font-serif text-5xl font-semibold tracking-[0.14em] sm:text-7xl">KAVERIYA</div>
          <div className="eyebrow mt-3 text-ivory/90">Estd 1968</div>
          <div className="mt-3 font-serif text-xl italic text-goldsoft">Handloom Silk House</div>
        </div>
      </div>
      <Curtain open={open} className="curtain absolute inset-0 opacity-0" />
    </div>
  );
}
