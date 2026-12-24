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
  const terrain = createTerrain(THREE, scene, U, quality), veg = createVeg(THREE, scene, U, quality), sea = createSea(THREE, scene, U, quality);
  const clouds = createClouds(THREE, scene, U, quality), front = createFront(THREE, scene, camera, U, quality, veg.houses);
  const stars = createStargaze(THREE, scene, quality), pos = { x: 0, z: 0 };
  let psi = 0;
  return {
    pos, U,
    setParams(p, night) {
      for (const k of KEYS) U[up(k)].value = p[k];
      U.uBend.value = p.bend; U.uArcB.value = p.arc * 8;
      sea.set(p); veg.set(p); clouds.set(p); front.set(p, night);
    },
    // máy tiến v đơn vị/giây theo hướng psi
    move(dt, v, heading) { psi = heading; pos.x += -Math.sin(psi) * v * dt; pos.z += -Math.cos(psi) * v * dt; U.uBtPos.value.set(pos.x, pos.z); U.uBtRot.value.set(Math.cos(psi), Math.sin(psi)); },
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
