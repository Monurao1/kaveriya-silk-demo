import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { mountGL, QUAD_VERT, rgb, silkUniforms, WOVEN_FRAG, zariTexture } from "../lib/gl";

export default function Silk({ base, lit, gold, zari }: { base: string; lit: string; gold: string; zari: string }) {
  const weave = useRef({ uZariA: { value: null as THREE.Texture | null }, uZariB: { value: null as THREE.Texture | null }, uButta: { value: null as THREE.Texture | null }, uMix: { value: 0 } });
  const cache = useRef<Record<string, THREE.Texture>>({});
  const tex = (n: string) => (cache.current[n] ??= zariTexture(n));
  const host = useRef<HTMLDivElement>(null);
  const uni = useRef(silkUniforms(base, lit));
  useEffect(() => {
    const el = host.current!;
    const scene = new THREE.Scene(), cam = new THREE.Camera();
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ vertexShader: QUAD_VERT, fragmentShader: WOVEN_FRAG, uniforms: { ...uni.current, ...weave.current } });
    weave.current.uButta.value = tex("zari-butta");
    scene.add(new THREE.Mesh(geo, mat));
    const target = new THREE.Vector2(0.65, 0.7);
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      target.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
    };
    window.addEventListener("pointermove", move);
    const stop = mountGL(el, (r, t, w, h) => {
      uni.current.uTime.value = t;
      uni.current.uAspect.value = w / h;
      uni.current.uMouse.value.lerp(target, 0.04);
      r.render(scene, cam);
    });
    return () => { window.removeEventListener("pointermove", move); stop(); geo.dispose(); mat.dispose(); Object.values(cache.current).forEach((t) => t.dispose()); cache.current = {}; };
  }, []);
  useEffect(() => {
    const a = rgb(base), b = rgb(lit), c = rgb(gold);
    gsap.to(uni.current.uGold.value, { x: c.x, y: c.y, z: c.z, duration: 1.1, ease: "power2.inOut", overwrite: "auto" });
    gsap.to(uni.current.uBase.value, { x: a.x, y: a.y, z: a.z, duration: 1.1, ease: "power2.inOut" });
    gsap.to(uni.current.uLit.value, { x: b.x, y: b.y, z: b.z, duration: 1.1, ease: "power2.inOut" });
  }, [base, lit, gold]);
  useEffect(() => {
    const w = weave.current;
    if (!w.uZariA.value) { w.uZariA.value = w.uZariB.value = tex(zari); return; }
    gsap.killTweensOf(w.uMix);
    if (w.uMix.value > 0.5) w.uZariA.value = w.uZariB.value;
    w.uMix.value = 0;
    w.uZariB.value = tex(zari);
    gsap.fromTo(w.uMix, { value: 0 }, { value: 1, duration: 1.1, ease: "power2.inOut", onComplete: () => { w.uZariA.value = w.uZariB.value; w.uMix.value = 0; } });
  }, [zari]);
  return <div ref={host} aria-hidden className="absolute inset-0" style={{ background: base }} />;
}
