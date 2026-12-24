// Môi trường giếng hang 4 tầng: vách + bậc đá (shell), nhũ đá/đá/rễ/cỏ/trời (props), hồ ngầm (water). Chỉ bật phần quanh máy quay; co bề ngang theo màn hình.
// createEnv({THREE, scene, camera, quality}) → Promise<{ assets, setHeight(camY), setX(aspect), setNest(range), update(dt, lamp, still), heightAt, degrade(d), tris() }>
import { loadAssets } from './assets.js';
import { createShell } from './shell.js';
import { createProps } from './props.js';
import { createWater } from './water.js';
import { W0, WL, ledgeNear, ledgeZ } from './shape.js';

export async function createEnv({ THREE, scene, camera, quality }) {
  const assets = await loadAssets(THREE, quality.mobile);
  const shell = createShell(THREE, scene, assets, quality), props = createProps(THREE, scene, assets, quality, shell.group);
  const water = createWater(THREE, scene, quality, [...shell.chunks, ...shell.ledges, ...props.mirrorable]);
  let camY = -0.5, sx = 1, nest = null;
  const all = [...shell.chunks, ...shell.ledges, ...props.meshes];
  function show() {
    // điện thoại: cửa sổ hẹp hơn (khung nhìn cao khoảng ±6,5) để lúc bay giữa các tầng không vượt ngân sách tam giác
    const span = quality.mobile ? 8 : 11, lo = camY - span, hi = camY + span;
    for (const m of all) {
      const [a, b] = m.userData.band;
      // trên mặt hồ: phần chìm không thấy (thay bằng bóng soi); khi xem tổ: bỏ bậc che mặt cắt
      // đang xem tổ: mặt cắt thay toàn bộ vách/bậc tầng đất (giữ lại trời)
      m.visible = a < hi && b > lo && !(camY > WL && b < WL) && !(nest && !m.userData.keep && b > nest[0] && a < nest[1]);
    }
  }
  return {
    assets,
    ledgeNear,
    ledgeZ: (x, y) => ledgeZ(x / sx, y),
    heightAt: () => ledgeNear(camY),
    setHeight(y) {
      camY = y;
      show();
    },
    setX(aspect) {
      const W = 12 * Math.tan((camera.fov * Math.PI) / 360) * aspect * 1.25;
      sx = Math.min(2.4, Math.max(0.92, W / W0));
      shell.group.scale.x = water.mirror.scale.x = sx;
    },
    setNest(range) {
      nest = range;
      show();
    },
    update(dt, lamp, still) {
      water.update(dt, camY, lamp, still);
    },
    degrade(d) {
      for (const m of props.meshes) if (m.isInstancedMesh) m.count = Math.max(1, Math.round(m.userData.full * (1 - 0.2 * Math.min(d, 3))));
    },
    tris() {
      let n = 0;
      scene.traverseVisible((o) => {
        if (o.isMesh) n += ((o.geometry.index?.count || o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      return Math.round(n);
    }
  };
}
