import { actions, lenis } from "./scroll";

export type BagControls = { clear: () => void; setOpen: (v: boolean) => void };
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const go = (id: string, duration = 1.3, offset = 0) => lenis?.scrollTo(id, { duration, easing: ease, offset, force: true });

/** [seconds, what to do]. The first 3.8s belong to loading and the curtain intro. About a minute in all. */
function script(bag: BagControls): [number, () => void][] {
  return [
    // six silks
    [4.2, () => actions.hero(1)], [5.2, () => actions.hero(2)], [6.2, () => actions.hero(3)], [7.2, () => actions.hero(4)], [8.2, () => actions.hero(5)],
    // six arches
    [9.4, () => go("#moods")],
    [11.1, () => actions.arch(1)], [12.0, () => actions.arch(2)], [12.9, () => actions.arch(3)], [13.8, () => actions.arch(4)], [14.7, () => actions.arch(5)],
    // outfit builder
    [16.0, () => go("#looks")],
    [17.2, () => actions.lookPick(0)], [17.7, () => actions.lookPick(1)], [18.2, () => actions.lookPick(2)], [18.7, () => actions.lookPick(3)],
    [19.8, () => actions.lookModel(1)], [20.8, () => actions.lookModel(2)], [21.8, () => actions.lookModel(3)],
    [22.7, () => actions.lookAdd()],
    [23.8, () => go("#endless")],
    [28.4, () => go("#forever")],
    [33.2, () => go("#rail")],
    [34.4, () => actions.railPick(0)], [35.4, () => actions.railZoom()], [37.2, () => actions.railAdd()], [38.7, () => actions.railReset()],
    [39.0, () => go("#stories")],
    [41.0, () => actions.story(2)], [44.0, () => actions.storyClose()],
    [44.6, () => go("#bridal")],
    [48.4, () => go("#loom")],
    [50.4, () => actions.loomPick(0)], [51.4, () => actions.loomPick(1)], [52.4, () => actions.loomPick(2)],
    [55.2, () => actions.loomAdd()],
    [58.0, () => bag.setOpen(false)],
    [58.4, () => go("#footer", 2.4)],
  ];
}
export const TOUR_END = 62;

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
