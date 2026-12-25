import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { img, inr, RAIL } from "../data";

/** one hanging saree lifted out of the rail photograph, large */
export default function RailCloseup({ r, added, onAdd, onBack }: { r: (typeof RAIL)[number]; added: boolean; onAdd: () => void; onBack: () => void }) {
  const [view, setView] = useState<"drape" | "zari">("drape");
  const [size, setSize] = useState("36");
  const x = r.x0 + 6, w = r.x1 - r.x0 - 2;
  const [y, h] = view === "drape" ? [186, 778] : [640, 320];
  return (
    <div className="absolute inset-0 z-10 flex animate-[fadein_.6s_ease] flex-col items-center justify-center gap-5 bg-gradient-to-b from-[#f4ede1] to-[#e0d2bc] px-5 pt-16 pb-5 md:flex-row md:gap-20">
      <div className="relative h-[46svh] shrink-0 origin-top animate-[sway_5s_ease-in-out_infinite] overflow-hidden [mask-composite:intersect] [mask-image:linear-gradient(transparent,#000_5%,#000_94%,transparent),linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] md:h-[76svh]" style={{ aspectRatio: `${w} / ${h}`, maxWidth: "92vw" }}>
        <img src={img("saree-rail-flat")} alt={r.name} className="absolute max-w-none" style={{ width: `${(2000 / w) * 100}%`, height: `${(1125 / h) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
      </div>
      <div className="w-full max-w-[380px]">
        <div className="eyebrow text-velvet/70">On the rail</div>
        <h3 className="m-0 mt-2 font-serif text-4xl font-semibold leading-none md:text-6xl">{r.name}</h3>
        <div className="mt-2 text-sm text-ink/65"><b className="mr-3 text-xl text-ink">{inr(r.price)}</b>{r.silk}</div>
        <div className="mt-4 flex gap-2">
          {(["drape", "zari"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-full border px-4 py-2 text-xs font-bold ${view === v ? "border-velvet bg-velvet text-ivory" : "border-ink/20"}`}>{v === "drape" ? "Full drape" : "Zari detail"}</button>)}
        </div>
        <div className="mt-4 text-xs font-semibold text-ink/55">Blouse size</div>
        <div className="mt-1.5 flex gap-2">
          {["34", "36", "38", "40", "42"].map((s) => <button key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={`h-9 w-9 rounded-lg border text-xs font-bold ${size === s ? "border-ink bg-ink text-ivory" : "border-ink/20"}`}>{s}</button>)}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button className={`btn-velvet flex items-center gap-2 ${added ? "!bg-emerald-silk" : ""}`} onClick={onAdd}>{added ? <><Check size={16} /> Added</> : "Add to Bag"}</button>
          <button className="flex items-center gap-1.5 text-sm font-semibold text-ink/70" onClick={onBack}><ArrowLeft size={15} /> Back to rail</button>
        </div>
      </div>
    </div>
  );
}
