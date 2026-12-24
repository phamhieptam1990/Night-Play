// Môi trường 5 tầng: cổ thụ + cành + dây leo, nền lá mục, bụi cây, tán, biển tán lá và lá tiền cảnh. Bật/tắt theo băng độ cao quanh máy quay.
// createEnv({THREE, scene, camera, quality, patch}) → Promise<{ setHeight(camY), setNight, setX(tx), update(dt, still), heightAt, degrade(d), stats() }>
import { loadAssets } from './assets.js';
import { createTrees } from './trees.js';
import { createGround, groundAt } from './ground.js';
import { createPlants } from './plants.js';
import { createSea } from './sea.js';
import { createFront } from './front.js';

export async function createEnv({ THREE, scene, camera, quality, patch }) {
  const A = await loadAssets(THREE);
  const trees = createTrees(THREE, scene, A, quality), ground = createGround(THREE, scene, A, quality, trees);
  const plants = createPlants(THREE, scene, A, quality, trees), sea = createSea(THREE, scene, A, quality), front = createFront(THREE, scene, camera, A);
  scene.traverse((o) => { if (o.material) [].concat(o.material).forEach(patch); });
  let camY = 3;
  const roots = [trees.group, trees.far, ground.group, plants.group, sea.group];
  function show() {
    // biên trên/dưới khung nhìn ±14 m: ngoài đó tắt để đỡ lệnh vẽ
    const lo = camY - 13, hi = camY + 13;
    for (const m of [...trees.meshes, ...plants.meshes]) m.visible = m.userData.band[0] < hi && m.userData.band[1] > lo;
    ground.group.visible = ground.roots.visible = camY < 22;
    trees.far.visible = camY < 34;
    sea.group.visible = camY > 31;
  }
  return {
    groundAt,
    showFront(b) { front.group.visible = !!b; },
    heightAt: (x, z) => (camY < 22 ? groundAt(x, z) : null),
    setHeight(y) { camY = y; show(); },
    setNight(n) { ground.shroomMat.emissive.setHex(n ? 0x1c4a38 : 0x000000); front.material.color.setHex(n ? 0x0a141c : 0x22301a); },
    setX: (x) => trees.setX(x),
    update(dt, still) { front.update(dt, still); },
    degrade(d) {   // máy chậm: bớt lá và ngọn cây xa
      for (const m of [...plants.meshes, ...sea.meshes]) if (m.userData.full) m.count = Math.max(1, Math.round(m.userData.full * (1 - 0.18 * Math.min(d, 3))));
      ground.litter.count = d > 1 ? 180 : ground.litter.instanceMatrix.count;
    },
    // tam giác của phần đang hiện (để chia ngân sách cho con vật)
    tris() {
      let n = 0;
      const walk = (o) => { if (!o.visible) return; if (o.isMesh) n += ((o.geometry.index?.count || o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
        o.children.forEach(walk); };
      roots.forEach(walk); return Math.round(n);
    }
  };
}
