/* Hoạt hoạ xoay lớp. NGUỒN SỰ THẬT = RB.state (applyMove duy nhất): khối 3D chỉ là hình của state; sau mỗi nước tô lại nhãn dán theo state.
 * Mọi loại nước (U D L R F B, lát M E S, rộng r/Rw, xoay khối x y z) đều xoay đúng các lớp RB.state.DEFS rồi áp applyMove.
 * API: anim = createAnim(scene, cube, mats)
 *   move(m,{speed,dur,noHistory,source}) -> Promise (xếp hàng, tuần tự; dur = ms cố định không spring cho chế độ Tốc độ)
 *   HÀNG ĐỢI KHÔNG CHẶN: nước mới vào hàng thì nước đang chạy tự tăng tốc kết thúc (boost theo độ dài hàng) · setGuard(fn(move)->bool)
 *   chặn nước KÉO TAY bị từ chối (rb-input nối bộ lọc) · beginDrag(axisVec,coord) -> {setAngle,release(vel)}
 *   (coord = -1|0|1: lớp; 0 = lát giữa M/E/S) · moveFor(axisVec,coord,k) -> tên nước khi xoay k phần tư dương quanh trục (cho vuốt vùng)
 *   getState() / setState(s, faces) (tức thì) / faces() / recolor() · isBusy() · pending() · on('commit'|'idle'|'paint'|'start', fn)
 *   commit = { move, state, source, noHistory }. Giảm chuyển động (scene.reduce) = xoay tức thì. */
import * as THREE from 'three';
import { createMerge } from './rb-merge.js';

const K = 380, C = 2 * Math.sqrt(K) * 0.78, HALF = Math.PI / 2;
const S = () => window.RB.dim.eng(), N = () => window.RB.notation;   // S() = bộ trạng thái đúng cỡ khối (3×3: RB.state; khác: RB.nxn)

export function createAnim(scene, cube, mats) {
  const layer = new THREE.Group(); cube.group.add(layer);
  let cur = null;   // lớp đang xoay { axis, cubies, x, v, target, speed, t, onDone, drag }
  const merge = createMerge(scene, cube, () => (cur ? cur.cubies : []));   // gộp mảnh đứng yên (N >= 4) để giảm draw call
  const key = (p, n) => p.join(',') + '|' + n.join(',');
  const stk = [];   // mỗi nhãn dán: { mesh, idx }
  function index() {   // gắn từng nhãn dán của khối 3D với ô trạng thái (chạy lại khi đổi cỡ khối)
    const idxOf = {}; S().FACELETS.forEach((f) => { idxOf[key(f.pos.map((v) => v + 0), f.normal)] = f.index; }); stk.length = 0;
    cube.cubies.forEach((cb) => cb.stickers.forEach((st) => { stk.push({ mesh: st.mesh, idx: idxOf[key(cb.pos, S().NORMAL[st.face])] }); }));
  }
  index();
  const ev = { commit: [], idle: [], rebuild: [], paint: [], start: [] }, queue = []; let guard = null;
  const H = window.RB.home;
  let state = H.state(S()), held = H.FACES;   // held = màu 6 mặt đang cầm (cỡ chẵn không có tâm)
  const track = (move) => { held = H.next(held, move, state); };

  const emit = (n, a) => ev[n].forEach((f) => f(a));
  function recolor() { stk.forEach((s) => { s.mesh.material = mats.stickers[state.charAt(s.idx)]; }); emit('paint'); scene.frame(); }
  function layerCubies(axis, cs) { return cube.cubies.filter((cb) => { const d = cb.pos[0] * axis.x + cb.pos[1] * axis.y + cb.pos[2] * axis.z; return cs.some((c) => Math.abs(c - d) < 1e-3); }); }
  let burstAt = -1e9, lastT = 0;   // burstAt = lúc bắt đầu nước gần nhất (gõ nhanh thì không gộp mảnh mỗi nước, chỉ gộp khi idle)
  function open(axis, cs) {
    const cubies = layerCubies(axis, cs), now = performance.now();
    if (queue.length > 0 || now - burstAt < 300) merge.reset(); else merge.sync(cubies);
    burstAt = now; lastT = now; cubies.forEach((cb) => layer.add(cb.group));
    return { axis, cubies, x: 0, v: 0, target: 0, speed: 1, t: 0 };
  }
  function close(l) { l.cubies.forEach((cb) => cube.group.add(cb.group)); layer.quaternion.identity(); }
  const setAng = (l, a) => { layer.quaternion.setFromAxisAngle(l.axis, a); };
  function finish(l, move, meta) {
    close(l);
    if (move) { state = S().applyMove(state, move); track(move); }
    recolor();
    if (move) emit('commit', { move, state, source: meta.source || 'user', noHistory: !!meta.noHistory });
    cur = null; if (l.onDone) l.onDone(); pump();
  }
  function startMove(job) {
    const p = N().split(job.move), def = S().def(p.face), n = new THREE.Vector3(...S().NORMAL[def.n]);
    const l = open(n, def.layers); l.speed = job.speed; l.dur = job.dur ? job.dur / 1000 : 0; l.target = p.turns === 1 ? -HALF : p.turns === 2 ? -Math.PI : HALF;
    l.onDone = job.resolve; l.job = job; cur = l; emit('start', job);
    if (scene.reduce) { setAng(l, l.target); finish(l, job.move, job); }
  }
  function applyNow(job) {   // áp nước ngay không hoạt cảnh (hàng đợi dài): trạng thái đúng y như khi diễn
    state = S().applyMove(state, job.move); track(job.move); emit('commit', { move: job.move, state, source: job.source || 'user', noHistory: !!job.noHistory }); job.resolve();
  }
  function pump() {
    if (cur) return;
    if (queue.length >= 3 && !scene.reduce) { while (queue.length >= 3) applyNow(queue.shift()); recolor(); }   // chỉ diễn 2 nước cuối + nước đang chạy
    if (!queue.length) { merge.settle(); emit('idle'); return; }
    startMove(queue.shift());
  }
  function tick(dt) {
    const l = cur; if (!l) return false;
    if (l.drag && !l.releasing) return true;   // ngón tay đang giữ
    const now = performance.now(), rdt = Math.min(0.25, (now - lastT) / 1000); lastT = now; dt = Math.max(dt, rdt);   // khung hình chậm vẫn chạy đúng giờ thật
    const boost = queue.length >= 2 ? 10 : queue.length === 1 ? 3.5 : 1;   // hàng đợi ≥1: nước đang chạy kết thúc nhanh hơn
    if (l.dur && !l.releasing) {
      l.t += dt * boost; const p = Math.min(1, l.t / l.dur); l.x = l.target * (1 - (1 - p) * (1 - p)); setAng(l, l.x);
      if (p >= 1) { l.x = l.target; l.done = true; }
    } else {
      const h = dt * l.speed * boost; l.t += h;
      const steps = Math.max(1, Math.ceil(h / 0.004)), s = h / steps;
      for (let i = 0; i < steps; i++) { l.v += (-K * (l.x - l.target) - C * l.v) * s; l.x += l.v * s; }
      setAng(l, l.x);
      if ((Math.abs(l.x - l.target) < 0.004 && Math.abs(l.v) < 0.12) || l.t > 2.2) { setAng(l, l.target); l.x = l.target; l.done = true; }
    }
    if (l.done) { l.releasing && l.commitFn ? l.commitFn() : finish(l, l.job && l.job.move, l.job || {}); }
    return true;
  }
  scene.addTicker(tick);

  function moveFn(m, meta = {}) {
    if (!S().valid(m)) return Promise.reject(new Error('Nước đi sai: ' + m));
    return new Promise((resolve) => { queue.push({ move: m, speed: meta.speed || 1, dur: meta.dur, source: meta.source, noHistory: meta.noHistory, resolve }); scene.hold(500); pump(); });
  }
  function moveFor(a, cc, kk) {   // tên nước khi xoay lớp (trục có dấu a, lc = cc: toạ độ lớp theo đơn vị mảnh) kk phần tư theo chiều dương quanh a
    const E = S(), k = (E.N - 1) / 2, faceOf = (v) => E.FACES.split('').find((q) => { const nv = E.NORMAL[q]; return nv[0] === v.x && nv[1] === v.y && nv[2] === v.z; });
    let letter, sg = Math.sign(cc), depth = 1;
    if (Math.abs(cc) > 1e-6) { letter = faceOf(a.clone().multiplyScalar(sg)); depth = Math.round(k - Math.abs(cc)) + 1; }
    else if (E.N === 3) {   // lát giữa: M theo L (-x), E theo D (-y), S theo F (+z)
      const ref = Math.abs(a.x) > 0.5 ? [-1, 0, 0] : Math.abs(a.y) > 0.5 ? [0, -1, 0] : [0, 0, 1];
      letter = ref[0] ? 'M' : ref[1] ? 'E' : 'S'; sg = Math.sign(a.x * ref[0] + a.y * ref[1] + a.z * ref[2]);
    } else { sg = 1; letter = faceOf(a); depth = Math.round(k) + 1; }   // khối lẻ N>=5: lớp giữa = lớp thứ (N+1)/2 tính từ mặt a
    const turns = (((-kk * sg) % 4) + 4) % 4;
    return turns ? N().join((depth > 1 ? depth : '') + letter, turns) : null;
  }
  // kéo tay: axis = vector đơn vị có dấu (cục bộ), c = ±1 lớp (toạ độ dọc trục)
  function beginDrag(axis, c) {
    if (cur) return null;
    const l = open(axis, [c]); l.drag = true; cur = l; scene.hold(800); emit('start');
    return {
      setAngle(a) { l.x = a; setAng(l, a); },
      release(vel, onDone) {
        let k = Math.max(-2, Math.min(2, Math.round((l.x + vel * 0.12) / HALF)));
        const cc = c, a = axis;   // cc = 0 nghĩa là lát giữa
        const moveOf = (kk) => moveFor(a, cc, kk);
        const want = moveOf(k); if (want && guard && !guard(want)) k = 0;   // bị bộ lọc chặn: trả lớp về chỗ cũ
        l.target = k * HALF; l.v = vel; l.speed = 1; l.t = 0; l.releasing = true; l.onDone = onDone;
        l.commitFn = () => finish(l, moveOf(k), { source: 'user' });
        if (scene.reduce) { setAng(l, l.target); l.commitFn(); }
      }
    };
  }
  function rebuild(n) {   // đổi cỡ khối: bỏ hàng đợi/lớp đang xoay, dựng lại khối 3D + trạng thái đã giải
    const q = queue.splice(0); q.forEach((j) => j.resolve()); if (cur && cur.onDone) cur.onDone(); cur = null;
    layer.clear(); layer.quaternion.identity(); merge.reset(); cube.rebuild(n); index(); state = H.state(S()); held = H.FACES; recolor(); emit('rebuild', n);
  }
  recolor(); merge.dirty();   // khối 3D dựng ra theo tên mặt (trắng trên): tô lại theo hướng chuẩn
  return {
    faces: () => H.read(held, state, S().N),
    jump(list, source) {   // xoay ngay không hoạt cảnh (đổi Cách cầm khối ở Cài đặt, khi khối đang khuất); đang diễn thì xếp hàng như thường
      if (cur || queue.length) { list.forEach((m) => moveFn(m, { source })); return; }
      list.forEach((m) => applyNow({ move: m, source, resolve() {} })); recolor(); merge.dirty();
    },
    move: moveFn, beginDrag, rebuild, moveFor, recolor, merge,
    getState: () => state,
    setState(s, faces) {   // chuỗi 54 ô (3×3) khi đang ở cỡ khác: đổi về 3×3 trước (bài học, công thức, quét...); chuỗi sai cỡ khác: bỏ
      if (s.length !== S().SOLVED.length) {
        if (s.length !== 54) return;
        window.RB.dim.set(3); dispatchEvent(new CustomEvent('rb:dim-forced'));
      }
      state = s; held = H.solvedFaces(s) || faces || H.FACES; recolor(); merge.dirty();
    },
    setGuard(f) { guard = f; },
    isBusy: () => !!cur || queue.length > 0, pending: () => queue.length + (cur ? 1 : 0),
    clear() { queue.length = 0; },
    on(n, f) { ev[n].push(f); }
  };
}
