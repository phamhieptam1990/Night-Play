// Giai đoạn "thân tàu trần" cho cảnh Belfast 31/5/1911: lúc hạ thuỷ Titanic CHƯA có ống khói, thượng tầng, cột buồm, cờ, xuồng; thân sơn xám. Cắt mô hình bằng mặt phẳng y = CUT
// (clipping, không đổi dữ liệu mô hình), phủ nắp boong thép, đổi màu thân sang xám, ẩn khói ống khói. set(false) trả lại tàu đầy đủ.
import * as THREE from 'three';

const CUT = 9.6, PLANE = new THREE.Plane(new THREE.Vector3(0, -1, 0), CUT);
const GREY = { black: 9, white: '#b4b7bb', red: '#4d2e29' };
export function createStage(scene) {
  scene.renderer.localClippingEnabled = true;
  const cap = new THREE.Group(), deck = new THREE.MeshStandardMaterial({ color: '#2f3033', roughness: 0.9, metalness: 0.2 });
  [[0, 0, 200, 22], [105, 0, 40, 14], [-108, 0, 36, 15], [130, 0, 14, 7], [-128, 0, 12, 8]].forEach(([x, z, l, w]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.3, w), deck); m.position.set(x, CUT - 0.2, z); cap.add(m);
  }); cap.visible = false; scene.scene.add(cap);
  let on = false;
  const mats = () => { const g = scene.scene.getObjectByName('titanic-model'), out = new Set(); g && g.traverse((o) => { o.isMesh && o.material && out.add(o.material); }); return [...out]; };
  return {
    set(v) {
      if (v === on) return; on = v; cap.visible = v;
      if (scene.smoke && scene.smoke.object) scene.smoke.object.visible = !v;
      mats().forEach((m) => {
        const n = m.name || '', u = m.userData; if (!u.c0) u.c0 = m.color.clone();
        m.clippingPlanes = v ? [PLANE] : null; m.clipShadows = false;
        const k = /^black/.test(n) ? 'black' : /^white/.test(n) ? 'white' : /^red/.test(n) ? 'red' : null;
        if (!k) { m.needsUpdate = true; return; }
        m.emissive && m.emissive.set(v && k !== 'red' ? '#3c3f42' : '#000000');
        m.color.copy(u.c0); if (v) { if (k === 'black') m.color.multiplyScalar(GREY.black); else m.color.set(GREY[k]); }
        m.needsUpdate = true;
      });
    },
    has: () => on
  };
}
