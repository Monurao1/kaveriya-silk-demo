const A = `${import.meta.env.BASE_URL}assets/`;
export const img = (name: string) => `${A}${name}.webp`;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const SILKS = [
  { id: "magenta", pill: "Magenta", name: "Magenta Shot Silk", price: 18900, weave: "Kanjivaram · shot weave · mango zari", base: "#3c0b26", lit: "#a3295f", gold: "#f0cf7a", dot: "#c2185b", zari: "zari-magenta" },
  { id: "crimson", pill: "Sindoor", name: "Sindoor Zari Silk", price: 24500, weave: "Banarasi · floral jaal · pure zari", base: "#34040a", lit: "#9a1620", gold: "#f3c766", dot: "#b3121c", zari: "zari-crimson" },
  { id: "mustard", pill: "Mustard", name: "Golden Muhurtham", price: 27400, weave: "Kanjivaram · crimson korvai border", base: "#3d2503", lit: "#b77b0c", gold: "#ffe39a", dot: "#d79a12", zari: "zari-crimson" },
  { id: "teal", pill: "Teal", name: "Monsoon Teal Silk", price: 19800, weave: "Soft silk · copper butta", base: "#052229", lit: "#17707a", gold: "#eab27c", dot: "#0e6b74", zari: "zari-teal" },
  { id: "violet", pill: "Violet", name: "Royal Violet Banarasi", price: 26200, weave: "Banarasi · silver-gold jaal", base: "#160628", lit: "#54208f", gold: "#e8d6a4", dot: "#5b21a6", zari: "zari-violet" },
  { id: "emerald", pill: "Emerald", name: "Emerald Temple Silk", price: 22400, weave: "Kanjivaram · korvai temple border", base: "#04180f", lit: "#1d6145", gold: "#f0cf7a", dot: "#0f5a3c", zari: "zari-emerald" },
];

export const ARCHES = [
  { id: "mustard", title: "Golden Mustard", origin: "Kanjivaram · Kanchipuram", meta: "Mustard mulberry silk with a crimson zari border.", days: "24 days on the loom", price: 27400, silk: "#8f6207", zari: "zari-crimson" },
  { id: "violet", title: "Royal Violet", origin: "Banarasi · Varanasi", meta: "Brocade jaal across the body, dense zari pallu.", days: "26 days on the loom", price: 26200, silk: "#44197a", zari: "zari-violet" },
  { id: "ivory", title: "Ivory Kasavu", origin: "Temple heritage · Kerala", meta: "Cream silk and a broad gold kasavu, worn to the temple.", days: "16 days on the loom", price: 21600, silk: "#b59a63", zari: "zari-emerald" },
  { id: "saffron", title: "Saffron Paithani", origin: "Paithani · Paithan", meta: "Burnt saffron body with a peacock pallu.", days: "32 days on the loom", price: 28900, silk: "#a6440d", zari: "zari-crimson" },
  { id: "navy", title: "Midnight Navy", origin: "Zari brocade", meta: "Deep navy silk scattered with silver-gold motifs.", days: "19 days on the loom", price: 25400, silk: "#141c52", zari: "zari-violet" },
  { id: "rose", title: "Dusty Rose", origin: "Organza silk", meta: "Sheer rose pink with an antique gold border.", days: "12 days on the loom", price: 17800, silk: "#a95f68", zari: "zari-magenta" },
];

/* ten portraits, so neighbouring frames on the strip never repeat */
export const RIBBON: { img: string; title: string; price: number; pos: number; x?: number }[] = [
  { img: "saree-hero-magenta", title: "Agni Tissue Silk", price: 26400, pos: 0.3 },
  { img: "saree-hero-mustard", title: "Manjal Muhurtham", price: 27400, pos: 0.3 },
  { img: "saree-hero-teal", title: "Mayil Monsoon Silk", price: 19800, pos: 0.3 },
  { img: "saree-hero-ivory", title: "Kasavu Temple Ivory", price: 21600, pos: 0.3 },
  { img: "saree-hero-crimson", title: "Nilavu Banarasi", price: 23800, pos: 0.3 },
  { img: "saree-hero-navy", title: "Neelambari Zari", price: 25400, pos: 0.3 },
  { img: "saree-hero-saffron", title: "Kesari Paithani", price: 28900, pos: 0.3 },
  { img: "saree-hero-violet", title: "Violet Brocade", price: 26200, pos: 0.3 },
  { img: "saree-hero-emerald", title: "Emerald Muhurtham", price: 22400, pos: 0.3 },
  { img: "saree-hero-rose", title: "Gulabi Organza", price: 17800, pos: 0.3 },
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
  { id: "look-blouse", name: "Crimson Brocade Blouse", price: 2800, image: "acc-blouse-crimson" },
  { id: "look-jhumka", name: "Temple Gold Jhumkas", price: 3400, image: "acc-jhumka-gold" },
  { id: "look-bangles", name: "Emerald Kundan Bangles", price: 1600, image: "acc-bangles-emerald" },
  { id: "look-belt", name: "Antique Gold Kamarbandh", price: 4900, image: "acc-kamarbandh-gold" },
];
export const LOOK_MODELS = [
  { id: "mustard", name: "Golden Muhurtham Saree", price: 27400 },
  { id: "crimson", name: "Sindoor Zari Saree", price: 24500 },
  { id: "ivory", name: "Ivory Kasavu Saree", price: 21600 },
  { id: "emerald", name: "Emerald Temple Saree", price: 22400 },
];
