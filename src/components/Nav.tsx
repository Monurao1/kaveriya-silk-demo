import { useEffect, useRef, useState } from "react";
import { ArrowRight, Heart, Menu, ShoppingBag, X } from "lucide-react";
import { lenis } from "../lib/scroll";
import { useBag } from "../store";
import Crest from "./Crest";

const LINKS = [["Home", "hero"], ["Moods", "moods"], ["Try the Look", "looks"], ["The Muse", "endless"], ["All Sarees", "forever"], ["The Rack", "rail"], ["Films", "films"], ["Bridal", "bridal"], ["The Loom", "loom"]];
export const goTo = (id: string) => lenis?.scrollTo(`#${id}`, { duration: 1.4, force: true });

export default function Nav({ hidden }: { hidden: boolean }) {
  const { count, wish, setOpen } = useBag();
  const [now, setNow] = useState("hero");
  const [hover, setHover] = useState<string | null>(null);
  const [down, setDown] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bump, setBump] = useState(0);
  const links = useRef<HTMLElement>(null), pill = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = scrollY;
    const check = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      if (Math.abs(y - last) > 6) { setDown(y > last && y > 120); last = y; }
      bar.current?.style.setProperty("--read", String(max > 0 ? y / max : 0));
      const mid = [...document.querySelectorAll<HTMLElement>("section[id]")].find((s) => { const r = s.getBoundingClientRect(); return r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; });
      if (mid) setNow(mid.id);
    };
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);
  useEffect(() => {
    const a = links.current?.querySelector<HTMLElement>(`[data-id="${hover ?? now}"]`), p = pill.current;
    if (p) { p.style.opacity = a ? "1" : "0"; if (a) { p.style.width = a.offsetWidth + "px"; p.style.transform = `translateX(${a.offsetLeft}px)`; } }
  }, [now, hover, hidden]);
  useEffect(() => { if (count) setBump((b) => b + 1); }, [count]);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setMenu(false); goTo(id); };
  return (
    <header className={`nav ${(down && !menu) || hidden ? "away" : ""}`}>
      <div className="nav-bar" ref={bar}>
        <a href="#hero" onClick={go("hero")} aria-label="Brandzivio home" className="nav-logo"><Crest small /></a>
        <nav ref={links} onMouseLeave={() => setHover(null)}>
          <b ref={pill} />
          {LINKS.map(([label, id]) => <a key={id} data-id={id} href={`#${id}`} onClick={go(id)} onMouseEnter={() => setHover(id)} className={(hover ?? now) === id ? "on" : ""}>{label}</a>)}
        </nav>
        <div className="nav-tools">
          <button className="dot-btn" aria-label={`Wishlist, ${wish.length}`} onClick={() => goTo("forever")}><Heart size={16} />{wish.length ? <em>{wish.length}</em> : null}</button>
          <button className="dot-btn" aria-label={`Open bag, ${count} items`} onClick={() => setOpen(true)}><ShoppingBag size={16} />{count ? <em key={bump} className="bump">{count}</em> : null}</button>
          <button className="pill red store" onClick={() => goTo("forever")}><span>Visit the Store</span><i><ArrowRight size={15} /></i></button>
          <button className="dot-btn burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {menu ? <div className="nav-menu">{LINKS.map(([label, id]) => <a key={id} href={`#${id}`} onClick={go(id)} className={now === id ? "on" : ""}>{label}</a>)}</div> : null}
    </header>
  );
}
