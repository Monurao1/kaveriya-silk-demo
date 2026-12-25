import { useEffect, useRef, useState } from "react";
import LoomCanvas from "../components/LoomCanvas";
import { img, inr } from "../data";
import { actions } from "../lib/scroll";
import { useBag } from "../store";

const COLOURS = [
  { name: "Sindoor", hex: "#8a1224", zari: "crimson" }, { name: "Emerald", hex: "#0d4a38", zari: "emerald" }, { name: "Violet", hex: "#3b1a6e", zari: "violet" }, { name: "Peacock", hex: "#0e5b66", zari: "teal" },
];
const PARTS = [
  { key: "body", label: "Body", spec: "Korvai Kanchipuram", extra: 4000 },
  { key: "border", label: "Border", spec: "Pure Zari Border", extra: 2500 },
  { key: "pallu", label: "Pallu", spec: "Grand Brocade Pallu", extra: 3500 },
] as const;
const BASE = 50570;

export default function Loom() {
  const [c, setC] = useState([0, 0, 0]);
  const price = BASE + PARTS.reduce((s, p, i) => s + (c[i] ? p.extra : 0), 0);
  const { add, setOpen } = useBag();
  const addWeave = () => {
    const names = c.map((n) => COLOURS[n].name);
    add({ id: `weave-${c.join("")}`, name: `Custom Weave: ${names[0]} body, ${names[1]} border, ${names[2]} pallu`, price, image: "saree-loom-customizer", pos: "58% 55%" });
    setOpen(true);
  };
  const addRef = useRef(addWeave);
  addRef.current = addWeave;
  useEffect(() => {
    actions.loomPick = (n = 0) => setC((v) => v.map((x, i) => (i === n ? n + 1 : x)));
    actions.loomAdd = () => addRef.current();
    actions.loomReset = () => setC([0, 0, 0]);
  }, []);
  return (
    <section id="loom" data-nav="light" className="screen flex min-h-[100svh] flex-col justify-center bg-ivory px-4 pt-[72px] pb-4 md:px-[5vw]">
      <h2 className="m-0 font-serif text-[clamp(38px,5.6vw,82px)] font-medium leading-none">Three silks, <em className="text-velvet">one weave.</em></h2>
      <div className="mt-3 grid gap-4 md:mt-6 md:grid-cols-[1.25fr_1fr] md:gap-10">
        <LoomCanvas body={COLOURS[c[0]]} border={COLOURS[c[1]]} pallu={COLOURS[c[2]]} />
        <div className="md:self-center">
          <figure className="m-0 hidden md:block">
            <img src={img("saree-loom-customizer")} alt="Teak handloom weaving crimson and gold brocade" loading="lazy" className="h-[24svh] w-full rounded-2xl object-cover" />
            <figcaption className="mt-2 text-sm text-ink/55">Our pit loom in teak. One weaver, three silks, about three weeks.</figcaption>
          </figure>
          <div className="mt-2">
            {PARTS.map((p, i) => (
              <div key={p.key} className="flex items-center justify-between gap-3 border-b border-ink/10 py-2 md:py-3">
                <div>
                  <div className="text-sm font-bold">{p.label} · {COLOURS[c[i]].name}</div>
                  <div className="text-xs text-ink/55">{p.spec}</div>
                </div>
                <div role="radiogroup" aria-label={`${p.label} colour`} className="flex gap-2.5">
                  {COLOURS.map((col, n) => (
                    <button key={col.name} role="radio" aria-checked={c[i] === n} aria-label={col.name} onClick={() => setC((v) => v.map((x, k) => (k === i ? n : x)))}
                      className={`h-7 w-7 rounded-full transition ${c[i] === n ? "ring-2 ring-gold ring-offset-2 ring-offset-ivory" : "hover:scale-110"}`} style={{ background: col.hex }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <div className="eyebrow text-ink/50">Woven to order</div>
              <div className="font-serif text-4xl font-semibold tabular-nums">{inr(price)}</div>
            </div>
            <button className="btn-velvet !px-4 !text-xs md:!px-5 md:!text-sm" onClick={addWeave}>Add Custom Weave to Bag</button>
          </div>
        </div>
      </div>
    </section>
  );
}
