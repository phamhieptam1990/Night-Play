// Công trong PHIM: đi vài bước với đuôi khép, đúng lúc lời kể tới "xòe ra như quạt" thì dựng quạt trong 2,1 s;
// máy quay từ chếch bên (thấy đuôi dài) vòng ra TRƯỚC, khung tính cả quạt nên không bị cắt.
import { SHOTS, ease } from '../../../kham-pha/engine/cine/kp-cine-shots.js';
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { attachPeacock, foldPoint, fanOutline, smooth } from './rx-peacock.js';

const D = Math.PI / 180, OPEN_S = 2.1;
SHOTS.congmo = {
  dur: Infinity,
  at(_u, plan, clock) {
    const f = plan.fan || { open: 1, turn: 1, t: 0 }, k = ease(f.turn), o = ease(f.open), tall = innerHeight > innerWidth ? 0.91 : 1, far = 1 - ease(Math.min(1, clock / 2.5));
    // lúc dựng quạt: nhìn thẳng mặt; vài giây sau mới lượn nhẹ hai bên
    const sway = 24 * Math.sin(Math.max(0, f.t - (f.openAt ?? f.t) - 3) * 0.2);
    const side = 66 - 14 * ease(Math.min(1, clock / 7)), front = 32 * Math.max(0, 1 - o * 2.2) + 3 + sway;
    return { yaw: (side + (front - side) * k) * D, pitch: (plan.floor ? 0.2 : 0.1) * (1 - k) + 0.09 * k, part: 'all',
      fill: (1.3 + far * 0.8) * (1 - o) + (1.08 + 0.05 * Math.sin(f.t * 0.13)) * tall * o };
  }
};

// điểm khung khi quạt mở: thân đã thu đuôi + viền quạt (hệ của root)
function openPoints(THREE, subject, scene) {
  subject.root.updateMatrixWorld(true);
  const to = subject.root.matrixWorld.clone().invert().multiply(scene.matrixWorld), back = to.clone().invert(), v = new THREE.Vector3();
  const src = subject.points, edge = fanOutline(THREE), out = new Float32Array(src.length + edge.length * 3);
  for (let i = 0; i < src.length; i += 3) { v.fromArray(src, i).applyMatrix4(back); foldPoint(v); v.applyMatrix4(to).toArray(out, i); }
  edge.forEach((p, i) => p.applyMatrix4(to).toArray(out, src.length + i * 3));
  const box = new THREE.Box3().setFromArray(out);
  return { pts: out, center: box.getCenter(new THREE.Vector3()) };
}

// narr: bộ lời kể của phim; pill(): phụ đề đang hiện hay chưa (khi tắt tiếng)
export function peacockSubject(THREE, subject, sp, plan, narr, pill) {
  let scene = null; subject.root.traverse((o) => { if (o.userData.peacock) scene = o; });
  if (!scene) return subject;
  const ctl = attachPeacock(THREE, scene), wide = openPoints(THREE, subject, scene), shutPts = subject.points;
  const shut = subject.part('all'), center = new THREE.Vector3();
  const state = (plan.fan = { open: 0, turn: 0, t: 0 }), id = 'sp-' + sp.id, FAR = subject.length * 0.42;
  let opening = -1, said = 0, walked = 0, phase = 0;
  const calm = () => S.reduceMotion;
  // giây của lời kể: theo tiếng đang phát; tắt tiếng thì đếm từ lúc phụ đề hiện
  function spoken(dt) {
    if (narr.playing(id)) { const p = narr.progress(); if (p && p.t > 0) said = p.t; return said; }
    if (pill()) said += dt;
    return said;
  }
  // chữ "xòe" nằm quá nửa câu đầu
  function cue() {
    const m = narr.marks(id)?.m?.[0] || [0.1, 4];
    return m[0] + (m[1] - m[0]) * (S.lang === 'vi' ? 0.5 : 0.55);
  }
  const base = subject.update;
  function update(dt, t, motion) {
    base(dt, t, motion);
    state.t += dt;
    if (calm()) state.open = state.turn = 1;
    else {
      // máy bắt đầu vòng ra trước trước khi quạt dựng, để thấy trọn lúc mở
      const lead = opening < 0 ? spoken(dt) - (cue() - 1.8) : 0;
      state.turn = Math.max(state.turn, smooth(lead / 2), smooth(opening / OPEN_S));
      if (opening < 0 && (lead >= 1.8 || state.t > 20)) { opening = 0; state.openAt = state.t; }   // 20 s: phòng khi lời kể không chạy
      if (opening >= 0) { opening += dt; state.open = smooth(opening / OPEN_S); }
    }
    // đi vài bước từ phía sau tới chỗ đứng rồi dừng (dừng hẳn trước khi mở quạt)
    let swing = 0;
    if (!calm() && opening < 0 && state.t < 7) {
      const pace = smooth(state.t / 0.8) * (1 - smooth((state.t - 4.8) / 2)), step = pace * (FAR / 5) * dt, r = subject.root;
      walked += step; phase += step / (subject.length * 0.045);
      r.position.x += Math.cos(r.rotation.y) * step; r.position.z -= Math.sin(r.rotation.y) * step;
      swing = 0.34 * pace;
    }
    ctl.set(state.open, state.t, calm(), phase, swing);
  }
  // getter phải khai bằng defineProperty: Object.assign sẽ đọc giá trị một lần rồi đóng băng
  return Object.defineProperty(Object.assign(Object.create(subject), {
    update,
    part(name, pan) {
      if (name !== 'all' || pan) return subject.part(name, pan);
      const k = ease(state.open);
      return { pts: shut.pts, center: center.copy(shut.center).lerp(wide.center, k), mix: [[shutPts, 1 - k], [wide.pts, k]] };
    }
  }), 'points', { get: () => (state.open > 0.5 ? wide.pts : shutPts) });
}
