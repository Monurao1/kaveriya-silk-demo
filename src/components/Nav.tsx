import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { lenis } from "../lib/scroll";
import { useBag } from "../store";

const LINKS = [["Sarees", "#moods"], ["Looks", "#looks"], ["Bridal", "#bridal"], ["Loom", "#loom"]];

export default function Nav() {
  const [dark, setDark] = useState(true);
  const { count, setOpen } = useBag();
  useEffect(() => {
    let raf = 0;
    const check = () => {
      const el = [...document.querySelectorAll<HTMLElement>("[data-nav]")].find((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
      if (el) setDark(el.dataset.nav === "dark");
      raf = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(raf);
  }, []);
  const go = (to: string) => (e: React.MouseEvent) => { e.preventDefault(); lenis?.scrollTo(to); };
  return (
    <header className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b px-5 py-3 backdrop-blur-[14px] transition-colors duration-200 md:px-[4vw] ${dark ? "border-gold/25 bg-[#1a070b]/60 text-ivory" : "border-gold/40 bg-ivory/85 text-ink"}`}>
      <a href="#hero" onClick={go("#hero")} className="font-serif text-2xl font-semibold tracking-[0.2em] text-inherit no-underline">KAVERIYA</a>
      <nav className="hidden gap-9 text-[13px] font-semibold md:flex">
        {LINKS.map(([label, to]) => <a key={to} href={to} onClick={go(to)} className="text-inherit no-underline opacity-75 hover:opacity-100">{label}</a>)}
      </nav>
      <button onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`} className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold backdrop-blur-md ${dark ? "border-ivory/35 bg-black/15" : "border-ink/20 bg-white/50"}`}>
        <ShoppingBag size={15} /> <span className="min-w-5 rounded-full bg-gold px-1.5 text-center text-espresso tabular-nums">{count}</span>
      </button>
    </header>
  );
}
