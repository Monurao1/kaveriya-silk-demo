import { useEffect, useState } from "react";
import { Check, Minus, Plus, Trash2, X } from "lucide-react";
import { img, inr } from "../data";
import { lenis } from "../lib/scroll";
import { useBag } from "../store";

export default function BagDrawer() {
  const { items, open, setOpen, setQty, total, count, clear } = useBag();
  const [order, setOrder] = useState<{ id: string; total: number; count: number } | null>(null);
  useEffect(() => {
    if (open) lenis?.stop(); else lenis?.start();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setOrder(null); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, setOpen]);
  const checkout = () => {
    setOrder({ id: "BZ-" + Math.floor(100000 + Math.random() * 900000), total, count });
    clear(); setOpen(false);
  };
  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "on" : ""}`} aria-label="Your bag" aria-hidden={!open} data-lenis-prevent>
        <div className="drawer-head">
          <h3>Your bag <small>({count})</small></h3>
          <button className="dot-btn" aria-label="Close bag" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <ul>
          {items.length === 0 ? <li className="empty">Your bag is empty.<br />Choose a drape to begin.</li> : null}
          {items.map((it) => (
            <li key={it.id}>
              <img src={img(it.image)} alt="" style={{ objectPosition: it.pos, objectFit: it.image.startsWith("p-") ? "contain" : "cover" }} />
              <div>
                <b>{it.name}</b>
                <span>{inr(it.price * it.qty)}</span>
                <p>
                  <button aria-label="Less" onClick={() => setQty(it.id, it.qty - 1)}><Minus size={13} /></button>
                  <em>{it.qty}</em>
                  <button aria-label="More" onClick={() => setQty(it.id, it.qty + 1)}><Plus size={13} /></button>
                  <button aria-label={`Remove ${it.name}`} onClick={() => setQty(it.id, 0)}><Trash2 size={14} /></button>
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="drawer-foot">
          <div><span>Total</span><strong>{inr(total)}</strong></div>
          <button disabled={!items.length} className="pill red wide" onClick={checkout}><span>Checkout</span><i><Check size={15} /></i></button>
          <small>Demo store. Nothing is saved and nothing is charged.</small>
        </div>
      </aside>
      {order ? (
        <div className="order" role="dialog" aria-modal="true" aria-label="Order confirmed">
          <div>
            <i><Check size={26} /></i>
            <h3>Order confirmed</h3>
            <p>{order.count} {order.count > 1 ? "pieces" : "piece"} · {inr(order.total)}<br />Order {order.id}</p>
            <p><small>This is a demo. No payment was taken.</small></p>
            <button className="pill red" onClick={() => setOrder(null)}><span>Continue</span><i><Check size={15} /></i></button>
          </div>
        </div>
      ) : null}
    </>
  );
}
