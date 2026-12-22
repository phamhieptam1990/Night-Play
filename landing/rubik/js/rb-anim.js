/* Hoạt hoạ xoay lớp. NGUỒN SỰ THẬT = RB.state (applyMove duy nhất): khối 3D chỉ là hình của state; sau mỗi nước tô lại nhãn dán theo state.
 * Mọi loại nước (U D L R F B, lát M E S, rộng r/Rw, xoay khối x y z) đều xoay đúng các lớp RB.state.DEFS rồi áp applyMove.
 * API: anim = createAnim(scene, cube, mats)
 *   move(m,{speed,dur,noHistory,source}) -> Promise (xếp hàng, tuần tự; dur = ms cố định không spring cho chế độ Tốc độ)
 *   HÀNG ĐỢI KHÔNG CHẶN: nước mới vào hàng thì nước đang chạy tự tăng tốc kết thúc (boost theo độ dài hàng) · setGuard(fn(move)->bool)
 *   chặn nước KÉO TAY bị từ chối (rb-input nối bộ lọc) · beginDrag(axisVec,coord) -> {setAngle,release(vel)}
 *   (coord = -1|0|1: lớp; 0 = lát giữa M/E/S) · moveFor(axisVec,coord,k) -> tên nước khi xoay k phần tư dương quanh trục (cho vuốt vùng)
 *   getState() / setState(s) (tức thì) / recolor() · isBusy() · pending() · on('commit'|'idle', fn)
 *   commit = { move, state, source, noHistory }. Giảm chuyển động (scene.reduce) = xoay tức thì. */
import * as THREE from 'three';

const K = 380, C = 2 * Math.sqrt(K) * 0.78, HALF = Math.PI / 2;
const S = () => window.RB.state, N = () => window.RB.notation;

export function createAnim(scene, cube, mats) {
  const layer = new THREE.Group(); cube.group.add(layer);
  const key = (p, n) => p.join(',') + '|' + n.join(',');
  const idxOf = {}; S().FACELETS.forEach((f) => { idxOf[key(f.pos, f.normal)] = f.index; });
  const stk = [];   // mỗi nhãn dán: { mesh, idx }
  cube.cubies.forEach((cb) => cb.stickers.forEach((st) => { stk.push({ mesh: st.mesh, idx: idxOf[key(cb.pos, S().NORMAL[st.face])] }); }));
  const ev = { commit: [], idle: [] }, queue = []; let guard = null;
  let state = S().SOLVED, cur = null;   // cur: lớp đang xoay { axis, cubies, x, v, target, speed, t, onDone, drag }

  const emit = (n, a) => ev[n].forEach((f) => f(a));
  function recolor() { stk.forEach((s) => { s.mesh.material = mats.stickers[state.charAt(s.idx)]; }); scene.frame(); }
  function layerCubies(axis, cs) { return cube.cubies.filter((cb) => cs.indexOf(Math.round(cb.pos[0] * axis.x + cb.pos[1] * axis.y + cb.pos[2] * axis.z)) >= 0); }
  function open(axis, cs) {
    const cubies = layerCubies(axis, cs); cubies.forEach((cb) => layer.add(cb.group));
    return { axis, cubies, x: 0, v: 0, target: 0, speed: 1, t: 0 };
  }
  function close(l) { l.cubies.forEach((cb) => cube.group.add(cb.group)); layer.quaternion.identity(); }
  const setAng = (l, a) => { layer.quaternion.setFromAxisAngle(l.axis, a); };
  function finish(l, move, meta) {
    close(l);
    if (move) { state = S().applyMove(state, move); }
    recolor();
    if (move) emit('commit', { move, state, source: meta.source || 'user', noHistory: !!meta.noHistory });
    cur = null; if (l.onDone) l.onDone(); pump();
  }
  function startMove(job) {
    const p = N().split(job.move), def = S().DEFS[p.face], n = new THREE.Vector3(...S().NORMAL[def.n]);
    const l = open(n, def.layers); l.speed = job.speed; l.dur = job.dur ? job.dur / 1000 : 0; l.target = p.turns === 1 ? -HALF : p.turns === 2 ? -Math.PI : HALF;
    l.onDone = job.resolve; l.job = job; cur = l;
    if (scene.reduce) { setAng(l, l.target); finish(l, job.move, job); }
  }
  function pump() {
    if (cur) return;
    if (!queue.length) { emit('idle'); return; }
    startMove(queue.shift());
  }
  function tick(dt) {
    const l = cur; if (!l) return false;
    if (l.drag && !l.releasing) return true;   // ngón tay đang giữ
    const boost = 1 + Math.min(5, queue.length * 1.6);   // hàng đợi dài thì nước đang chạy kết thúc nhanh hơn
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
    if (!N().isMove(m)) return Promise.reject(new Error('Nước đi sai: ' + m));
    return new Promise((resolve) => { queue.push({ move: m, speed: meta.speed || 1, dur: meta.dur, source: meta.source, noHistory: meta.noHistory, resolve }); scene.hold(500); pump(); });
  }
  function moveFor(a, cc, kk) {   // tên nước khi xoay lớp (trục có dấu a, toạ độ cc = ±1 hoặc 0 = lát giữa) kk phần tư theo chiều dương quanh a
    let letter, sg = cc;
    if (cc) { const m = a.clone().multiplyScalar(cc); letter = S().FACES.split('').find((q) => { const nv = S().NORMAL[q]; return nv[0] === m.x && nv[1] === m.y && nv[2] === m.z; }); }
    else {   // lát giữa: M theo L (-x), E theo D (-y), S theo F (+z)
      const ref = Math.abs(a.x) > 0.5 ? [-1, 0, 0] : Math.abs(a.y) > 0.5 ? [0, -1, 0] : [0, 0, 1];
      letter = ref[0] ? 'M' : ref[1] ? 'E' : 'S'; sg = Math.sign(a.x * ref[0] + a.y * ref[1] + a.z * ref[2]);
    }
    const turns = (((-kk * sg) % 4) + 4) % 4;
    return turns ? N().join(letter, turns) : null;
  }
  // kéo tay: axis = vector đơn vị có dấu (cục bộ), c = ±1 lớp (toạ độ dọc trục)
  function beginDrag(axis, c) {
    if (cur) return null;
    const l = open(axis, [c]); l.drag = true; cur = l; scene.hold(800);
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
  return {
    move: moveFn, beginDrag, moveFor, recolor,
    getState: () => state, setState(s) { state = s; recolor(); },
    setGuard(f) { guard = f; },
    isBusy: () => !!cur || queue.length > 0, pending: () => queue.length + (cur ? 1 : 0),
    clear() { queue.length = 0; },
    on(n, f) { ev[n].push(f); }
  };
}
