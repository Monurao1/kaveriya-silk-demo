import { actions, lenis } from "./scroll";

export type BagControls = { clear: () => void; setOpen: (v: boolean) => void };
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const go = (id: string, duration = 1.3) => lenis?.scrollTo(id, { duration, easing: ease, force: true });

/** [seconds, what to do]. The clock starts with the curtain, once the pictures are in. About a minute in all. */
const SCRIPT: [number, () => void][] = [
  [2.4, () => actions.hero?.(2)], [3.9, () => actions.hero?.(3)], [5.4, () => actions.hero?.(6)],
  [7.2, () => go("#moods")], [8.8, () => actions.arch?.(1)], [10, () => actions.arch?.(2)], [11.2, () => actions.arch?.(3)], [12.4, () => actions.arch?.(4)],
  [13.8, () => go("#looks")], [15.6, () => actions.lookGo?.(1)], [16.8, () => actions.lookGo?.(2)], [18.2, () => actions.lookHold?.(2)], [19.4, () => actions.lookHold?.(1)], [20.6, () => actions.lookHold?.(-1)],
  [21.4, () => go("#endless")], [23.6, () => actions.endless?.(1)],
  [26, () => go("#forever")], [28, () => actions.forever?.(1)], [29.2, () => actions.forever?.(1)],
  [30.6, () => go("#rail")], [33.2, () => actions.railPick?.(5)], [35, () => actions.railFlip?.()], [36.6, () => actions.railReset?.()],
  [37.2, () => go("#films")], [39.4, () => actions.film?.(0)], [42.4, () => actions.filmClose?.()],
  [43, () => go("#bridal")], [45, () => actions.lamp?.(2)], [46.2, () => actions.lamp?.(4)], [47.4, () => actions.lamp?.(1)],
  [48.8, () => go("#loom")], [50.2, () => actions.loomPick?.(0)], [51.2, () => actions.loomPick?.(1)], [52.2, () => actions.loomPick?.(2)],
  [56.2, () => go("#footer", 2.2)],
];
export const TOUR_END = 61;

export function resetStage(bag: BagControls) {
  bag.clear(); bag.setOpen(false);
  actions.hero?.(1); actions.arch?.(0); actions.lookGo?.(0); actions.lookHold?.(-1); actions.railReset?.(); actions.loomReset?.(); actions.filmClose?.();
}

/** runs the script; returns a function that stops it */
export function runTour(onEnd: () => void) {
  const timers = SCRIPT.map(([at, fn]) => window.setTimeout(fn, at * 1000));
  timers.push(window.setTimeout(onEnd, TOUR_END * 1000));
  return () => timers.forEach(window.clearTimeout);
}
