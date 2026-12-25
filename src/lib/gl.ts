import * as THREE from "three";

/** a renderer that only draws while its canvas is on screen */
export function mountGL(host: HTMLElement, draw: (r: THREE.WebGLRenderer, t: number, w: number, h: number) => void, alpha = false) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha, powerPreference: "high-performance" });
  } catch {
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);
  let visible = true, w = 1, h = 1, raf = 0;
  const size = () => {
    w = host.clientWidth || 1; h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
  };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; }); io.observe(host);
  const start = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (visible) draw(renderer, (performance.now() - start) / 1000, w, h);
  };
  loop();
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}

export const QUAD_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const SILK_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect;
uniform vec2 uMouse;
uniform vec3 uBase, uLit, uGold;

float height(vec2 p, float t){
  vec2 m = uMouse * vec2(uAspect, 1.0);
  float d = distance(p, m);
  p += normalize(p - m + 1e-4) * 0.05 * exp(-d * 3.0) * sin(d * 18.0 - t * 4.0);
  p.x += 0.22 * sin(p.y * 2.1 + t * 0.35);
  p.y += 0.16 * sin(p.x * 2.7 - t * 0.28);
  float h = sin(p.x * 6.0 + p.y * 2.2 + t * 0.5) * 0.55;
  h += sin(p.x * 10.5 - p.y * 4.0 - t * 0.33 + sin(p.y * 3.0)) * 0.24;
  h += sin((p.x + p.y) * 3.2 + t * 0.2) * 0.42;
  return h;
}
void main(){
  vec2 p = vUv * vec2(uAspect, 1.0);
  float e = 0.004, t = uTime;
  float h = height(p, t);
  vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0), t) - h) / e * 0.09, -(height(p + vec2(0.0, e), t) - h) / e * 0.09, 1.0));
  vec3 L = normalize(vec3(uMouse.x - 0.5, uMouse.y - 0.3, 0.75));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 14.0);
  vec3 col = mix(uBase, uLit, diff * diff);
  col += uGold * spec * 0.34;
  col += uGold * 0.05 * pow(0.5 + 0.5 * h, 3.0);
  col += (fract(sin(dot(vUv * vec2(913.0, 511.0), vec2(12.9, 78.2))) * 43758.5) - 0.5) * 0.018;
  col *= 1.0 - 0.55 * pow(distance(vUv, vec2(0.5)), 2.0);
  gl_FragColor = vec4(col, 1.0);
}`;

export const WOVEN_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect;
uniform vec2 uMouse;
uniform vec3 uBase, uLit, uGold;
uniform sampler2D uZariA, uZariB, uButta;
uniform float uMix;

float height(vec2 p, float t){
  vec2 m = uMouse * vec2(uAspect, 1.0);
  float d = distance(p, m);
  p += normalize(p - m + 1e-4) * 0.05 * exp(-d * 3.0) * sin(d * 18.0 - t * 4.0);
  p.x += 0.22 * sin(p.y * 2.1 + t * 0.35);
  p.y += 0.16 * sin(p.x * 2.7 - t * 0.28);
  float h = sin(p.x * 6.0 + p.y * 2.2 + t * 0.5) * 0.55;
  h += sin(p.x * 10.5 - p.y * 4.0 - t * 0.33 + sin(p.y * 3.0)) * 0.24;
  h += sin((p.x + p.y) * 3.2 + t * 0.2) * 0.42;
  return h;
}
void main(){
  vec2 p = vUv * vec2(uAspect, 1.0);
  float e = 0.004, t = uTime;
  float h = height(p, t);
  vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0), t) - h) / e * 0.09, -(height(p + vec2(0.0, e), t) - h) / e * 0.09, 1.0));
  vec3 L = normalize(vec3(uMouse.x - 0.5, uMouse.y - 0.3, 0.75));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 14.0);
  vec3 col = mix(uBase, uLit, diff * diff);
  col += uGold * spec * 0.34;
  col += uGold * 0.05 * pow(0.5 + 0.5 * h, 3.0);
  // the weave rides on the cloth: everything below samples through the folds
  vec2 q = vUv + n.xy * 0.03;
  float light = 0.45 + 0.8 * diff;
  float cell = uAspect < 0.8 ? 0.11 : 0.17;
  vec2 g = q * vec2(uAspect, 1.0) / cell;
  g.x += 0.5 * mod(floor(g.y), 2.0);
  vec2 b = (fract(g) - 0.5) / vec2(0.34, 0.44) + 0.5;
  if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) {
    vec4 m = texture2D(uButta, b);
    col = mix(col, m.rgb * light + uGold * spec * 0.5, m.a * 0.62);
  }
  float band = uAspect < 0.8 ? 0.15 : 0.23;
  if (q.y < band) {
    vec2 zuv = vec2(q.x * uAspect / (band * 0.85), clamp(q.y / band, 0.01, 0.99));
    vec3 zari = mix(texture2D(uZariA, zuv).rgb, texture2D(uZariB, zuv).rgb, uMix);
    col = zari * (0.62 + 0.62 * diff) + uGold * spec * 0.25;
  }
  col = mix(col, uGold * light, smoothstep(0.003, 0.0, abs(q.y - band - 0.014)));
  col += (fract(sin(dot(vUv * vec2(913.0, 511.0), vec2(12.9, 78.2))) * 43758.5) - 0.5) * 0.018;
  col *= 1.0 - 0.55 * pow(distance(vUv, vec2(0.5)), 2.0);
  gl_FragColor = vec4(col, 1.0);
}`;

export const silkUniforms = (base: string, lit: string) => ({
  uTime: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(0.65, 0.7) },
  uBase: { value: rgb(base) }, uLit: { value: rgb(lit) }, uGold: { value: rgb("#f0cf7a") },
});
/** plain sRGB values: these shaders write straight to the screen */
export function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** real zari, cut from the rail photograph */
export function zariTexture(name: string) {
  const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}assets/${name}.webp`);
  t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 4;
  return t;
}
