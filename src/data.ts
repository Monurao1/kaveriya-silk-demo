const A = `${import.meta.env.BASE_URL}assets/`;
export const img = (name: string) => `${A}${name}.webp`;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const SILKS = [
  { id: "magenta", pill: "Magenta", name: "Magenta Shot Silk", price: 18900, weave: "Kanjivaram · shot weave · mango zari", base: "#3c0b26", lit: "#a3295f", dot: "#c2185b" },
  { id: "crimson", pill: "Sindoor", name: "Sindoor Zari Silk", price: 24500, weave: "Banarasi · floral jaal · pure zari", base: "#34040a", lit: "#9a1620", dot: "#b3121c" },
  { id: "teal", pill: "Teal", name: "Monsoon Teal Silk", price: 19800, weave: "Soft silk · copper butta", base: "#052229", lit: "#17707a", dot: "#0e6b74" },
  { id: "emerald", pill: "Emerald", name: "Emerald Temple Silk", price: 22400, weave: "Kanjivaram · korvai temple border", base: "#04180f", lit: "#1d6145", dot: "#0f5a3c" },
];

export const ARCHES = [
  { id: "magenta", title: "Kanchipuram", meta: "Mulberry silk, shot warp and weft, mango zari border.", days: "18 days on the loom", price: 18900 },
  { id: "crimson", title: "Banarasi", meta: "Floral jaal across the body, dense brocade pallu.", days: "24 days on the loom", price: 24500 },
  { id: "emerald", title: "Temple Border", meta: "Korvai interlocked border with paisley zari.", days: "21 days on the loom", price: 22400 },
  { id: "teal", title: "Monsoon Zari", meta: "Copper toned butta on peacock teal soft silk.", days: "14 days on the loom", price: 19800 },
];

export const RIBBON = [
  { img: "saree-hero-magenta", title: "Agni Tissue Silk", price: 26400, pos: 0.3 },
  { img: "saree-hero-crimson", title: "Nilavu Banarasi", price: 23800, pos: 0.3 },
  { img: "saree-bridal-temple", title: "Kovil Muhurtham", price: 42500, pos: 0.4, x: 0.52 },
  { img: "saree-hero-teal", title: "Mayil Monsoon Silk", price: 19800, pos: 0.3 },
  { img: "saree-hero-emerald", title: "Emerald Muhurtham", price: 22400, pos: 0.3 },
];

/* x ranges are pixels in the 2000px wide rail photograph */
export const RAIL = [
  { id: "rail-pink", name: "Rani Pink Temple Border", price: 21800, silk: "Pure Kanjivaram Silk", x0: 180, x1: 462, temple: true, bridal: false },
  { id: "rail-teal", name: "Mayil Teal Jaal", price: 19800, silk: "Pure Silk · Zari Jaal", x0: 462, x1: 724, temple: true, bridal: false },
  { id: "rail-green", name: "Pachai Butta Silk", price: 22400, silk: "Kanjivaram · Zari Butta", x0: 724, x1: 984, temple: false, bridal: false },
  { id: "rail-mustard", name: "Manjal Zari Brocade", price: 27600, silk: "Tissue Zari Silk", x0: 984, x1: 1250, temple: false, bridal: true },
  { id: "rail-red", name: "Sindoor Muhurtham Silk", price: 38500, silk: "Bridal Kanjivaram", x0: 1250, x1: 1518, temple: true, bridal: true },
  { id: "rail-violet", name: "Nilavu Violet Butta", price: 23800, silk: "Pure Silk · Zari Butta", x0: 1518, x1: 1828, temple: false, bridal: false },
];

export const LOOK = [
  { id: "look-saree", name: "Emerald Temple Silk Saree", price: 22400, image: "saree-hero-emerald", pos: "50% 45%", locked: true, box: null as number[] | null },
  { id: "look-blouse", name: "Brocade Silk Blouse", price: 2600, image: "saree-flatlay-pieces", pos: "32% 55%", locked: false, box: [378, 370, 1137, 1202] },
  { id: "look-choker", name: "Antique Kundan Choker", price: 3200, image: "saree-flatlay-pieces", pos: "72% 35%", locked: false, box: [1030, 345, 1657, 818] },
  { id: "look-bangles", name: "Emerald & Gold Bangles", price: 1400, image: "saree-flatlay-pieces", pos: "70% 75%", locked: false, box: [1198, 885, 1506, 1160] },
];
