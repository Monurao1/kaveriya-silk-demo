import { useEffect, useState } from "react";
import { Check, Minus, Plus, Trash2, X } from "lucide-react";
import { img, inr } from "../data";
import { lenis } from "../lib/scroll";
import { useBag } from "../store";

export default function BagDrawer() {
  const { items, open, setOpen, setQty, total, count, clear, toast } = useBag();
  const [order, setOrder] = useState<{ id: string; total: number; count: number } | null>(null);
  useEffect(() => {
    if (!open && !order) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setOrder(null); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, order, setOpen]);
  const checkout = () => {
    setOrder({ id: "KV-" + Math.floor(100000 + Math.random() * 900000), total, count });
    clear(); setOpen(false); lenis?.start();
  };
  return (
    <>
      <div onClick={() => setOpen(false)} className={`fixed inset-0 z-[60] bg-black/45 transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside aria-label="Your Bag" aria-hidden={!open} data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-[61] flex w-[min(430px,92vw)] flex-col bg-ivory/90 text-ink shadow-2xl backdrop-blur-2xl after:absolute after:inset-y-0 after:left-full after:w-10 after:bg-ivory/90 transition-[transform,visibility] duration-700 ease-[cubic-bezier(.3,1.14,.4,1)] ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <h2 className="m-0 font-serif text-3xl font-semibold">Your Bag <span className="text-lg text-ink/50">({count})</span></h2>
          <button aria-label="Close bag" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-ink/5"><X size={20} /></button>
        </div>
        <ul className="m-0 flex-1 list-none overflow-y-auto overscroll-contain px-6 py-2">
          {items.length === 0 ? <li className="py-16 text-center text-sm text-ink/55">Your bag is empty.<br />Choose a drape to begin.</li> : null}
          {items.map((it) => (
            <li key={it.id} className="flex gap-4 border-b border-ink/10 py-4">
              <img src={img(it.image)} alt="" className={`h-24 w-[72px] shrink-0 rounded-lg ${it.image.startsWith("acc-") ? "bg-white object-contain p-1" : "object-cover"}`} style={{ objectPosition: it.pos }} />
              <div className="min-w-0 flex-1">
                <div className="font-serif text-xl font-semibold leading-tight">{it.name}</div>
                <div className="mt-1 text-sm font-bold">{inr(it.price * it.qty)}</div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-ink/20">
                    <button aria-label="Decrease quantity" className="p-2" onClick={() => setQty(it.id, it.qty - 1)}><Minus size={13} /></button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">{it.qty}</span>
                    <button aria-label="Increase quantity" className="p-2" onClick={() => setQty(it.id, it.qty + 1)}><Plus size={13} /></button>
                  </div>
                  <button aria-label={`Remove ${it.name}`} className="p-2 text-ink/50 hover:text-velvet" onClick={() => setQty(it.id, 0)}><Trash2 size={15} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-ink/10 px-6 py-5">
          <div className="flex items-baseline justify-between"><span className="text-sm font-semibold">Subtotal</span><span className="font-serif text-4xl font-semibold tabular-nums">{inr(total)}</span></div>
          <div className="mt-1 text-xs text-ink/55">Free Insured Delivery Across India</div>
          <button disabled={!items.length} className="btn-velvet mt-4 w-full disabled:opacity-40" onClick={checkout}>Checkout</button>
        </div>
      </aside>
      {order ? (
        <div role="dialog" aria-modal="true" aria-label="Order confirmed" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-gold bg-ivory p-8 text-center text-ink">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-silk text-ivory"><Check size={26} /></div>
            <h3 className="m-0 mt-4 font-serif text-4xl font-semibold">Order Confirmed</h3>
            <p className="text-sm text-ink/65">{order.count} {order.count > 1 ? "pieces" : "piece"} · {inr(order.total)}<br />Order {order.id}</p>
            <p className="text-xs text-ink/45">This is a demo store. No payment was taken.</p>
            <button className="btn-velvet mt-2" onClick={() => setOrder(null)}>Continue browsing</button>
          </div>
        </div>
      ) : null}
      <div role="status" className={`pointer-events-none fixed inset-x-4 top-[72px] z-[55] mx-auto flex w-fit max-w-full items-center gap-2.5 rounded-full border border-gold bg-[#1a070b] px-5 py-2.5 text-[13px] font-semibold text-[#faf6f0] shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-500 ${toast && !open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"}`}><Check size={15} strokeWidth={3} className="shrink-0 text-gold" />{toast}</div>
    </>
  );
}
