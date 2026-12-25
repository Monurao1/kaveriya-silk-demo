import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as THREE from "three";
import { inr, silk, SILKS, type Who } from "../data";
import { flower, loadImg, make, onNear, weave, zariBand } from "../lib/cloth";
import { actions } from "../lib/scroll";
import { AddPill, Head } from "../components/ui";

const PANELS: Who[] = ["crimson", "teal", "mustard", "magenta", "ivory", "navy", "saffron", "violet", "emerald", "rose"];
const PW = 420, PH = 560;

/** one saree, woven: photographs sit in gold frames between two zari borders, and it never ends */
async function cloth() {
  const [, photos] = await Promise.all([
    Promise.all(SILKS.map((s) => loadImg(s.zari))),
    Promise.all(PANELS.map((p) => loadImg(`saree-hero-${p}`))),
  ]);
  const c = make(PW * PANELS.length, PH), g = c.getContext("2d")!;
  const base = silk("crimson");
  const body = { ...base, a: "#5e0916", b: "#8a1424", pattern: "plain" as const };
  g.fillStyle = g.createPattern(weave(body), "repeat")!; g.fillRect(0, 0, c.width, PH);
  zariBand(g, silk("crimson"), 0, PH - 74, c.width, 74);
  g.save(); g.translate(0, 74); g.scale(1, -1); zariBand(g, silk("crimson"), 0, 0, c.width, 74); g.restore();
  photos.forEach((p, i) => {
    const x = i * PW + 62, y = 100, w = PW - 124, h = PH - 200;
    if (p.width) {
      const k = Math.max(w / p.width, h / p.height), sw = w / k, sh = h / k;
      g.drawImage(p, (p.width - sw) / 2, (p.height - sh) * 0.18, sw, sh, x, y, w, h);
    }
    g.strokeStyle = "#eac66c"; g.lineWidth = 9; g.strokeRect(x, y, w, h);
    g.lineWidth = 2; g.strokeRect(x - 14, y - 14, w + 28, h + 28);
    for (let k = 0; k < 5; k++) flower(g, i * PW + 24, 130 + k * 75, 15, "#dcb45a");
  });
  return c;
}

export default function Endless() {
  const [mid, setMid] = useState(0);
  const root = useRef<HTMLElement>(null), host = useRef<HTMLDivElement>(null);
  const drive = useRef({ off: 0, push: 0, drag: 0, x: null as number | null, enter: 1 });

  useEffect(() => {
    let dead = false, undo = () => {};
    actions.endless = (n = 1) => (drive.current.push += n);
    const unwatch = onNear(root.current!, async () => {
      const canvas = await cloth();
      if (dead) return;
      const el = host.current!;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      renderer.domElement.className = "fill";
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      // power-of-two so it can repeat for ever
      const pot = make(4096, 512); pot.getContext("2d")!.drawImage(canvas, 0, 0, 4096, 512);
      const tex = new THREE.CanvasTexture(pot);
      tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 8;
      const uni = { uMap: { value: tex }, uOff: { value: 0 }, uTime: { value: 0 }, uLen: { value: 1 }, uShow: { value: 0 } };
      const mat = new THREE.ShaderMaterial({
        uniforms: uni, side: THREE.DoubleSide, transparent: true,
        vertexShader: `uniform float uTime; varying vec2 vUv; varying float vL; varying float vD;
          void main(){ vUv = uv; vec3 p = position;
            float w = sin(uv.x*19.0 - uTime*1.6 + uv.y*2.0)*0.13 + sin(uv.x*43.0 - uTime*2.3 - uv.y*3.0)*0.045;
            float calm = smoothstep(0.04, 0.2, abs(uv.x - 0.6));
            p.z += w*(0.25 + 0.75*calm); p.y += sin(uv.x*11.0 - uTime)*0.09;
            vL = cos(uv.x*19.0 - uTime*1.6 + uv.y*2.0);
            vec4 mv = modelViewMatrix*vec4(p,1.0); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform sampler2D uMap; uniform float uOff, uLen, uShow; varying vec2 vUv; varying float vL; varying float vD;
          void main(){ vec4 c = texture2D(uMap, vec2(vUv.x*uLen - uOff, vUv.y));
            float near = 1.0 - smoothstep(0.08, 0.34, abs(vUv.x - 0.6));
            c.rgb *= (0.5 + 0.55*near) * (0.9 + 0.22*vL);
            c.rgb = mix(c.rgb, vec3(0.07,0.01,0.02), smoothstep(12.0, 24.0, vD));
            if (vUv.x > uShow) discard;
            gl_FragColor = vec4(c.rgb, 1.0); }`,
      });
      let geo: THREE.BufferGeometry | null = null, mesh: THREE.Mesh | null = null, len = 1;
      const build = () => {
        const w = el.clientWidth, h = el.clientHeight, phone = w / h < 0.9;
        renderer.setSize(w, h, false);
        cam.aspect = w / h; cam.position.set(0, 0, phone ? 13.5 : 11); cam.updateProjectionMatrix();
        const half = Math.tan((18 * Math.PI) / 180) * cam.position.z, wide = half * cam.aspect;
        const tall = phone ? half * 0.72 : half * 0.95;
        const pts = phone
          ? [[-wide * 3.4, 3.4, -13], [-wide * 1.7, -0.6, -6], [-wide * 0.6, -0.9, -0.6], [wide * 0.25, -0.5, 0.6], [wide * 1.3, 0.6, -1.4], [wide * 3, 2.2, -6]]
          : [[-wide * 1.7, 2.4, -14], [-wide * 0.95, -0.9, -7], [-wide * 0.3, -1.1, -1.4], [wide * 0.22, -0.55, 0.3], [wide * 0.78, 0.35, -0.8], [wide * 1.45, 1.7, -4]];
        const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
        const N = 220, M = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
        len = curve.getLength();
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i <= N; i++) {
          const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u);
          const side = up.clone().addScaledVector(t, -t.y).normalize();
          for (let j = 0; j <= M; j++) { const v = j / M, q = p.clone().addScaledVector(side, (v - 0.5) * tall); pos.push(q.x, q.y, q.z); uv.push(u, v); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
        geo?.dispose();
        geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        if (mesh) mesh.geometry = geo; else scene.add((mesh = new THREE.Mesh(geo, mat)));
        mesh!.position.y = phone ? 0.75 : 0;
        uni.uLen.value = len / (tall * (4096 / 512) * (PW * PANELS.length / PH) / (4096 / 512));
      };
      const ro = new ResizeObserver(build); ro.observe(el); build();
      let on = false, raf = 0, last = 0, shown = -1;
      const io = new IntersectionObserver((e) => (on = e[e.length - 1].isIntersecting), { threshold: 0.05 }); io.observe(el);
      const loop = (ms: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
        if (!on || document.hidden) return;
        const d = drive.current, one = 1 / PANELS.length;
        const glide = d.push * Math.min(1, dt * 4); d.push -= glide;
        d.off += (d.x === null ? dt * 0.028 : 0) + glide * one + d.drag; d.drag = 0;
        uni.uOff.value = d.off; uni.uTime.value = ms / 1000;
        uni.uShow.value = Math.min(1.01, uni.uShow.value + dt * 0.75);
        const k = Math.floor(((((0.6 * uni.uLen.value - d.off) % 1) + 1) % 1) * PANELS.length);
        if (k !== shown) { shown = k; setMid(k); }
        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(loop);
      undo = () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); geo?.dispose(); mat.dispose(); tex.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); };
    });
    return () => { dead = true; unwatch(); undo(); };
  }, []);

  const s = silk(PANELS[mid]);
  const d = drive.current;
  return (
    <section id="endless" ref={root} className="scene dark endless">
      <div ref={host} className="fill drag"
        onPointerDown={(e) => { d.x = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (d.x !== null) { d.drag += (e.clientX - d.x) / (e.currentTarget.clientWidth * 3); d.x = e.clientX; } }}
        onPointerUp={() => (d.x = null)} onPointerCancel={() => (d.x = null)} />
      <Head eyebrow="The Muse" a="One endless" b="saree." />
      <div className="endless-info" key={s.id}>
        <p className="eyebrow">{s.kind}</p><h3>{s.name}</h3><p>{s.note}</p><strong>{inr(s.price)}</strong>
        <div className="row">
          <button aria-label="Pull back" className="dot-btn" onClick={() => (d.push -= 1)}><ChevronLeft size={18} /></button>
          <AddPill item={{ id: `saree-${s.id}`, name: s.name, price: s.price, image: `w-${s.id}`, pos: "50% 15%" }} />
          <button aria-label="Pull on" className="dot-btn" onClick={() => (d.push += 1)}><ChevronRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}
