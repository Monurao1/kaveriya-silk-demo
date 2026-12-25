import { actions, lenis } from "./scroll";

export type BagControls = { clear: () => void; setOpen: (v: boolean) => void };
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const go = (id: string, duration = 1.3, offset = 0) => lenis?.scrollTo(id, { duration, easing: ease, offset, force: true });

/** [seconds, what to do]. The first 3.6s belong to the curtain intro. About 55s in all. */
function script(bag: BagControls): [number, () => void][] {
  return [
    [4.6, () => actions.hero(1)],
    [6.0, () => actions.hero(2)],
    [7.4, () => actions.hero(3)],
    [8.8, () => go("#moods")],
    [10.2, () => actions.arch(1)],
    [11.2, () => actions.arch(2)],
    [12.2, () => actions.arch(3)],
    [13.4, () => go("#looks")],
    [14.6, () => actions.lookModel(0)],
    [15.7, () => actions.lookModel(3)],
    [16.5, () => actions.lookPick(1)],
    [17.0, () => actions.lookPick(2)],
    [17.5, () => actions.lookPick(3)],
    [18.4, () => actions.lookAdd()],
    [19.5, () => go("#endless")],
    [23.8, () => go("#forever")],
    [27.8, () => go("#rail")],
    [29.0, () => actions.railPick(0)],
    [30.0, () => actions.railZoom()],
    [31.8, () => actions.railAdd()],
    [33.3, () => actions.railReset()],
    [33.6, () => go("#stories")],
    [35.2, () => actions.story(1)],
    [38.4, () => actions.storyClose()],
    [39.0, () => go("#bridal")],
    [42.6, () => go("#loom")],
    [44.6, () => actions.loomPick(0)],
    [45.6, () => actions.loomPick(1)],
    [46.6, () => actions.loomPick(2)],
    [49.6, () => actions.loomAdd()],
    [52.0, () => bag.setOpen(false)],
    [52.4, () => go("#footer", 2.4)],
  ];
}
export const TOUR_END = 56;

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
