import women from "./women.json";

const A = `${import.meta.env.BASE_URL}assets/`;
export const img = (name: string) => `${A}${name}.webp`;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const NARROW = "(max-width: 800px), (max-aspect-ratio: 4/5)";
export const narrow = () => matchMedia(NARROW).matches;
export const BRAND = "KAVERIYA";
export const YEAR = 1968;
export type Who = keyof typeof women;
export const WOMEN = women as Record<Who, { r: number; hx: number }>;

export type Pattern = "shot" | "stripe" | "check" | "butta" | "plain";
export type Silk = {
  id: Who; name: string; note: string; price: number; kind: "Kanjivaram" | "Banarasi" | "Paithani" | "Soft silk";
  tone: string; a: string; b: string; zari: string; border: string; pattern: Pattern;
};
/* a = lengthwise thread, b = cross thread: the fold decides which one wins */
export const SILKS: Silk[] = [
  { id: "crimson", name: "Sindoor Zari Silk", note: "Banarasi, floral jaal", price: 24500, kind: "Banarasi", tone: "Red", a: "#7c0713", b: "#c01c22", zari: "zari-crimson", border: "#57040c", pattern: "butta" },
  { id: "magenta", name: "Magenta Shot Silk", note: "Shot silk, magenta on violet", price: 18900, kind: "Kanjivaram", tone: "Pink", a: "#b3106f", b: "#4a1596", zari: "zari-magenta", border: "#35104f", pattern: "shot" },
  { id: "saffron", name: "Kesari Paithani", note: "Burnt saffron, peacock pallu", price: 28900, kind: "Paithani", tone: "Orange", a: "#c9480a", b: "#e8771a", zari: "zari-crimson", border: "#8a1810", pattern: "check" },
  { id: "teal", name: "Monsoon Teal Silk", note: "Soft silk, copper butta", price: 19800, kind: "Soft silk", tone: "Blue", a: "#0b4f5a", b: "#3f7f7c", zari: "zari-teal", border: "#07343c", pattern: "stripe" },
  { id: "rose", name: "Gulabi Organza", note: "Sheer rose, antique border", price: 17800, kind: "Soft silk", tone: "Pink", a: "#b9486a", b: "#e58a9a", zari: "zari-magenta", border: "#7d2542", pattern: "stripe" },
  { id: "navy", name: "Neelambari Brocade", note: "Midnight navy, silver gold", price: 25400, kind: "Banarasi", tone: "Blue", a: "#121a5e", b: "#252f86", zari: "zari-violet", border: "#0a0f3a", pattern: "butta" },
  { id: "mustard", name: "Golden Muhurtham", note: "Kanjivaram, crimson korvai", price: 27400, kind: "Kanjivaram", tone: "Yellow", a: "#a86b06", b: "#d69a14", zari: "zari-crimson", border: "#6d0f10", pattern: "butta" },
  { id: "ivory", name: "Kasavu Temple Ivory", note: "Cream silk, broad kasavu", price: 21600, kind: "Soft silk", tone: "Ivory", a: "#cbb384", b: "#e9dcb6", zari: "zari-emerald", border: "#2c5a3c", pattern: "plain" },
  { id: "violet", name: "Royal Violet Banarasi", note: "Silver gold jaal", price: 26200, kind: "Banarasi", tone: "Purple", a: "#3b1476", b: "#6a2aa8", zari: "zari-violet", border: "#24094a", pattern: "butta" },
  { id: "emerald", name: "Emerald Temple Silk", note: "Korvai temple border", price: 22400, kind: "Kanjivaram", tone: "Green", a: "#0b4a30", b: "#1f7350", zari: "zari-emerald", border: "#062d1d", pattern: "check" },
];
export const silk = (id: Who) => SILKS.find((s) => s.id === id)!;
export const HERO = SILKS.slice(0, 8);

export const MOODS = [
  { id: "crimson" as Who, title: "Wedding Edit", line: "Sindoor reds for the seven steps", to: "#bridal" },
  { id: "teal" as Who, title: "Monsoon Icons", line: "Deep teals the rain would choose", to: "#endless" },
  { id: "violet" as Who, title: "Banarasi Heirlooms", line: "Brocade that outlives its owner", to: "#forever" },
  { id: "mustard" as Who, title: "Festive Radiance", line: "Marigold silk for lamp light", to: "#looks" },
  { id: "emerald" as Who, title: "Temple Signatures", line: "Korvai borders, woven by hand", to: "#rail" },
  { id: "rose" as Who, title: "Soft Elan", line: "Light drapes for long days", to: "#films" },
];

export const LOOKS: { id: Who; name: string }[] = [
  { id: "teal", name: "Peacock Tide" }, { id: "magenta", name: "Rani Bloom" }, { id: "mustard", name: "Muhurtham Gold" }, { id: "violet", name: "Violet Hour" },
  { id: "crimson", name: "Sindoor Vow" }, { id: "ivory", name: "Temple Ivory" }, { id: "saffron", name: "Kesari Dawn" }, { id: "rose", name: "Gulabi Evening" },
];
export type PieceKind = "saree" | "blouse" | "jhumka" | "bangles" | "belt";
export const PIECES: { kind: PieceKind; name: string; price: number }[] = [
  { kind: "saree", name: "Saree", price: 0 },
  { kind: "blouse", name: "Brocade Blouse", price: 3900 },
  { kind: "jhumka", name: "Temple Jhumka Pair", price: 3400 },
  { kind: "bangles", name: "Kundan Bangle Stack", price: 2400 },
  { kind: "belt", name: "Antique Gold Kamarbandh", price: 4900 },
];
