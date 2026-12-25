/** one huge hanging silk (hero and footer): two threads, one lamp, words stitched into the cloth */
import * as THREE from "three";
import { make, loadImg, flower } from "./cloth";
import type { Silk } from "../data";

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect, uFold, uDir, uReveal, uBand, uCell;
uniform vec2 uMouse;
uniform vec3 uA, uB, uA2, uB2;
uniform sampler2D uZari, uZari2, uButta, uWords;

float height(vec2 p){
  float t = uTime;
  vec2 m = uMouse * vec2(uAspect, 1.0);
  float d = distance(p, m);
  p.x += 0.035 * sin(d * 16.0 - t * 3.0) * exp(-d * 4.0);
  float x = p.x + 0.05 * sin(p.y * 2.6 + t * 0.6) * (1.0 - p.y) + 0.012 * sin(p.y * 7.0 - t);
  float h = sin(x * 17.0 + sin(x * 5.3) * 1.7) * 0.6;
  h += sin(x * 31.0 + p.y * 2.0 + t * 0.4) * 0.14;
  h += sin(x * 7.0 - t * 0.25) * 0.4;
  float f = (p.x / uAspect - uFold) * uAspect;
  h += 2.6 * exp(-f * f * 160.0) * step(-0.19, uFold) * step(uFold, 1.19);
  return h;
}
void main(){
  vec2 p = vUv * vec2(uAspect, 1.0);
  float e = 0.003;
  float h = height(p);
  vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0)) - h) / e * 0.055, -(height(p + vec2(0.0, e)) - h) / e * 0.055, 1.0));
  vec3 L = normalize(vec3((uMouse.x - 0.5) * 0.8, 0.25, 0.8));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float side = clamp(abs(n.x) * 1.7, 0.0, 1.0);
  // which silk is on this side of the fold
  float nu = uDir > 0.0 ? step(vUv.x, uFold) : step(uFold, vUv.x);
  vec3 warp = mix(uA, uA2, nu), weft = mix(uB, uB2, nu);
  vec3 col = mix(warp, weft, side) * (0.42 + 0.78 * diff);
  float sheen = pow(clamp(1.0 - abs(n.x - 0.28) * 2.4, 0.0, 1.0), 6.0);
  col += mix(weft, vec3(1.0, 0.82, 0.7), 0.4) * sheen * 0.22;
  vec2 q = vUv + n.xy * vec2(0.022, 0.012);
  // thread grain
  col *= 0.955 + 0.045 * sin(q.x * uAspect * 900.0) * sin(q.y * 900.0);
  // butta scattered in half drop
  vec2 g = q * vec2(uAspect, 1.0) / uCell;
  g.y += 0.5 * mod(floor(g.x), 2.0);
  vec2 b = (fract(g) - 0.5) / vec2(0.25, 0.32) + 0.5;
  vec3 gold = vec3(0.93, 0.74, 0.36);
  if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) {
    float a = texture2D(uButta, b).a;
    col = mix(col, gold * (0.35 + 0.85 * diff) + sheen * 0.3, a * 0.5);
  }
  if (q.y < uBand) {
    vec2 z = vec2(q.x * uAspect / (uBand * 1.6), clamp(q.y / uBand, 0.01, 0.99));
    vec3 zc = mix(texture2D(uZari, z).rgb, texture2D(uZari2, z).rgb, nu);
    col = zc * (0.6 + 0.65 * diff) + gold * sheen * 0.2;
  }
  float tooth = abs(fract(q.x * uAspect / (uBand * 0.16)) - 0.5) * 2.0;
  col = mix(col, gold * (0.45 + 0.7 * diff), step(q.y, uBand + (1.0 - tooth) * uBand * 0.16) * step(uBand, q.y));
  // stitched words ride the folds; they appear stitch by stitch from the left
  vec2 wq = vUv + n.xy * vec2(0.016, 0.01);
  float show = step(wq.x, uReveal * 1.2 - 0.1 + 0.02 * sin(wq.y * 140.0));
  float shadow = texture2D(uWords, wq + vec2(-0.004, 0.007)).a * show;
  col *= 1.0 - 0.45 * shadow;
  vec4 wd = texture2D(uWords, wq);
  col = mix(col, wd.rgb * (0.66 + 0.46 * diff) + sheen * 0.18, wd.a * show);
  col *= 1.0 - 0.45 * pow(distance(vUv, vec2(0.5)), 2.2);
  gl_FragColor = vec4(col, 1.0);
}`;

const vec = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export type Line = { text: string; x: number; y: number; size: number; align?: CanvasTextAlign; maxW?: number };

/** words drawn as embroidery: gold satin stitches with a darker edge. x, y, size are fractions of the box */
export function stitched(w: number, h: number, lines: Line[]) {
  const c = make(w, h), g = c.getContext("2d")!;
  const stripes = make(12, 12), s = stripes.getContext("2d")!;
  const gr = s.createLinearGradient(0, 0, 0, 12);
  gr.addColorStop(0, "#fbe7a3"); gr.addColorStop(0.55, "#e9c163"); gr.addColorStop(1, "#a97d2a");
  s.fillStyle = gr; s.fillRect(0, 0, 12, 12);
  const tile = Math.max(5, Math.round(h / 130));
  const small = make(tile, tile); small.getContext("2d")!.drawImage(stripes, 0, 0, tile, tile);
  const pat = g.createPattern(small, "repeat")!;
  pat.setTransform(new DOMMatrix().rotate(-9));
  for (const l of lines) {
    let size = l.size * h;
    g.textAlign = l.align ?? "left"; g.textBaseline = "alphabetic";
    g.letterSpacing = `${-size * 0.04}px`;
    g.font = `900 ${size}px Inter, sans-serif`;
    const max = (l.maxW ?? 1) * w, m = g.measureText(l.text).width;
    if (m > max) { size *= max / m; g.font = `900 ${size}px Inter, sans-serif`; g.letterSpacing = `${-size * 0.04}px`; }
    g.lineJoin = "round"; g.lineWidth = Math.max(2, size * 0.035); g.strokeStyle = "#8a611c";
    g.strokeText(l.text, l.x * w, l.y * h);
    g.fillStyle = pat; g.fillText(l.text, l.x * w, l.y * h);
  }
  return c;
}

function buttaTex() {
  const c = make(128, 160), g = c.getContext("2d")!;
  flower(g, 64, 80, 58, "#fff");
  return new THREE.CanvasTexture(c);
}

export class HangingSilk {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.Camera();
  private zari: Record<string, THREE.Texture> = {};
  private words: THREE.Texture | null = null;
  u: Record<string, { value: any }>;

  constructor(host: HTMLElement, silk: Silk) {
    this.r = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.4));
    this.r.domElement.className = "fill";
    host.appendChild(this.r.domElement);
    this.u = {
      uTime: { value: 0 }, uAspect: { value: 1 }, uFold: { value: -0.3 }, uDir: { value: 1 }, uReveal: { value: 1.2 }, uBand: { value: 0.14 }, uCell: { value: 0.2 },
      uMouse: { value: new THREE.Vector2(0.5, 0.6) },
      uA: { value: vec(silk.a) }, uB: { value: vec(silk.b) }, uA2: { value: vec(silk.a) }, uB2: { value: vec(silk.b) },
      uZari: { value: this.tex(silk) }, uZari2: { value: this.tex(silk) }, uButta: { value: buttaTex() }, uWords: { value: new THREE.CanvasTexture(make(2, 2)) },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }", fragmentShader: FRAG, uniforms: this.u });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  }
  private tex(s: Silk) {
    if (!this.zari[s.zari]) {
      // the border starts as its own colour and becomes real zari when the photo arrives
      const c = make(4, 4), g = c.getContext("2d")!; g.fillStyle = s.border; g.fillRect(0, 0, 4, 4);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.MirroredRepeatWrapping; t.colorSpace = THREE.NoColorSpace;
      this.zari[s.zari] = t;
      loadImg(s.zari).then((i) => { if (i.width) { t.dispose(); t.image = i as never; t.needsUpdate = true; } });
    }
    return this.zari[s.zari];
  }
  /** the next silk waits behind the fold */
  next(s: Silk) { this.u.uA2.value = vec(s.a); this.u.uB2.value = vec(s.b); this.u.uZari2.value = this.tex(s); }
  settle(s: Silk) { this.next(s); this.u.uA.value = vec(s.a); this.u.uB.value = vec(s.b); this.u.uZari.value = this.tex(s); this.u.uFold.value = -0.3; this.u.uDir.value = 1; }
  write(lines: Line[], w: number, h: number) {
    const k = Math.min(1.4, devicePixelRatio, 2000 / Math.max(w, 1));
    this.words?.dispose();
    this.words = new THREE.CanvasTexture(stitched(w * k, h * k, lines));
    this.words.minFilter = THREE.LinearFilter; this.words.generateMipmaps = false;
    this.u.uWords.value = this.words;
  }
  size(w: number, h: number) { this.r.setSize(w, h, false); this.u.uAspect.value = w / h; }
  draw(t: number) { this.u.uTime.value = t; this.r.render(this.scene, this.cam); }
  dispose() { this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
}
