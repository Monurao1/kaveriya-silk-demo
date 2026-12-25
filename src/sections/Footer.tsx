import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import Curtain from "../components/Curtain";
import { lenis } from "../lib/scroll";

const LINKS = [["Sarees", "#moods"], ["Looks", "#looks"], ["Bridal", "#bridal"], ["Loom", "#loom"]];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const open = useRef({ v: 1 });
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".foot-in", { opacity: 0, y: 30 });
      const reveal = gsap.to(".foot-in", { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power3.out", paused: true });
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true,
        onUpdate: (s) => {
          open.current.v = 1 - gsap.parseEase("power1.inOut")(Math.min(1, s.progress * 1.04));
          if (s.progress > 0.86) reveal.play(); else if (s.progress < 0.6) reveal.reverse();
        },
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={root} id="footer" data-nav="dark" className="screen flex h-[100svh] min-h-[620px] flex-col items-center justify-center bg-espresso px-5 text-center text-ivory">
      <Curtain open={open} className="absolute inset-0" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_46%,rgba(12,1,3,0.8),transparent)]" />
      <div className="relative flex flex-col items-center">
        <div className="foot-in gold-text font-serif text-[clamp(60px,14vw,210px)] font-semibold leading-none tracking-[0.06em]">KAVERIYA</div>
        <div className="foot-in hairline mt-4" />
        <p className="foot-in mt-5 mb-0 font-serif text-2xl italic md:text-4xl">Woven with heritage. Draped for today.</p>
        <div className="foot-in eyebrow mt-5 text-goldsoft">Handloom Silk House · Estd 1968</div>
        <nav className="foot-in mt-9 flex flex-wrap justify-center gap-7 text-sm font-semibold">
          {LINKS.map(([label, to]) => <a key={to} href={to} onClick={(e) => { e.preventDefault(); lenis?.scrollTo(to); }} className="text-ivory/80 no-underline hover:text-goldsoft">{label}</a>)}
        </nav>
      </div>
      <a className="foot-in absolute bottom-6 rounded-full bg-espresso/85 px-4 py-2 text-xs whitespace-nowrap text-ivory/90 no-underline hover:text-goldsoft" href="https://brandzivio.com" target="_blank" rel="noreferrer">Crafted by Brandzivio · brandzivio.com</a>
    </footer>
  );
}
