// Đạo diễn màn Hệ Mặt Trời: vài cú máy dài trôi chậm (tiền cảnh là một hành tinh bị cắt khung), chạm/kéo thì trả quyền ngay và về góc tổng quan dễ chọn.
import * as THREE from 'three';
import { heroPose, fitView, bandScore, sunCover } from './vt-compose.js';
import { sceneXZ } from './vt-ephem.js';

const PLANETS = ['sao-thuy', 'sao-kim', 'trai-dat', 'sao-hoa', 'sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong'];
// bố cục theo dáng màn: p = chỗ hành tinh tiền cảnh, s = chỗ Mặt Trời (NDC); sun = bán kính Mặt Trời / nửa cạnh ngắn
const LAYOUT = {
  wide: { fov: 40, p: [-0.64, -0.5], s: [0.3, 0.2], size: 1, sun: 0.2, mag: 1.35, pitch: [0.34, 0.44, 0.56] },
  square: { fov: 46, p: [-0.56, -0.5], s: [0.26, 0.26], size: 1.05, sun: 0.22, mag: 1.45, pitch: [0.45, 0.6, 0.75] },
  tall: { fov: 56, p: [-0.44, -0.46], s: [0.2, 0.36], size: 1.55, sun: 0.34, mag: 2, pitch: [0.75, 0.95, 1.15], roll: [0, 0.35, -0.35, 0.65, -0.65] },
};
// frac = bán kính thân hành tinh / nửa cạnh ngắn
const HERO = { 'trai-dat': { frac: 0.52, bonus: 0.2 }, 'sao-tho': { frac: 0.38, bonus: 0.3 }, 'sao-moc': { frac: 0.55, bonus: 0.14 },
  'sao-hai-vuong': { frac: 0.4, bonus: -0.1 }, 'sao-hoa': { frac: 0.4, bonus: -0.25 } };
const TAKE = 24, DIP = 0.9, ORBIT = 0.22; // ORBIT = tốc độ quỹ đạo ở màn đầu (vt-main orbScale)
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const near = (to, from) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
const KEYS = ['yaw', 'pitch', 'r', 'fov', 'fx', 'fy', 'roll'];

export function createDirector({ rig, sys, post, size, canvas, canTake }) {
  let mode = 'off', ring = null, ringGoal = null, plannedAt = -1e9, takes = [], idx = 0, clock = 0, disc = 1, lastUser = 0, blend = null, over = null, fade = 1;
  const tmp = new THREE.Vector3(), target = new THREE.Vector3();
  const aspect = () => size.w / Math.max(1, size.h);
  const layout = () => LAYOUT[aspect() < 0.85 ? 'tall' : aspect() < 1.5 ? 'square' : 'wide'];
  const posOf = (id) => sys.worldPos(id, new THREE.Vector3());
  // vị trí sau `sec` giây nữa (hành tinh vẫn trôi trên quỹ đạo trong lúc quay) để cả cú máy không hành tinh nào đè lên Mặt Trời
  const posAt = (id, sec) => { const b = sys.byId[id], [x, z] = sceneXZ(b.angle + sec * ORBIT * Math.PI * 2 / b.period, b.dist); return new THREE.Vector3(x, 0, z); };
  function safeRect() {
    const short = size.h < 500, top = short ? 58 : 80, bot = short ? 92 : 100, side = Math.max(18, size.w * 0.035);
    return { x0: -1 + 2 * side / size.w, x1: 1 - 2 * side / size.w, y0: -1 + 2 * bot / size.h, y1: 1 - 2 * top / size.h };
  }
  function points(mag, sec = 0) {
    const list = [{ p: new THREE.Vector3(), r: sys.sun.size }];
    PLANETS.forEach((id) => { const b = sys.byId[id]; list.push({ p: sec ? posAt(id, sec) : posOf(id), r: b.size * mag * (b.ring ? 1.9 : 1) }); });
    return list;
  }
  const viewAt = (yaw, pitch, L, pts, roll = 0) => ({ yaw, pitch, fov: L.fov, roll, ...fitView(pts, safeRect(), yaw, pitch, L.fov, aspect(), size.h, roll) });
  // góc tổng quan tốt nhất: gần (hành tinh to), ít chồng nhau, thấy dải Ngân Hà; fromYaw: ưu tiên không quay quá xa
  function bestOverview(fromYaw) {
    const L = layout(), pts = points(L.mag), list = [];
    for (let i = 0; i < 48; i++) for (const pitch of L.pitch) for (const roll of L.roll || [0]) {
      const yaw = i / 48 * Math.PI * 2, v = viewAt(yaw, pitch, L, pts, roll);
      let score = v.r * (1 + v.pen) * (1 - 0.5 * bandScore(v, aspect()));
      if (fromYaw != null) score *= 1 + 0.22 * Math.abs(near(yaw, fromYaw) - fromYaw) / Math.PI;
      list.push({ v, score });
    }
    // lấy góc đẹp nhất mà Mặt Trời thoáng suốt cú máy (mô phỏng đúng đường trôi trong takePose); không có thì lấy góc bị đè ít nhất
    const later = [0, 0.25, 0.5, 0.75, 1].map((k) => ({ k, pts: points(L.mag, k * TAKE) })); let best = null, least = 1e9;
    for (const { v } of list.sort((x, y) => x.score - y.score)) {
      let cover = 0;
      for (const s of later) { cover += sunCover(drift(v, L, s.pts, s.k), s.pts); if (cover >= least) break; }
      if (cover < least) { least = cover; best = v; }
      if (!cover) break;
    }
    return best;
  }
  // tư thế của cú toàn cảnh ở thời điểm k (0..1): trôi ngang, hạ nhẹ, tiến gần
  function drift(t, L, pts, k) {
    const v = viewAt(t.yaw + 0.16 * (k - 0.5), t.pitch - 0.05 * (k - 0.5), L, pts, t.roll);
    return { ...v, r: v.r * (1.04 - 0.05 * k) };
  }
  // Sao Thổ: nghiêng trục chéo về phía máy để vành mở ra (không bị nhìn đúng cạnh)
  function ringAngle(q, P, m) {
    const cp = Math.cos(q.pitch), cx = q.target.x + q.r * cp * Math.sin(q.yaw), cz = q.target.z + q.r * cp * Math.cos(q.yaw);
    return Math.atan2(cx - P.x, cz - P.z) + Math.PI / 2 + 0.55 * m;
  }
  function turnRing(goal, k) {
    if (goal == null) return;
    const b = sys.byId['sao-tho']; ring = ring == null || k >= 1 ? goal : ring + (near(goal, ring) - ring) * k; b.tilt.rotation.y = ring - b.angle;
  }
  function hero(id, m, k, sec = 0) {
    const L = layout(), H = HERO[id], b = sys.byId[id], a = aspect(), th = Math.tan(L.fov * Math.PI / 360), unit = th * Math.min(1, a);
    const half = Math.atan(Math.min(0.75, H.frac * L.size * unit)), d = b.size / Math.sin(half) * (1.08 - 0.16 * k);
    const p = [L.p[0] * m + m * 0.07 * (k - 0.5), L.p[1] - 0.05 * (k - 0.5)], s = [L.s[0] * m - m * 0.06 * (k - 0.5), L.s[1] + 0.03 * (k - 0.5)];
    const P = sec ? posAt(id, sec) : posOf(id), pose = heroPose(P, d, p, s, L.fov, a, -0.05 * m);
    if (b.ring) pose.ring = ringAngle(pose, P, m);
    pose.disc = Math.min(1, L.sun * unit * pose.D / sys.sun.size);
    return pose;
  }
  // cú cận cảnh: nếu trong 24 giây có hành tinh đè lên Mặt Trời thì đổi sang bố cục lật gương khi bên đó thoáng hơn
  function heroCover(t, m) {
    const L = layout(); let cover = 0;
    for (const k of [0, 0.5, 1]) cover += sunCover(hero(t.id, m, k, k * TAKE), points(1, k * TAKE));
    return cover;
  }
  function plan() {
    const found = Object.keys(HERO).map((id) => {
      let best = null;
      for (const m of [1, -1]) { const q = hero(id, m, 0.5), score = bandScore(q, aspect()) * 1.5 + HERO[id].bonus - (Math.abs(q.pitch) > 0.55 ? 0.4 : 0) + (m > 0 ? 0.03 : 0);
        if (!best || score > best.score) best = { type: 'hero', id, m, score }; }
      return best;
    }).sort((x, y) => y.score - x.score);
    takes = [found[0], { type: 'wide' }, found[1], found[2]]; plannedAt = performance.now();
  }
  function takePose(k) {
    const t = takes[idx];
    if (t.type === 'hero') return { ...hero(t.id, t.m, k), mag: 1 };
    const L = layout(), pts = points(L.mag);
    if (t.yaw == null) { const v = bestOverview(null); t.yaw = v.yaw; t.pitch = v.pitch; t.roll = v.roll; }
    const v = drift(t, L, pts, k);
    return { ...v, disc: 1, mag: L.mag, ring: ringAngle(v, posOf('sao-tho'), 1) };
  }
  function apply(q, now) {
    KEYS.forEach((key) => { rig.s[key] = q[key]; }); rig.target.copy(q.target); rig.follow = null; disc = q.disc;
    sys.sun.setDisc(disc, now); sys.setMagnify(q.mag, now); ringGoal = q.ring; turnRing(q.ring, now ? 1 : 0.06);
  }
  function setFade(v) { if (Math.abs(v - fade) < 0.001) return; fade = v; post.setFade(v); }
  function bounds() { rig.s.minR = 8; rig.s.maxR = 900; rig.pitchMin = -1.3; rig.pitchMax = 1.45; rig.drift = { yaw: 0, pitch: 0, r: 0 }; }
  function play(i, motion) {
    idx = i; clock = 0; mode = 'cine'; over = null; blend = null; prepare(takes[i]); apply(takePose(motion ? 0 : 0.5), true);
  }
  // hành tinh đã trôi từ lần trước: tính lại góc toàn cảnh, soát lại cú cận cảnh
  function prepare(t) {
    if (t.type === 'wide') { t.yaw = null; return; }
    const now = heroCover(t, t.m); if (now && heroCover(t, -t.m) < now) t.m = -t.m;
  }
  function overview(fromYaw) {
    const v = bestOverview(fromYaw), mag = layout().mag;
    mode = 'free'; blend = null; over = { yaw: v.yaw, pitch: v.pitch }; lastUser = performance.now(); disc = 1; setFade(1); sys.setMagnify(mag);
    ringGoal = ringAngle({ ...v, target: v.target }, posOf('sao-tho'), 1);
    return { ...v, disc: 1, mag, ring: ringAngle(v, posOf('sao-tho'), 1) };
  }
  // người dùng đụng vào: thôi quay phim, mượt về tổng quan; phần nào họ đang tự điều khiển thì buông
  function takeover() {
    lastUser = performance.now();
    if (mode !== 'cine' || !canTake()) return;
    const from = { ...rig.s, target: rig.target.clone() }, to = overview(rig.s.yaw);
    to.yaw = near(to.yaw, from.yaw);
    blend = { t: 0, from, to, set: {}, free: {} }; KEYS.forEach((key) => { blend.set[key] = rig.s[key]; });
  }
  // đang tự ẩn nút (phim tràn màn): một chạm chỉ để gọi nút lại thì KHÔNG dừng cú máy; kéo/chụm mới giành máy
  let tap = null;
  const nhaTap = () => { tap = null; };
  canvas.addEventListener('pointerdown', (e) => { if (document.documentElement.classList.contains('pd-an')) tap = { x: e.clientX, y: e.clientY }; else takeover(); });
  canvas.addEventListener('pointermove', (e) => { if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) { nhaTap(); takeover(); } });
  canvas.addEventListener('pointerup', nhaTap); canvas.addEventListener('pointercancel', nhaTap);
  canvas.addEventListener('wheel', takeover, { passive: true });
  addEventListener('keydown', takeover);
  canvas.addEventListener('pointermove', () => { if (rig.pointerCount() > 0) lastUser = performance.now(); });

  return {
    get mode() { return mode; }, get takes() { return takes; }, jump(i, motion = true) { play(i % takes.length, motion); }, // jump: dùng khi kiểm thử/chụp ảnh
     get disc() { return disc; }, takeover,
    plan() { bounds(); plan(); },
    start(motion) { bounds(); if (performance.now() - plannedAt > 45000) plan(); setFade(1); play(0, motion); }, // vừa lập cho mở màn thì giữ
    // khung đầu (để mở màn đáp đúng vào đó)
    firstPose() { if (!takes.length) plan(); const i = idx; idx = 0; const q = takePose(0); idx = i; turnRing(q.ring, 1); return q; },
    overview(fromYaw) { bounds(); if (!takes.length) plan(); return overview(fromYaw); },
    relayout(motion) { plan(); if (mode === 'cine') play(0, motion); else if (mode === 'free') apply(overview(rig.s.yaw), false); },
    off() { if (mode !== 'off') { mode = 'off'; blend = null; over = null; setFade(1); } sys.setMagnify(1); },
    update(dt, motion) {
      if (mode === 'cine') {
        if (!motion) return;
        clock += dt;
        if (clock >= TAKE) { idx = (idx + 1) % takes.length; clock = 0; prepare(takes[idx]); apply(takePose(0), true); }
        else apply(takePose(clock / TAKE), false);
        setFade(Math.min(1, ease(Math.min(1, clock / DIP)), ease(Math.min(1, (TAKE - clock) / DIP))) * 0.92 + 0.08);
        return;
      }
      if (mode !== 'free') return;
      turnRing(ringGoal, motion ? Math.min(1, dt * 2) : 1);
      if (blend) {
        if (!motion && rig.pointerCount()) return; // giảm chuyển động: đợi nhấc tay mới đổi khung, để chạm đúng hành tinh đang thấy
        blend.t += motion ? dt : 9; const k = ease(Math.min(1, blend.t / 1.5));
        KEYS.forEach((key) => {
          if (Math.abs(rig.s[key] - blend.set[key]) > 1e-6) blend.free[key] = 1;
          if (!blend.free[key]) rig.s[key] = blend.from[key] + (blend.to[key] - blend.from[key]) * k;
          blend.set[key] = rig.s[key];
        });
        rig.target.copy(target.lerpVectors(blend.from.target, blend.to.target, k));
        sys.sun.setDisc(1);
        if (blend.t >= 1.5) blend = null;
      } else if (motion && over && !rig.pointerCount() && performance.now() - lastUser > 40000 && canTake()) play(0, motion);
    },
  };
}
