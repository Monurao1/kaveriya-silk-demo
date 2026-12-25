import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import BagDrawer from "./components/BagDrawer";
import Intro from "./components/Intro";
import Nav from "./components/Nav";
import Ticker from "./components/Ticker";
import Arches from "./sections/Arches";
import Bridal from "./sections/Bridal";
import Endless from "./sections/Endless";
import Films from "./sections/Films";
import Footer from "./sections/Footer";
import Forever from "./sections/Forever";
import Hero from "./sections/Hero";
import Loom from "./sections/Loom";
import Look from "./sections/Look";
import Rail from "./sections/Rail";
import { lenis, startScroll } from "./lib/scroll";
import { gate } from "./lib/preload";
import { resetStage, runTour } from "./lib/tour";
import { BagProvider, useBag } from "./store";

const REEL = new URLSearchParams(location.search).get("reel") === "1";

function Site() {
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [touring, setTouring] = useState(REEL);
  const [atTop, setAtTop] = useState(true);
  const bag = useBag();
  const bagRef = useRef(bag); bagRef.current = bag;
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const stop = startScroll();
    setReady(true);
    const check = () => setAtTop(window.scrollY < window.innerHeight * 0.4);
    window.addEventListener("scroll", check, { passive: true });
    return () => { window.removeEventListener("scroll", check); stop(); };
  }, []);

  const begin = useCallback(() => {
    stopRef.current?.();
    resetStage(bagRef.current);
    let dead = false, stop: (() => void) | undefined;
    stopRef.current = () => { dead = true; stop?.(); };
    gate(true).then(() => { if (!dead) stop = runTour(() => { stopRef.current = null; setTouring(false); }); });
  }, []);
  const play = () => { setTouring(true); setShowIntro(true); setIntro((n) => n + 1); begin(); };

  useEffect(() => {
    if (ready && REEL) begin();
    return () => stopRef.current?.();
  }, [ready, begin]);

  // any manual input hands control straight back
  useEffect(() => {
    document.documentElement.classList.toggle("reel-mode", touring);
    if (!touring) return;
    const cancel = (e: Event) => {
      if (e instanceof KeyboardEvent) { if (e.code !== "Space" && e.key !== "Escape") return; e.preventDefault(); }
      stopRef.current?.(); stopRef.current = null;
      setTouring(false); setShowIntro(false);
      lenis?.start(); lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((n) => window.addEventListener(n, cancel, { passive: n !== "keydown" }));
    return () => events.forEach((n) => window.removeEventListener(n, cancel));
  }, [touring]);

  const introDone = useCallback(() => setShowIntro(false), []);
  return (
    <>
      <Nav hidden={showIntro} />
      <main>
        <Hero />
        <Arches />
        <Look />
        <Endless />
        <Forever />
        <Rail />
        <Films />
        <Bridal />
        <Loom />
      </main>
      <Footer />
      <Ticker />
      <BagDrawer />
      {ready && showIntro ? <Intro key={intro} full={touring} onDone={introDone} /> : null}
      {!touring && !showIntro && !bag.open && atTop ? <button onClick={play} className="tour-btn"><Play size={12} fill="currentColor" /> Demo tour</button> : null}
    </>
  );
}

export default function App() {
  return <BagProvider><Site /></BagProvider>;
}
