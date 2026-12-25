import { img } from "../data";

const SILKS = "magenta crimson teal emerald mustard violet ivory saffron navy rose".split(" ");
const NAMES = [
  ...SILKS.flatMap((c) => [`saree-hero-${c}`, `saree-hero-${c}-cut`]),
  ..."saree-flatlay-pieces saree-loom-customizer saree-rail-flat saree-bridal-temple".split(" "),
  ..."acc-blouse-crimson acc-jhumka-gold acc-bangles-emerald acc-kamarbandh-gold".split(" "),
  ..."magenta teal emerald crimson violet butta".split(" ").map((c) => `zari-${c}`),
];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
let all: Promise<unknown> | null = null;

const preload = () => (all ??= Promise.all([
  document.fonts.ready,
  ...NAMES.map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = img(n); })),
]));

/** resolves once every photo is in (or after 30s on a very slow line), never before the crest has had its moment */
export const gate = () => Promise.all([Promise.race([preload(), wait(30000)]), wait(1100)]);
