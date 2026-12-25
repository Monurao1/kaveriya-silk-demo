import { BRAND } from "../data";

/** the house crest: a stepped temple cartouche, drawn so it can be stitched */
export const OUTLINE = "M20 8 H92 Q96 2 110 2 Q124 2 128 8 H200 Q200 20 212 22 V34 Q218 36 218 40 Q218 44 212 46 V58 Q200 60 200 72 H128 Q124 78 110 78 Q96 78 92 72 H20 Q20 60 8 58 V46 Q2 44 2 40 Q2 36 8 34 V22 Q20 20 20 8 Z";

export default function Crest({ small }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 220 80" className={small ? "crest small" : "crest"} aria-hidden>
      <path className="crest-cloth" d={OUTLINE} fill="#8e1b2c" />
      <path className="crest-line" d={OUTLINE} fill="none" stroke="#e2b65c" strokeWidth="2" pathLength={1} />
      <text x="110" y={small ? 53 : 51} textAnchor="middle" textLength="168" lengthAdjust="spacingAndGlyphs" fontFamily="Inter" fontWeight="900" fontSize={small ? 36 : 32} fill="#fbeecb">
        {BRAND.split("").map((ch, i) => <tspan key={i} className="crest-ch" style={{ animationDelay: `${0.9 + i * 0.07}s` }}>{ch}</tspan>)}
      </text>
    </svg>
  );
}
