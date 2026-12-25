import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { mountGL, QUAD_VERT, SILK_FRAG, silkUniforms } from "../lib/gl";
import { img, RIBBON } from "../data";

const STEP = (Math.PI * 2) / 10; // scroll or drag needed to move one portrait along
const N = RIBBON.length, PW = 700, CH = 1000, GW = 26, GH = 3.7, SPAN = (GH * PW * N) / CH;
export type Spin = { scroll: number; drag: number };

const load = (src: string) => new Promise<HTMLImageElement | null>((done) => {
  const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = src;
});

/** one long woven strip: zari selvedge top and bottom, portraits set into the silk */
function weaveStrip() {
  const k = window.innerWidth < 800 ? 0.58 : 1;
  const c = document.createElement("canvas"); c.width = Math.round(PW * N * k); c.height = Math.round(CH * k);
  const g = c.getContext("2d")!;
  g.scale(k, k);
  g.fillStyle = "#5c0a1a"; g.fillRect(0, 0, PW * N, CH);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8; tex.wrapS = THREE.RepeatWrapping;
  const sources = [img("zari-crimson"), img("zari-butta"), ...RIBBON.map((f) => img(f.img))];
  Promise.all(sources.map(load)).then(([zari, butta, ...shots]) => {
    const bh = 148;
    if (zari) {
      const bw = (PW * N) / 22, sh = zari.height * 0.36; // whole number of tiles, so the loop has no seam
      for (const flip of [false, true]) {
        for (let k = 0; k < 22; k++) {
          g.save();
          g.translate(k * bw + (k % 2 ? bw : 0), flip ? CH : 0);
          g.scale(k % 2 ? -1 : 1, flip ? -1 : 1);
          g.drawImage(zari, 0, 0, zari.width, sh, 0, 0, bw + 1, bh);
          g.restore();
        }
      }
    }
    shots.forEach((im, i) => {
      const x = i * PW + 90, y = 190, w = PW - 180, h = CH - 380;
      if (im) {
        const s = Math.max(w / im.width, h / im.height), sw = w / s, sh = h / s;
        const sx = Math.min(Math.max(im.width * (RIBBON[i].x ?? 0.5) - sw / 2, 0), im.width - sw);
        g.drawImage(im, sx, (im.height - sh) * RIBBON[i].pos, sw, sh, x, y, w, h);
      }
      g.strokeStyle = "#e2c25a"; g.lineWidth = 6; g.strokeRect(x - 6, y - 6, w + 12, h + 12);
      g.lineWidth = 2; g.strokeRect(x - 20, y - 20, w + 40, h + 40);
    });
    if (butta) for (let i = 0; i <= N; i++) for (const y of [300, 500, 700]) for (const dx of [0, PW * N]) g.drawImage(butta, i * PW - 38 + (i === N ? -dx : 0), y - 48, 76, 96);
    tex.needsUpdate = true;
  });
  return tex;
}

const VERT = `
uniform float uTime;
varying vec2 vUv; varying float vShade, vX;
void main(){
  vUv = uv;
  vec3 p = position;
  float a = p.x * 0.78 - uTime * 0.7;
  p.z = sin(a) * 0.62 - p.x * p.x * 0.028 + sin(p.y * 1.6 + p.x * 2.1 + uTime) * 0.07;
  p.y += sin(p.x * 0.52 + uTime * 0.55) * 0.46 + p.x * 0.085;
  vShade = cos(a) * 0.48 - p.x * 0.056; vX = p.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAG = `
precision highp float;
uniform sampler2D uMap; uniform float uOff;
varying vec2 vUv; varying float vShade, vX;
void main(){
  vec4 t = texture2D(uMap, vec2((vUv.x - 0.5) * ${(GW / SPAN).toFixed(5)} + uOff, vUv.y));
  float diff = clamp(1.04 - vShade * 0.5, 0.55, 1.3);
  float sheen = pow(clamp(1.0 - abs(vShade + 0.22), 0.0, 1.0), 12.0);
  vec3 col = t.rgb * diff + vec3(1.0, 0.78, 0.45) * sheen * 0.13;
  col *= mix(1.0, 0.4, smoothstep(3.0, 9.0, abs(vX)));
  gl_FragColor = vec4(col, 1.0);
}`;

/** a flowing length of saree over a rippling backdrop, drawn in one WebGL context */
export default function Ribbon({ spin, onFront }: { spin: MutableRefObject<Spin>; onFront: (i: number) => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const bgScene = new THREE.Scene(), bgCam = new THREE.Camera();
    const uni = silkUniforms("#1c0206", "#6e0d1e");
    const quad = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({ vertexShader: QUAD_VERT, fragmentShader: SILK_FRAG, uniforms: uni, depthTest: false, depthWrite: false });
    bgScene.add(new THREE.Mesh(quad, bgMat));

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const map = weaveStrip();
    const geo = new THREE.PlaneGeometry(GW, GH, 320, 24);
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uMap: { value: map }, uTime: { value: 0 }, uOff: { value: 0.1 } } });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
    let front = -1, angle = 0;
    const stop = mountGL(el, (r, t, w, h) => {
      const aspect = w / h, narrow = aspect < 0.8;
      cam.aspect = aspect;
      const lift = narrow ? 0.15 : 0.7; // keep the cloth below the headline
      cam.position.set(0, lift, narrow ? 13 : 11); cam.lookAt(0, lift, 0); cam.updateProjectionMatrix();
      const target = -(spin.current.scroll + spin.current.drag + t * 0.14);
      angle += (target - angle) * 0.09;
      const off = 0.1 - angle / (STEP * N);
      mat.uniforms.uOff.value = off; mat.uniforms.uTime.value = t;
      const idx = Math.floor((((off % 1) + 1) % 1) * N);
      if (idx !== front) { front = idx; onFront(idx); }
      uni.uTime.value = t; uni.uAspect.value = aspect;
      r.autoClear = false; r.clear(); r.render(bgScene, bgCam); r.clearDepth(); r.render(scene, cam);
    });
    return () => { stop(); quad.dispose(); bgMat.dispose(); geo.dispose(); mat.dispose(); map.dispose(); };
  }, [spin, onFront]);
  return <div ref={host} aria-hidden className="absolute inset-0 bg-espresso" />;
}
