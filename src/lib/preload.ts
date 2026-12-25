import { img, SILKS } from "../data";
import { loadImg } from "./cloth";

const ZARI = [...new Set(SILKS.map((s) => s.zari))];
const FIRST = ["w-magenta", ...ZARI];
const REST = [...SILKS.flatMap((s) => [`w-${s.id}`, `soft-${s.id}`, `p-blouse-${s.id}`, `p-bangles-${s.id}`]), "p-jhumka", "p-belt"];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** resolves when the first screen's pictures are in, never later than a fixed time. The demo tour asks for all. */
export function gate(everything: boolean) {
  const first = Promise.all([document.fonts.load('900 40px "Inter"'), ...FIRST.map(loadImg)]);
  const all = first.then(() => Promise.all(REST.map(loadImg)));
  return Promise.race([everything ? all : first, wait(everything ? 25000 : 5000)]);
}
export { img };
