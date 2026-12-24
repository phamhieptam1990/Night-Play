// Môi trường 5 tầng: trời ở js/look, còn lại ở đây (đất, biển mây, cây cỏ, làng, mây tích, tiền cảnh). Máy đứng yên, thế giới trôi và xoay quanh máy.
// createEnv({THREE, scene, camera, quality, look}) → { setParams(p, night), move(dt, v, psi), update(dt, t, still), degrade(d), tris(), pos }
import { createTerrain } from './terrain.js';
import { createVeg } from './veg.js';
import { createClouds } from './clouds.js';
import { createFront } from './front.js';
import { createStargaze } from './stargaze.js';
import { createSea } from './sea.js';
import { landTextures } from './maps.js';

const KEYS = ['amp', 'peak', 'river', 'coast', 'fields', 'forest', 'meadow', 'trees', 'village', 'snow', 'alt', 'sea', 'seaOn', 'himal'];
export function createEnv({ THREE, scene, camera, quality, look }) {
  const U = { ...look.uniforms, uBtPos: { value: new THREE.Vector2() }, uBtRot: { value: new THREE.Vector2(1, 0) }, uBend: { value: 0 }, uArcB: { value: 0 }, ...landTextures(THREE) };
  const up = (k) => 'u' + k[0].toUpperCase() + k.slice(1);
  for (const k of KEYS) U[up(k)] = { value: 0 };
  const first = scene.children.length;
  const terrain = createTerrain(THREE, scene, U, quality), veg = createVeg(THREE, scene, U, quality), sea = createSea(THREE, scene, U, quality);
  const clouds = createClouds(THREE, scene, U, quality), front = createFront(THREE, scene, camera, U, quality, veg.houses);
  const ground = scene.children.slice(first), kept = new Map();   // mọi lưới đất/cây/mây, để phim có bối cảnh riêng tắt đi
  const stars = createStargaze(THREE, scene, quality), pos = { x: 0, z: 0 };
  let psi = 0, over = null, last = null;
  // cảnh phim của loài biển: cả vùng dưới là mặt nước
  const OVER_SEA = { coast: 1, river: 0, fields: 0, forest: 0, meadow: 0, trees: 0, village: 0, peak: 0, amp: 0 };
  return {
    pos, U,
    setParams(prm, night) {
      last = [prm, night];
      const p = over ? { ...prm, ...over } : prm;
      for (const k of KEYS) U[up(k)].value = p[k];
      U.uBend.value = p.bend; U.uArcB.value = p.arc * 8;
      sea.set(p); veg.set(p); clouds.set(p); front.set(p, night);
    },
    // máy tiến v đơn vị/giây theo hướng psi
    move(dt, v, heading) { psi = heading; pos.x += -Math.sin(psi) * v * dt; pos.z += -Math.cos(psi) * v * dt; U.uBtPos.value.set(pos.x, pos.z); U.uBtRot.value.set(Math.cos(psi), Math.sin(psi)); },
    // phim: trôi theo vector (dx, dz) trong thế giới, máy nhìn theo hướng heading
    drift(dx, dz, heading) { psi = heading; pos.x += dx; pos.z += dz; U.uBtPos.value.set(pos.x, pos.z); U.uBtRot.value.set(Math.cos(psi), Math.sin(psi)); },
    // phim đè thông số cảnh: biển (dời ra khơi), hoặc đất sát hơn cho con vật bé; null = trả lại
    film(o) {
      over = o && { ...(o.sea ? OVER_SEA : null), ...(o.meadow ? { river: 0, fields: 0 } : null), ...(o.alt ? { alt: o.alt } : null) };
      U.uGrassH.value = o?.meadow ? 0.42 : 1; if (o?.sea) pos.x = -600; if (last) this.setParams(...last);
    },
    showFront(on) { front.show(on); },
    // phim vườn hoa / đêm sương: tắt hẳn mặt đất (mỗi khung, phòng khi đổi chất lượng bật lại); false = trả như cũ
    hideGround(on) {
      if (on) { for (const o of ground) { if (!kept.has(o)) kept.set(o, o.visible); o.visible = false; } return; }
      for (const [o, v] of kept) o.visible = v; kept.clear();
    },
    update(dt, t, still) { clouds.update(pos, Math.cos(psi), Math.sin(psi)); front.update(dt, t, still); },
    stargaze(k) { stars.update(k, camera); },
    degrade(d) { veg.degrade(d); clouds.degrade(d); },
    tris() {
      let n = 0;
      scene.traverse((o) => { if (!o.visible || !o.isMesh || !o.geometry.isBufferGeometry) return; const g = o.geometry, c = g.index ? g.index.count : g.attributes.position.count;
        if (o.material.isShaderMaterial) n += (c / 3) * (g.isInstancedBufferGeometry ? g.instanceCount : o.isInstancedMesh ? o.count : 1); });
      return Math.round(n);
    }
  };
}
