// Phản ứng khi bé chạm vào con vật, dùng chung cho 4 thế giới. Mô hình không cần xương: chỉ chuyển cả thân, xoay, co giãn nhẹ, màu, sáng và hạt.
// Đích (target) do từng trang cung cấp; mọi độ lệch đều CỘNG trên một nhóm riêng nằm trong thân nên con vật vẫn bơi theo quỹ đạo cũ,
// hết phản ứng thì độ lệch về đúng 0 (không giật).
//   target = { key, gain, nodes: [{ node, len, delay }], hideAt?: Vector3 (thế giới),
//              pace?(k), swim?(k), tint?(r, g, b, mottle), glow?(k), anchor?(name, out) → Vector3, size?: mét }
//     turn? (hệ số quay đầu), fxScale? (cỡ hạt), alive?() (false = con vật đã rời cảnh)
//   nodes[i].node: Group có phép biến đổi gốc bằng 0, mũi +x, lưng +y; len: chiều dài thân trong hệ của node.
import { createFx } from './kp-react-fx.js';

export const DUR = { dart: 1.8, look: 3.4, roll: 3.6, ink: 4.6, color: 4.4, glow: 3.8, scatter: 3.2, call: 3.2, hide: 4.6 };

// Điểm phát tiếng DUY NHẤT của phản ứng: nhỏ, vào dần, tự tắt dần. route(audio, g) của trang (Web Audio) trả về hàm đặt âm lượng — bộ trộn sau này
// chỉ cần nối ở đây. Phải gọi ngay trong cử chỉ chạm (iOS). Trả về hàm tắt.
export function playReactSound(url, { route, volume = 0.3, fadeIn = 0.6, dur = 3.2, fadeOut = 0.7 } = {}) {
  const a = new Audio(url);
  let set = route ? route(a, 0.0001) : null;
  set ||= (v) => { a.volume = Math.max(0, Math.min(1, v)); };
  set(0);
  let timer = 0;
  const t0 = performance.now(), stop = () => { clearInterval(timer); a.pause(); };
  timer = setInterval(() => {
    const t = (performance.now() - t0) / 1000;
    if (t >= dur) stop(); else set(volume * Math.min(1, t / fadeIn, (dur - t) / fadeOut));
  }, 60);
  a.play()?.catch(stop);
  return stop;
}
// đường cong qua các mốc [t, v]: Catmull-Rom, tiếp tuyến 0 ở hai đầu → vào và ra êm, có lấy đà
export function curve(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i], [t1, v1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h;
  const m = (k) => (k <= 0 || k >= n - 1 ? 0 : (keys[k + 1][1] - keys[k - 1][1]) / (keys[k + 1][0] - keys[k - 1][0]));
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m(i + 1);
}
const K = {
  look: [[0, 0], [0.18, -0.07], [0.95, 1], [2.3, 1], [3.4, 0]],
  dartX: [[0, 0], [0.22, -0.16], [0.6, 0.95], [1.0, 0.78], [1.8, 0]],
  dartY: [[0, 0], [0.22, -0.03], [0.65, 0.26], [1.8, 0]],
  hide: [[0, 0], [0.2, -0.08], [0.85, 1], [2.0, 1], [2.6, 0.62], [3.3, 0.66], [4.6, 0]],
  rollA: [[0, 0], [0.35, -0.07], [1.1, 0.5], [1.85, 1.02], [2.2, 1]],
  rollY: [[0, 0], [0.35, -0.05], [1.2, 0.16], [2.6, 0.06], [3.6, 0]],
  call: [[0, 0], [0.45, 0.75], [2.2, 0.75], [3.2, 0]],
  jet: [[0, 0], [0.2, -0.08], [0.75, 0.8], [1.7, 1], [2.9, 0.85], [4.6, 0]],
  squash: [[0, 0], [0.2, -0.13], [0.45, 0.16], [0.9, 0.04], [1.3, 0.09], [2.2, 0], [4.6, 0]],
  glow: [[0, 0], [0.25, 1], [0.8, 0.25], [1.3, 1], [1.9, 0.3], [2.5, 0.9], [3.8, 0]]
};
// màu đổi dần: thường → màu cát → đỏ nâu sẫm → nhạt → thường  [t, r, g, b, loang]
const COLORS = [[0, 1, 1, 1, 0], [0.55, 1.75, 1.45, 0.85, 0.35], [1.4, 1.65, 1.4, 0.9, 0.55], [2.0, 0.85, 0.3, 0.24, 0.5], [2.6, 0.8, 0.28, 0.22, 0.3],
  [3.2, 1.7, 1.7, 1.85, 0.25], [4.4, 1, 1, 1, 0]];
const env = (t, dur, a = 0.3, r = 0.8) => { const s = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); }; return s(t / a) * s((dur - t) / r); };

export function createReactor({ THREE, scene, camera, reduce = () => false, route = null, sound: soundOpts = {} }) {
  let hush = null;
  const fx = createFx(THREE, scene), live = new Map();
  const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), away = new THREE.Vector3();
  const rest = (n) => { n.position.set(0, 0, 0); n.rotation.set(0, 0, 0); n.scale.set(1, 1, 1); };
  function finish(r) {
    for (const n of r.target.nodes) rest(n.node);
    r.target.pace?.(1); r.target.swim?.(1); r.target.tint?.(1, 1, 1, 0); r.target.glow?.(0);
  }
  // góc quay ngang (rad) để mũi hướng về máy quay, chừa góc 3/4 cho dễ thấy thân
  function faceYaw(node) {
    node.parent.updateWorldMatrix(true, false); v.copy(camera.position); node.parent.worldToLocal(v);
    const d = Math.atan2(-v.z, v.x), t = d - Math.sign(d || 1) * 0.55;
    return Math.max(-2.1, Math.min(2.1, t));
  }
  function pose(r, n, t) {
    const { act, target } = r, node = n.node, L = n.len, g = target.gain ?? 1;
    node.rotation.order = 'YZX';
    if (act.kind === 'look' || act.kind === 'call') {
      const k = curve(act.kind === 'look' ? K.look : K.call, t);
      n.yaw ??= faceYaw(node);
      node.rotation.y = n.yaw * k * (target.turn ?? 1);
      const nod = act.kind === 'call' ? Math.sin(t * 11) * 0.12 * env(t - 0.3, 2, 0.3, 0.5) : Math.sin(t * 3.2) * 0.07 * env(t - 0.6, 2.2);
      node.rotation.z = nod * g;
      node.position.y = L * 0.05 * g * env(t, r.dur, 0.6, 1);
    } else if (act.kind === 'dart') {
      const x = curve(K.dartX, t), y = curve(K.dartY, t);
      node.position.set(x * L * 1.3 * g, y * L * g, 0);
      node.rotation.z = y * 0.6; node.rotation.x = Math.sin(t * 6) * 0.22 * env(t, r.dur);
    } else if (act.kind === 'hide') {
      const k = curve(K.hide, t);
      if (target.hideAt) { node.parent.updateWorldMatrix(true, false); w.copy(target.hideAt); node.parent.worldToLocal(w); w.x += n.spread || 0; }
      else w.set(-L * 0.4 * g, -L * 0.55 * g, -L * 0.4 * g);   // không có chỗ nấp (trong phim): chúi xuống một quãng ngắn, vẫn trong khung
      node.position.copy(w).multiplyScalar(k);
      const moving = curve(K.hide, t + 0.12) - k;
      node.rotation.z = Math.max(-0.55, Math.min(0.45, moving * -2.6)); node.rotation.y = Math.sin(t * 7) * 0.14 * env(t - 0.9, 2.8, 0.4, 0.6);
    } else if (act.kind === 'roll') {
      node.rotation.x = curve(K.rollA, t) * Math.PI * 2;
      const y = curve(K.rollY, t); node.position.set(y * L * 0.8 * g, y * L * g, 0); node.rotation.z = y * 0.9;
    } else if (act.kind === 'ink') {
      const k = curve(K.jet, t), s = curve(K.squash, t);
      // lùi ra xa: ngược hướng máy quay một phần và sang ngang, hơi nhấc lên
      if (!n.dir) { node.parent.updateWorldMatrix(true, false); v.copy(camera.position); node.parent.worldToLocal(v).setY(0).normalize();
        n.dir = new THREE.Vector3(-v.z * 0.8 - v.x * 0.35, 0.42, v.x * 0.8 - v.z * 0.35).normalize(); }
      node.position.copy(n.dir).multiplyScalar(k * L * 1.15 * g);
      node.scale.set(1 + s, 1 - s * 0.6, 1 - s * 0.6);
      node.rotation.z = curve(K.jet, t + 0.2) > k ? 0.22 * env(t, 2.2) : 0;
    } else if (act.kind === 'color') {
      const s = 1 + Math.sin(t * 5.2) * 0.025 * env(t, r.dur); node.scale.set(s, 2 - s, s);
    } else if (act.kind === 'glow') {
      const k = env(t, r.dur, 1, 1.2);
      node.position.x = -L * 0.14 * k * g; node.rotation.z = 0.08 * k; node.rotation.y = Math.sin(t * 1.6) * 0.1 * k;
    }
  }
  function extras(r, t) {
    const { act, target } = r, once = (key, at, fn) => { if (t >= at && !r.done.has(key)) { r.done.add(key); fn(); } };
    const at = (name) => target.anchor?.(name, new THREE.Vector3()), size = (target.size || 1) * (target.fxScale ?? 1);
    if (act.kind === 'color') {
      let i = 0; while (i < COLORS.length - 2 && t > COLORS[i + 1][0]) i++;
      const c = [1, 2, 3, 4].map((j) => curve(COLORS.map((x) => [x[0], x[j]]), t));
      const flick = 1 + Math.sin(t * 17 + Math.sin(t * 5) * 3) * 0.08 * env(t, r.dur);
      target.tint?.(c[0] * flick, c[1] * flick, c[2] * flick, c[3]);
      target.glow?.(0);
    }
    if (act.kind === 'glow') {
      const k = curve(K.glow, t); target.glow?.(k);
      once('lure', 0.05, () => fx.glow(() => at('lure'), size * 0.55, r.dur - 0.1, (u) => curve(K.glow, u)));
      once('spark', 0.3, () => fx.sparks(() => at('lure'), size * 0.35, 2.6));
    }
    if (r.still) return;
    if (act.kind === 'dart') once('bub', 0.3, () => fx.bubbles(at('tail'), size * 0.5, { count: 9, rise: 0.5, life: 1.5 }));
    if (act.kind === 'hide') once('bub', 0.5, () => fx.bubbles(at('head'), size * 0.45, { count: 7, rise: 0.6, life: 1.6 }));
    if (act.kind === 'ink') once('ink', 0.3, () => { const p = at('centre'); away.copy(p).sub(camera.position).normalize();
      fx.ink(p, size, away.multiplyScalar(-0.04)); });
    if (act.kind === 'call') for (let i = 0; i < 4; i++) once('b' + i, 0.45 + i * 0.4, () => fx.bubbles(at('blow'), size * 0.16, { count: 6, rise: 0.55, life: 1.8 }));
    if (act.kind === 'roll') once('ring', 1.75, () => { const p = at('head'), tail = at('tail'), d = p.clone().sub(tail).normalize();
      if (act.fx === 'ring') fx.ring(p.addScaledVector(d, size * 0.12), d, size * 0.27); else fx.bubbles(p, size * 0.2, { count: 12, rise: 0.5, life: 1.8 }); });
  }
  return {
    DUR,
    busy: (key) => live.has(key),
    // trả về true khi nhận; act = { kind, fx? }; sound = url tiếng thật (null = im lặng)
    play(target, act, sound = null) {
      if (!target || live.has(target.key)) return false;
      const still = !!reduce(), dur = DUR[act.kind] || 3;
      if (sound && !still) { hush?.(); hush = playReactSound(sound, { route, dur, ...soundOpts }); }
      // giảm chuyển động: không dời, không hạt — chỉ sáng lên rồi dịu (phụ đề do trang lo)
      live.set(target.key, { target, act, t: 0, dur: still ? 2.4 : dur, done: new Set(), still });
      const lead = target.lead || 0;   // con bị chạm đi trước, cả đàn theo sau từng nhịp
      target.nodes.forEach((n, i) => {
        n.yaw = n.dir = undefined; n.delay = i === lead ? 0 : 0.16 * (i < lead ? i + 1 : i);
        n.spread = i ? (i % 2 ? 1 : -1) * n.len * 0.3 * Math.ceil(i / 2) : 0;
      });
      return true;
    },
    update(dt) {
      fx.update(dt, camera);
      for (const [key, r] of live) {
        r.t += dt;
        const { target, act } = r;
        if (r.still) {
          const k = env(r.t, r.dur, 0.5, 1);
          if (act.kind === 'glow' || act.kind === 'color') extras(r, act.kind === 'glow' ? r.t : 0);
          target.glow?.(k * 0.8);
          if (r.t >= r.dur) { finish(r); live.delete(key); }
          continue;
        }
        let end = true;
        for (const n of target.nodes) { const t = Math.max(0, r.t - n.delay); if (t < r.dur) { end = false; pose(r, n, t); } else rest(n.node); }
        const calm = act.kind === 'dart' || act.kind === 'scatter' ? 0 : act.kind === 'roll' ? 0.5 : 0.82;
        target.pace?.(1 - calm * env(r.t, r.dur, 0.5, 1.1));
        target.swim?.(1 + (act.kind === 'dart' || act.kind === 'hide' || act.kind === 'ink' ? 1.8 : 0.3) * env(r.t, 1.6, 0.2, 0.9));
        extras(r, Math.min(r.t, r.dur));
        if (end) { finish(r); live.delete(key); }
      }
    },
    // đích biến mất (đổi cảnh): trả mọi thứ về gốc
    drop(key) { const r = live.get(key); if (r) { finish(r); live.delete(key); } },
    clear() { for (const r of live.values()) finish(r); live.clear(); fx.clear(); hush?.(); hush = null; },
    get count() { return live.size; }, fx
  };
}
