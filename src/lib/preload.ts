import { img } from "../data";

const SILKS = "magenta crimson teal emerald mustard violet ivory saffron navy rose".split(" ");
const RING = SILKS.map((c) => `ring-${c}`);
const NAMES = [
  ...RING,
  ...SILKS.flatMap((c) => [`saree-hero-${c}`, `saree-hero-${c}-cut`]),
  ..."saree-flatlay-pieces saree-loom-customizer saree-rail-flat saree-bridal-temple".split(" "),
  ..."acc-blouse-crimson acc-jhumka-gold acc-bangles-emerald acc-kamarbandh-gold".split(" "),
  ..."magenta teal emerald crimson violet butta".split(" ").map((c) => `zari-${c}`),
];
/* what the first screen needs: a visitor waits for these only, the rest follow behind the curtain */
const FIRST = ["saree-hero-magenta-cut", "zari-magenta", "zari-butta"];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const cache: Record<string, Promise<unknown>> = {};
const load = (n: string) => (cache[n] ??= new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = img(n); }));

/** resolves when the photos are in, never before the crest has had its moment. The demo tour asks for every photo. */
export function gate(everything: boolean) {
  const first = Promise.all([document.fonts.ready, ...FIRST.map(load)]);
  RING.forEach(load); // small, fetched alongside, never waited on by a visitor
  const all = first.then(() => Promise.all(NAMES.map(load)));
  return Promise.all([Promise.race([everything ? all : first, wait(everything ? 30000 : 5000)]), wait(1100)]);
}
