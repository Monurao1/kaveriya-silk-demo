import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type Item = { id: string; name: string; price: number; image: string; pos?: string; qty: number };
type Store = {
  items: Item[]; count: number; total: number; open: boolean; wish: string[];
  add: (i: Omit<Item, "qty">) => void; setQty: (id: string, q: number) => void;
  clear: () => void; setOpen: (v: boolean) => void; toggleWish: (id: string) => void;
};
const Ctx = createContext<Store>(null!);
export const useBag = () => useContext(Ctx);

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [wish, setWish] = useState<string[]>([]);
  const add = useCallback((i: Omit<Item, "qty">) => {
    setItems((list) => list.some((x) => x.id === i.id)
      ? list.map((x) => (x.id === i.id ? { ...x, qty: Math.min(x.qty + 1, 9) } : x))
      : [...list, { ...i, qty: 1 }]);
  }, []);
  const setQty = useCallback((id: string, q: number) => {
    setItems((list) => (q <= 0 ? list.filter((x) => x.id !== id) : list.map((x) => (x.id === id ? { ...x, qty: Math.min(q, 9) } : x))));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  const toggleWish = useCallback((id: string) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);
  const value = useMemo(() => ({
    items, open, wish, add, setQty, clear, setOpen, toggleWish,
    count: items.reduce((s, x) => s + x.qty, 0),
    total: items.reduce((s, x) => s + x.qty * x.price, 0),
  }), [items, open, wish, add, setQty, clear, toggleWish]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
