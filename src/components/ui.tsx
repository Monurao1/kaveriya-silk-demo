import { useState, type ReactNode } from "react";
import { ArrowUpRight, Check, Heart, Plus } from "lucide-react";
import { useBag, type Item } from "../store";

export function Head({ eyebrow, a, b, sub, center }: { eyebrow?: string; a: string; b: string; sub?: string; center?: boolean }) {
  return (
    <header className={`head ${center ? "center" : ""}`}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2>{a} <span className="shine">{b}</span></h2>
      {sub ? <p className="sub">{sub}</p> : null}
    </header>
  );
}

export function Pill({ children, onClick, tone = "red", icon, className = "" }: { children: ReactNode; onClick?: () => void; tone?: "red" | "white"; icon?: ReactNode; className?: string }) {
  return (
    <button className={`pill ${tone} ${className}`} onClick={onClick}>
      <span>{children}</span><i>{icon ?? <ArrowUpRight size={15} />}</i>
    </button>
  );
}

/** says "Added" for a moment */
export function AddPill({ item, label = "Add to bag", tone = "red", compact }: { item: Omit<Item, "qty"> | Omit<Item, "qty">[]; label?: string; tone?: "red" | "white"; compact?: boolean }) {
  const { add } = useBag();
  const [done, setDone] = useState(false);
  const go = () => { ([] as Omit<Item, "qty">[]).concat(item).forEach(add); setDone(true); setTimeout(() => setDone(false), 1400); };
  if (compact) return <button className={`dot-btn ${done ? "done" : ""}`} onClick={go} aria-label={label}>{done ? <Check size={17} /> : <Plus size={17} />}</button>;
  return <Pill tone={tone} onClick={go} icon={done ? <Check size={15} /> : <Plus size={16} />}>{done ? "Added" : label}</Pill>;
}

export function Wish({ id }: { id: string }) {
  const { wish, toggleWish } = useBag();
  const on = wish.includes(id);
  return (
    <button className={`dot-btn wish ${on ? "on" : ""}`} onClick={() => toggleWish(id)} aria-pressed={on} aria-label="Wishlist">
      <Heart size={16} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

/** a sideways stroke moves a section, an up or down stroke still scrolls the page */
export function swipe(onStep: (d: number) => void) {
  let x = 0, y = 0;
  return {
    onPointerDown: (e: React.PointerEvent) => { x = e.clientX; y = e.clientY; },
    onPointerUp: (e: React.PointerEvent) => { const dx = e.clientX - x; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y)) onStep(dx < 0 ? 1 : -1); },
  };
}
