// Vôi cục, bao vôi và vài viên đá lạnh cho trang tính.
import { iceCubes, limeChunks, limeSack } from './solids.js';

function shoot(K, objs, view, opt) {
  const W = 1800, H = 1800, { scene, fill } = K.stage(W, H);
  fill.intensity = 1.1; fill.color.setHex(0xf0ead0);
  scene.add(...objs); scene.updateMatrixWorld(true);
  const cam = K.camera(W, H, view);
  return K.finish(K.grab(scene, cam), { cam, out: 900, small: 420, kb: 110, kbS: 40, ...opt });
}

export const items = {
  voi: async (K) => ({
    'voi-cuc': shoot(K, [limeChunks([[-0.42, 0.3, 0, 0.4], [0.34, 0.27, 0.05, 0.36], [0, 0.66, -0.08, 0.33], [0.02, 0.17, 0.46, 0.22], [0.72, 0.13, 0.36, 0.17], [-0.74, 0.11, 0.4, 0.14], [0.42,
      0.07, 0.66, 0.09]])],
      { target: [0, 0.4, 0], hw: 1.4, hh: 1.4, pitch: 0.34 }, { moTa: 'Đống vôi cục' }),
    'voi-bao': (() => {
      const sack = limeSack(); sack.position.set(0, 0.875, 0); sack.rotation.y = -0.38;
      return shoot(K, [sack, limeChunks([[0.74, 0.1, 0.46, 0.15], [0.98, 0.07, 0.3, 0.1], [0.56, 0.06, 0.68, 0.08]])], { target: [0.1, 0.86, 0], hw: 1.45, hh: 1.45, pitch: 0.15 },
        { moTa: 'Bao vôi (hình minh hoạ, không nhãn hiệu)' });
    })(),
  }),
  'da-lanh': async (K) => ({
    'da-lanh': shoot(K, [iceCubes([[-0.36, 0.2, 0, 0.42], [0.18, 0.21, -0.14, 0.45], [-0.08, 0.57, -0.06, 0.36], [0.46, 0.15, 0.28, 0.32], [-0.02, 0.12, 0.42, 0.26]])],
      { target: [0, 0.34, 0], hw: 0.95, hh: 0.95, pitch: 0.32 }, { moTa: 'Vài viên đá lạnh' }),
  }),
};
