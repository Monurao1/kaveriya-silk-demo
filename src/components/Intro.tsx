import { useEffect, useRef, useState } from "react";
import { gate } from "../lib/preload";
import { BRAND, YEAR } from "../data";
import Crest from "./Crest";

/** a red thread stitches the crest, then a silk falls behind it and drops away from a finished first screen */
export default function Intro({ full, onDone }: { full: boolean; onDone: () => void }) {
  const [step, setStep] = useState<"stitch" | "silk" | "leave">("stitch");
  const skip = useRef<() => void>(() => {});
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = setTimeout(onDone, 600); return () => clearTimeout(t); }
    let dead = false; const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));
    let hurry = () => {};
    const skipped = new Promise<void>((r) => (hurry = r));
    skip.current = () => hurry();
    (async () => {
      const ready = gate(full);
      await Promise.race([wait(2300), skipped]);
      setStep("silk");
      await Promise.all([ready, Promise.race([wait(1150), skipped])]);
      if (dead) return;
      setStep("leave");
      await wait(900);
      if (!dead) onDone();
    })();
    return () => { dead = true; timers.forEach(clearTimeout); };
  }, []);
  return (
    <div className={`intro ${step}`}>
      <svg className="intro-thread" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden><path d="M0 110 C150 70 250 160 400 110 S640 30 760 105 S920 140 1000 100" pathLength={1} /></svg>
      <div className="intro-silk">
        <div className="intro-border">{Array(8).fill(`◆ ${BRAND} `).join("")}</div>
      </div>
      <div className="intro-mark">
        <Crest />
        <div className="intro-year"><span>ESTD</span>{String(YEAR).split("").map((d, i) => <b key={i}><i style={{ ["--d" as string]: Number(d) + 10, animationDelay: `${1 + i * 0.12}s` }}>{"01234567890123456789".split("").map((n, k) => <u key={k}>{n}</u>)}</i></b>)}</div>
      </div>
      <button className="intro-skip" onClick={() => skip.current()}>Skip</button>
    </div>
  );
}
