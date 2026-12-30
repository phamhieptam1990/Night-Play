/* rb-lesson-glass.js - "khối kính": mảnh đang học đặc (vật liệu gốc), mảnh khác thành kính trong ám màu, viền sáng mảnh; lõi trục nhìn thấy qua kính.
 * Không dùng transmission (nặng iPhone 11): chỉ vật liệu trong suốt không ghi depth; viền sáng vẽ sẵn trong texture (không thêm draw call).
 * API: createGlass(mats) -> { paint(cube, state, keys, on), core() -> Group, rebuild(), dispose() }. keys = Set khoá mảnh (rb-piece.js), null/on=false = khối thường. */
import * as THREE from 'three';
import { keyAt, facelet } from './rb-piece.js';
import { FACES } from './rb-materials.js';

const isLight = () => document.documentElement.getAttribute('data-rb-theme') === 'light';

function glassTexture(light) {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  const box = (m, r) => { g.beginPath(); g.moveTo(m + r, m); g.arcTo(n - m, m, n - m, n - m, r); g.arcTo(n - m, n - m, m, n - m, r);
    g.arcTo(m, n - m, m, m, r); g.arcTo(m, m, n - m, m, r); g.closePath(); };
  g.fillStyle = 'rgba(255,255,255,' + (light ? 0.36 : 0.11) + ')'; box(2, 16); g.fill();
  const sh = g.createLinearGradient(0, 0, n, n);
  sh.addColorStop(0.28, 'rgba(255,255,255,0)'); sh.addColorStop(0.42, 'rgba(255,255,255,.16)'); sh.addColorStop(0.56, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fill();
  g.strokeStyle = 'rgba(255,255,255,' + (light ? 1 : 0.62) + ')'; g.lineWidth = light ? 8 : 5; box(light ? 6 : 5, 14); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createGlass(mats) {
  let light = isLight(), tex = glassTexture(light), core = null, stickSize = 0;
  const stickers = {};
  const body = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  FACES.split('').forEach((f) => { stickers[f] = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    forceSinglePass: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); });
  // nền sáng: thân đen của mảnh đặc nhìn qua kính thành mảng tối loang -> mảnh đặc dùng thân xám đá khi bật kính
  const slate = mats.body.clone(); slate.color.set(0x4a5166);
  function colours() {
    body.color.set(light ? 0xd9e0f2 : 0xa9bbe6); body.opacity = light ? 0.42 : 0.075;   // nền sáng: thân kính trắng sữa, che bớt mảng đen phía sau
    if (core) core.userData.mat.color.set(light ? 0xc6ccdc : 0x6b7183);
    FACES.split('').forEach((f) => { stickers[f].color.copy(mats.stickers[f].color); 
      stickers[f].color.lerp(new THREE.Color(light ? 0x47587c : 0x9fb2d8), light ? (f === 'U' ? 0.8 : 0.18) : 0.34); });   // kính chỉ còn ám màu nhẹ
  }
  function fitTexture(geo) {   // UV của ShapeGeometry = toạ độ thô: trải đúng một texture lên cả nhãn (đổi theo kiểu khối)
    geo.computeBoundingBox(); const s = geo.boundingBox.max.x - geo.boundingBox.min.x;
    if (Math.abs(s - stickSize) < 1e-4) return;
    stickSize = s; tex.repeat.set(1 / s, 1 / s); tex.offset.set(0.5, 0.5);
  }
  function rebuild() {
    const l = isLight();
    if (l !== light) { light = l; tex.dispose(); tex = glassTexture(light); stickSize = 0; FACES.split('').forEach((f) => { stickers[f].map = tex; stickers[f].needsUpdate = true; }); }
    colours();
  }
  function makeCore() {   // lõi: cầu giữa + 3 trục tới 6 tâm (đặc, để kính có cái mà nhìn xuyên vào)
    if (core) return core;
    core = new THREE.Group(); core.name = 'glass-core'; core.visible = false;
    const mat = new THREE.MeshStandardMaterial({ color: light ? 0xc6ccdc : 0x6b7183, roughness: 0.45, metalness: 0.15 }); core.userData.mat = mat;
    const add = (geo, rx, rz) => { const m = new THREE.Mesh(geo, mat); m.rotation.set(rx, 0, rz); m.raycast = () => {}; core.add(m); };
    add(new THREE.SphereGeometry(0.46, 20, 14), 0, 0);
    const rod = new THREE.CylinderGeometry(0.11, 0.11, 2, 10);
    add(rod, 0, 0); add(rod, 0, Math.PI / 2); add(rod, Math.PI / 2, 0);
    return core;
  }
  function paint(cube, state, keys, on) {
    const use = !!(on && keys && state && state.length === 54 && cube.N === 3);
    if (use) { colours(); if (cube.cubies.length) fitTexture(cube.cubies[0].stickers[0].mesh.geometry); }
    if (core) core.visible = use;
    cube.cubies.forEach((cb) => {
      const solid = !use || keys.has(keyAt(state, cb.pos));
      cb.group.children[0].material = !solid ? body : use && light ? slate : mats.body;
      if (!state || state.length !== 54 || cube.N !== 3) return;   // cỡ khác: anim tự tô nhãn
      cb.stickers.forEach((s) => {
        const i = facelet(cb.pos, s.face); if (i < 0) return;
        s.mesh.material = solid ? mats.stickers[state.charAt(i)] : stickers[state.charAt(i)];
      });
    });
  }
  colours();
  return { paint, rebuild, core: makeCore, mats: { body, slate, stickers },
    dispose() { tex.dispose(); body.dispose(); slate.dispose(); FACES.split('').forEach((f) => stickers[f].dispose()); } };
}
