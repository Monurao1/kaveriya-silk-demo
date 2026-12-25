const LINES = [
  ["TRY THE LOOK", "Eight looks, styled head to toe"], ["ALL SAREES", "Every drape in one endless row"], ["PURE ZARI", "Gold woven into every temple border"],
  ["THE RACK", "Browse the full rail of silks"], ["THE FILMS", "Six drapes, seen the way they move"], ["BRIDAL", "Heirloom silks for the day that matters"], ["THE LOOM", "One saree at a time"],
];
export default function Ticker() {
  const move = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.classList.remove("jolt"); void el.offsetWidth; el.classList.add("jolt");
  };
  return (
    <div className="ticker" onPointerEnter={move} aria-hidden>
      <div>
        {[0, 1].map((k) => <p key={k}>{LINES.map(([a, b]) => <span key={a}><i>◆</i><b>{a}</b>{b}</span>)}</p>)}
      </div>
    </div>
  );
}
