// Dò bộ phận bị chạm: vẽ mã bộ phận (che khuất đúng như mắt thấy) rồi đọc vùng tròn quanh ngón tay.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U } from './shared.js';

const R = 24, R_NHO = 32;   // bán kính chạm (CSS px): đường kính >= 44; chuỳ, râu, mắt mảnh nên nới rộng
const NHO = [0, 1, 1, 0, 0, 0, 0, 1, 0];
// bộ phận nhỏ, mảnh được cộng ưu tiên (px)
const BONUS = [0, 11, 0, 4, 2, 6, 11, 9, 0];

export function makePicker(renderer, scene, camera) {
  const rt = new THREE.WebGLRenderTarget(4, 4);
  const buf = new Uint8Array((R_NHO * 2 + 1) * (R_NHO * 2 + 1) * 4);
  const old = new THREE.Color();
  return {
    pick(x, y, w, h) {
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      const alpha = renderer.getClearAlpha();
      renderer.getClearColor(old);
      renderer.setClearColor(0x000000, 0);
      camera.layers.set(1);
      U.uPick.value = 1;
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      U.uPick.value = 0;
      camera.layers.set(0);
      renderer.setClearColor(old, alpha);
      const x0 = Math.max(0, Math.round(x) - R_NHO), y0 = Math.max(0, Math.round(h - y) - R_NHO);
      const sw = Math.min(w - x0, R_NHO * 2 + 1), sh = Math.min(h - y0, R_NHO * 2 + 1);
      if (sw <= 0 || sh <= 0) { renderer.setRenderTarget(null); return 0; }
      renderer.readRenderTargetPixels(rt, x0, y0, sw, sh, buf);
      renderer.setRenderTarget(null);
      let best = Infinity, id = 0;
      for (let j = 0; j < sh; j++) {
        for (let i = 0; i < sw; i++) {
          const k = (j * sw + i) * 4;
          if (!buf[k + 3]) continue;
          const d = Math.hypot(x0 + i - x, y0 + j - (h - y));
          if (d > R_NHO) continue;
          const part = Math.round((buf[k] / 255) * 16), score = d - (BONUS[part] || 0);
          if (part > 0 && part < BONUS.length && (d <= R || NHO[part]) && score < best) { best = score; id = part; }
        }
      }
      return id;
    },
    dispose() { rt.dispose(); },
  };
}
