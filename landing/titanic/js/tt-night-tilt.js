// Đêm định mệnh (W6): phòng nghiêng theo góc chúi mũi khi đi bộ ở các khu CHÍNH (cầu thang, phòng ăn, phòng hút thuốc...) — đồ đạc và đám người trong khu nghiêng theo.
// Khu thấp có nước (data/flood.json) do tt-night-flood.js lo cả nghiêng lẫn nước nên ở đây bỏ qua. Nghiêng quanh chân người chơi; giới hạn ~11° (Chế độ nhẹ nhàng ~6°) để còn đi được.
import { S } from './tt-state.js';

export function createTilt(nav, sink, F) {
  let grp = null, base = null, zid = null;
  const clear = () => { if (grp && base) { grp.position.copy(base.p); grp.rotation.copy(base.r); } grp = base = null; zid = null; };
  return {
    update(T) {
      const id = nav.walk.on() ? nav.host.active() : null;
      if (id !== zid) { clear(); if (id && !F.zones.some((z) => z.id === id)) { const r = nav.host.res(); if (r?.group) { grp = r.group; base = { p: grp.position.clone(),
        r: grp.rotation.clone() }; zid = id; } } }
      if (!grp) return;
      const cap = S.gentle ? 0.105 : 0.2, f = Math.max(-cap, Math.min(cap, -sink.pose(T).th * 0.9)), P = nav.walk.pos(), c = Math.cos(f), s = Math.sin(f), dx = P.x - base.p.x, dy = P.y - base.p.y;
      grp.rotation.z = base.r.z + f; grp.position.set(P.x - (dx * c - dy * s), P.y - (dx * s + dy * c), base.p.z);
    },
    clear, active: () => zid
  };
}
