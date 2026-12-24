// Đích phản ứng cho chủ thể phim (cùng giao diện với diễn viên cảnh chung); máy quay lấy khung theo dáng đứng yên nên biên độ giảm bớt.
import { ANCHOR } from './anchors.js';

export function subjectTarget(THREE, { parts, box, len }) {
  let mats = null;
  const list = () => (mats ||= parts.flatMap((p) => {
    const out = []; p.fx.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) out.push({ m, c: m.color.clone(), fy: m.userData.ddLook?.fx.y || 0 }); }); return out;
  }));
  const add = { rgb: [1, 1, 1], mottle: 0, glow: 0 };
  function paint() {
    const lift = 1 + add.glow * 0.6;
    for (const { m, c, fy } of list()) {
      m.color.copy(c).multiplyScalar(lift); m.color.r *= add.rgb[0]; m.color.g *= add.rgb[1]; m.color.b *= add.rgb[2];
      if (m.userData.ddLook) m.userData.ddLook.fx.y = fy + add.mottle * 0.55;
    }
    for (const p of parts) p.model.setGlow(api.base + add.glow * 0.5);
  }
  const sx = box.max[0] - box.min[0], sy = box.max[1] - box.min[1];
  const api = {
    boost: 1, base: 0, gain: 0.55, turn: 0.75, fxScale: 0.5, size: len, nodes: parts.map((p) => ({ node: p.fx, len: sx })),
    swim(v) { api.boost = v; },
    tint(r, g, b, mottle = 0) { add.rgb = [r, g, b]; add.mottle = mottle; paint(); },
    glow(v) { if (v !== add.glow) { add.glow = v; paint(); } },
    anchor(name, out) {
      const at = ANCHOR[name] || ANCHOR.centre, fx = parts[0].fx;
      fx.updateWorldMatrix(true, false); return fx.localToWorld(out.set((box.max[0] + box.min[0]) / 2 + sx * at[0], (box.max[1] + box.min[1]) / 2 + sy * at[1], 0));
    }
  };
  return api;
}
