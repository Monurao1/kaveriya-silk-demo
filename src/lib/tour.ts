import { actions, lenis } from "./scroll";

export type BagControls = { clear: () => void; setOpen: (v: boolean) => void };
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const go = (id: string, duration = 1.3, offset = 0) => lenis?.scrollTo(id, { duration, easing: ease, offset, force: true });

/** [seconds, what to do]. The clock starts with the curtain, once the photos are in. About a minute in all. */
function script(bag: BagControls): [number, () => void][] {
  return [
    // six silks
    [2.2, () => actions.hero(1)], [3.2, () => actions.hero(2)], [4.2, () => actions.hero(3)], [5.2, () => actions.hero(4)], [6.2, () => actions.hero(5)],
    // six arches
    [7.4, () => go("#moods")],
    [9.1, () => actions.arch(1)], [10.0, () => actions.arch(2)], [10.9, () => actions.arch(3)], [11.8, () => actions.arch(4)], [12.7, () => actions.arch(5)],
    // outfit builder
    [14.0, () => go("#looks")],
    [15.2, () => actions.lookPick(0)], [15.7, () => actions.lookPick(1)], [16.2, () => actions.lookPick(2)], [16.7, () => actions.lookPick(3)],
    [17.8, () => actions.lookModel(1)], [18.8, () => actions.lookModel(2)], [19.8, () => actions.lookModel(3)],
    [20.7, () => actions.lookAdd()],
    [21.8, () => go("#endless")],
    [26.4, () => go("#forever")],
    [31.2, () => go("#rail")],
    [32.4, () => actions.railPick(0)], [33.4, () => actions.railZoom()], [35.2, () => actions.railAdd()], [36.7, () => actions.railReset()],
    [37.0, () => go("#stories")],
    [39.0, () => actions.story(2)], [42.0, () => actions.storyClose()],
    [42.6, () => go("#bridal")],
    [46.4, () => go("#loom")],
    [48.4, () => actions.loomPick(0)], [49.4, () => actions.loomPick(1)], [50.4, () => actions.loomPick(2)],
    [53.2, () => actions.loomAdd()],
    [56.0, () => bag.setOpen(false)],
    [56.4, () => go("#footer", 2.4)],
  ];
}
export const TOUR_END = 60;

export function resetStage(bag: BagControls) {
  bag.clear(); bag.setOpen(false);
  actions.hero?.(0); actions.arch?.(0); actions.lookReset?.(); actions.railReset?.(); actions.loomReset?.(); actions.foreverReset?.(); actions.storyClose?.();
}

/** runs the script; returns a function that stops it */
export function runTour(bag: BagControls, onEnd: () => void) {
  const timers = script(bag).map(([at, fn]) => window.setTimeout(fn, at * 1000));
  timers.push(window.setTimeout(onEnd, TOUR_END * 1000));
  return () => timers.forEach(window.clearTimeout);
}
