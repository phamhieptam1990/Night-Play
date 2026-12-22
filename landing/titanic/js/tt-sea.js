// Mặt biển bằng shader: sóng nhiều tầng (pháp tuyến kiểu Gerstner), bọt đỉnh sóng, phản chiếu Fresnel + trời/sao/Ngân Hà, tán xạ dưới mặt nước, vệt sáng đèn tàu, bọt dọc thân/mũi, vệt đuôi.
import * as THREE from 'three';
import { FRAG } from './tt-sea-glsl.js';

export function buildSea(scene, q, lamps, mwTex) {
  const NL = Math.min(q.lamps, lamps.length), arr = [];
  const step = lamps.length / NL; for (let i = 0; i < NL; i++) arr.push(new THREE.Vector4(...lamps[Math.floor(i * step)].slice(0, 3).map((v, k) => (k === 1 ? -v : v)), 1));
  const C = (h) => ({ value: new THREE.Color(h) });
  const u = { uTop: C('#000'), uHor: C('#000'), uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: C('#fff'), uSea: C('#0a1830'), uSunVis: { value: 0 }, uStars: { value: 1 },
    uGlint: { value: 0.3 },
    uTime: { value: 0 }, uCalm: { value: 0.6 }, uFog: { value: 0.0003 }, uLamp: { value: 1 }, uMw: { value: 0 }, tMW: { value: mwTex || null }, uFlow: { value: 0 }, uShip: { value: 1 },
      uMove: { value: 1 }, uLamps: { value: arr } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, defines: { NL, OCT: 3 }, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: FRAG
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat); sea.rotation.x = -Math.PI / 2; sea.frustumCulled = false; scene.add(sea);
  return { mesh: sea, u };
}
