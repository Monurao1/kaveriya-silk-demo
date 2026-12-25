import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { mountGL, zariTexture } from "../lib/gl";

const VERT = `
uniform float uOpen, uTime, uSide;
varying vec2 vUv; varying float vSlope;
void main(){
  vUv = uv;
  float u = uv.x;                                   // 0 outer edge .. 1 inner edge
  float lag = clamp(uOpen * 1.3 - (1.0 - uv.y) * 0.3, 0.0, 1.0);
  float o = lag * lag * (3.0 - 2.0 * lag);
  float moving = sin(3.14159 * clamp(uOpen, 0.0, 1.0));
  float width = 1.02 * (1.0 - o * 1.04);
  float x = -1.02 + u * width;
  x += moving * 0.035 * sin(uv.y * 7.0 - uTime * 5.0) * u;
  float phase = u * 37.7 + sin(uv.y * 2.6 + uTime * 0.7) * (0.35 + moving);
  x += 0.012 * sin(phase) * (1.0 - o * 0.5);
  vSlope = cos(phase) * (0.85 + o * 0.9) + 0.25 * cos(phase * 2.3 + uv.y * 4.0);
  float y = position.y * 1.02 + 0.012 * sin(phase) * (1.0 - uv.y);
  gl_Position = vec4(uSide * x, y, 0.0, 1.0);
}`;
const FRAG = `
precision highp float;
uniform float uSide, uOpen, uRep;
uniform sampler2D uZari;
varying vec2 vUv; varying float vSlope;
void main(){
  vec3 n = normalize(vec3(-vSlope * uSide, 0.0, 1.0));
  vec3 L = normalize(vec3(-0.35, 0.25, 0.9));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0,0,1)), 0.0, 1.0), 9.0);
  vec3 velvet = vec3(0.416, 0.043, 0.106);
  vec3 col = velvet * (0.22 + diff * 1.05) + vec3(0.95, 0.45, 0.42) * spec * 0.2;
  col *= 0.82 + 0.3 * smoothstep(0.0, 0.5, vUv.y) - 0.28 * smoothstep(0.75, 1.0, vUv.y);
  col += (fract(sin(dot(vUv * vec2(700.0, 900.0), vec2(12.9, 78.2))) * 43758.5) - 0.5) * 0.025;
  // real woven border along the hem, and a gold edge once the halves start to part
  vec2 zuv = vec2(vUv.x * uRep + vSlope * 0.035, (vUv.y - 0.072) / 0.15);
  if (zuv.y > 0.0 && zuv.y < 1.0) col = texture2D(uZari, zuv).rgb * (0.3 + diff * 0.95) + spec * 0.22;
  float trim = (vUv.x - 0.885) / 0.095;
  if (trim > 0.0 && trim < 1.0) col = texture2D(uZari, vec2(vUv.y * uRep * 0.95, trim)).rgb * (0.42 + diff * 0.85) + spec * 0.25;
  col = mix(col, vec3(0.83, 0.686, 0.216) * (0.55 + diff * 0.6), step(abs(vUv.x - 0.878), 0.0016) + step(abs(vUv.x - 0.987), 0.0016));
  float rules = step(abs(vUv.y - 0.064), 0.0015) + step(abs(vUv.y - 0.232), 0.0015);
  float edge = (step(0.988, vUv.x) + step(abs(vUv.x - 0.976), 0.0012)) * smoothstep(0.0, 0.14, uOpen);
  vec3 gilt = vec3(0.83, 0.686, 0.216) * (0.55 + diff * 0.6) + spec * 0.6;
  gl_FragColor = vec4(mix(col, gilt, clamp(rules + edge, 0.0, 1.0)), 1.0);
}`;

/** two velvet halves; `open` is read every frame: 0 closed, 1 parted */
export default function Curtain({ open, className }: { open: MutableRefObject<{ v: number }>; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = new THREE.Scene(), cam = new THREE.Camera();
    const geo = new THREE.PlaneGeometry(2, 2, 160, 48);
    const zari = zariTexture("zari-crimson");
    const mats = [1, -1].map((side) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, depthTest: false,
        uniforms: { uOpen: { value: 0 }, uTime: { value: 0 }, uSide: { value: side }, uRep: { value: 8 }, uZari: { value: zari } },
      });
      const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; scene.add(mesh);
      return m;
    });
    const stop = mountGL(host.current!, (r, t, w, h) => {
      mats.forEach((m) => { m.uniforms.uOpen.value = open.current.v; m.uniforms.uTime.value = t; m.uniforms.uRep.value = w / 2 / (h * 0.15 * 0.85); });
      r.render(scene, cam);
    }, true);
    return () => { stop(); zari.dispose(); geo.dispose(); mats.forEach((m) => m.dispose()); };
  }, [open]);
  return <div ref={host} aria-hidden className={className} />;
}
