// Phần chạy TRONG trang của check-rung.js: tìm con vật, chạy đồng hồ giả, ghi vị trí/góc/đỉnh/máy quay rồi tìm chỗ nhảy.
// Ngưỡng (đơn vị ghi ở LIM): "nhảy" = sai phân bậc hai vừa vượt mức sàn vừa gấp 5 lần trung vị quanh đó, hoặc vượt hẳn mức trần.
window.__rung = (() => {
  const LIM = {
    may: { san: 2, tran: 12 },          // px/khung²: máy quay so với chủ thể
    than: { san: 0.004, tran: 0.03 },   // phần cỡ thân/khung²: vị trí thân
    goc: { san: 0.004, tran: 0.02 },    // rad/khung²: góc thân
    xuong: { san: 0.012, tran: 0.08 }   // phần cỡ thân/khung²: đỉnh qua xương trong hệ toạ độ thân
  };
  const LAC = 0.012;   // mô hình không có clip mà đỉnh trong hệ thân vẫn trôi quá 1,2% cỡ thân = lắc cứng
  // x: mảng khung, mỗi khung là mảng số nhóm theo `dim`; cut[f] = true ở khung đổi cú máy
  function jumps(x, dim, lim, scale, cut) {
    const s = [];
    for (let f = 1; f < x.length - 1; f++) {
      let m = 0;
      if (!(cut && (cut[f - 1] || cut[f] || cut[f + 1]))) for (let c = 0; c < x[f].length; c += dim) {
        let q = 0;
        for (let k = 0; k < dim; k++) q += (x[f + 1][c + k] - 2 * x[f][c + k] + x[f - 1][c + k]) ** 2;
        m = Math.max(m, Math.sqrt(q) / scale);
      }
      s.push(m);
    }
    let n = 0, max = 0; const o = [];
    for (let f = 0; f < s.length; f++) {
      if (s[f] <= lim.san) continue;
      const w = s.slice(Math.max(0, f - 10), f + 11).filter((_, i) => Math.abs(i - Math.min(f, 10)) > 1).sort((a, b) => a - b);
      if (s[f] > lim.tran || s[f] > 5 * w[w.length >> 1]) { n++; max = Math.max(max, s[f]); if (o.length < 6) o.push(f + 1); }
    }
    return { n, max: +max.toFixed(4), o };
  }
  // vài đỉnh (đã qua xương) của mọi lưới dưới `obj`, trong hệ toạ độ của `obj`
  function picks(obj, per = 14) {
    const out = [];
    obj.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh) return;
      const n = m.geometry.attributes.position.count, k = Math.min(per, n);
      for (let i = 0; i < k; i++) out.push([m, Math.floor((n * (i + 0.5)) / k)]);
    });
    return out.length > 120 ? out.filter((_, i) => i % Math.ceil(out.length / 120) === 0) : out;
  }
  function local(THREE_V, M4, obj, list) {
    const inv = new M4().copy(obj.matrixWorld).invert(), v = new THREE_V(), out = [];
    for (const [m, i] of list) { m.skeleton?.update(); m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv); out.push(v.x, v.y, v.z); }
    return out;
  }
  const extent = (a) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < a.length; i++) { lo[i % 3] = Math.min(lo[i % 3], a[i]); hi[i % 3] = Math.max(hi[i % 3], a[i]); }
    return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 1e-6);
  };
  const clipsOf = (obj) => { const out = []; obj.traverse((o) => { if (o.userData.kpAnim) out.push(o.userData.kpAnim); }); return out; };
  // chỗ nối vòng của clip: tư thế cuối so với tư thế đầu (theo cỡ thân), và bước thường của một khung 60 Hz
  function seam(obj, V, M4) {
    let worst = null;
    for (const a of clipsOf(obj)) {
      const list = picks(a.scene, 60), dur = a.action.getClip().duration, keep = a.action.time;
      const at = (t) => { a.action.time = t; a.mixer.update(0); a.scene.updateMatrixWorld(true); return local(V, M4, a.scene, list); };
      const first = at(0), last = at(dur - 1e-5), size = extent(first);
      const dist = (p, q) => { let m = 0; for (let i = 0; i < p.length; i += 3) m = Math.max(m, Math.hypot(p[i] - q[i], p[i + 1] - q[i + 1], p[i + 2] - q[i + 2])); return m / size; };
      const steps = [];
      for (let k = 0; k < 24; k++) { const t = ((k + 0.5) / 25) * dur; steps.push(dist(at(t), at(Math.min(dur - 1e-5, t + 1 / 60)))); }
      steps.sort((x, y) => x - y);
      const r = { lech: +dist(first, last).toFixed(4), buoc: +steps[12].toFixed(4), dai: +dur.toFixed(2), ten: a.action.getClip().name };
      r.loi = r.lech > 0.015 && r.lech > 3 * r.buoc;
      a.action.time = keep; a.mixer.update(0);
      if (!worst || r.lech > worst.lech) worst = r;
    }
    return worst;
  }

  // targets(): [{ obj (gốc con vật), body (hệ toạ độ thân) }]; extra: { cam, shot() , scene }
  async function measure(targets, N, extra) {
    window.__hold();
    for (let i = 0; i < 90; i++) window.__step();
    extra.scene.updateMatrixWorld(true);
    const list = targets();
    if (!list.length) return { loi: 'không thấy con vật' };
    const V = list[0].obj.position.constructor, M4 = list[0].obj.matrixWorld.constructor, Q = list[0].obj.quaternion.constructor;
    const tr = list.map((t) => ({ ...t, list: picks(t.body), pos: [], quat: [], vert: [], cam: [], size: 0, q: null, anim: clipsOf(t.obj).length > 0 }));
    const cut = [], p = new V(), s = new V(), q = new Q();
    let lastShot = extra.shot ? extra.shot() : 0;
    for (let f = 0; f < N; f++) {
      window.__step(); extra.scene.updateMatrixWorld(true); extra.cam.updateMatrixWorld(true);
      const shot = extra.shot ? extra.shot() : 0;
      cut.push(shot !== lastShot); lastShot = shot;
      for (const t of tr) {
        t.obj.matrixWorld.decompose(p, q, s);
        if (t.q && t.q.dot(q) < 0) { q.x *= -1; q.y *= -1; q.z *= -1; q.w *= -1; }
        t.q = q.clone();
        const vs = local(V, M4, t.body, t.list);
        if (!t.size) {
          const w = new V(), sc = new V(); t.body.matrixWorld.decompose(w, new Q(), sc); t.k = sc.x; t.size = extent(vs);
        }
        t.vert.push(vs); t.pos.push([p.x, p.y, p.z]); t.quat.push([q.x * 2, q.y * 2, q.z * 2, q.w * 2]);
        if (extra.screen) {   // ba điểm cố định trong hệ của gốc: chỉ máy quay làm chúng dời trên màn hình
          const row = [], h = (t.size * t.k) / 2 / Math.max(s.x, 1e-9);
          for (const a of [[0, 0, 0], [h, 0, 0], [-h, 0, 0]]) { s.set(...a).applyMatrix4(t.obj.matrixWorld).project(extra.cam); row.push((s.x + 1) * innerWidth / 2, (1 - s.y) * innerHeight / 2); }
          t.cam.push(row); t.obj.matrixWorld.decompose(p, q, s);
        }
      }
      if (f % 300 === 299) await 0;
    }
    const out = { may: { n: 0, max: 0 }, than: { n: 0, max: 0 }, goc: { n: 0, max: 0 }, xuong: { n: 0, max: 0 }, lac: 0, noi: null, anim: tr[0].anim };
    const worse = (k, r) => { out[k].n += r.n; out[k].max = Math.max(out[k].max, r.max); out[k].o = [...(out[k].o || []), ...r.o].slice(0, 6); };
    for (const t of tr) {
      if (t.cam.length) worse('may', jumps(t.cam, 2, LIM.may, 1, cut));
      worse('than', jumps(t.pos, 3, LIM.than, Math.max(t.size * t.k, 1e-6), cut));
      worse('goc', jumps(t.quat, 4, LIM.goc, 1, cut));
      worse('xuong', jumps(t.vert, 3, LIM.xuong, t.size, null));
      if (!t.anim) {
        let m = 0;
        for (const row of t.vert) for (let i = 0; i < row.length; i += 3) m = Math.max(m, Math.hypot(row[i] - t.vert[0][i], row[i + 1] - t.vert[0][i + 1], row[i + 2] - t.vert[0][i + 2]));
        out.lac = Math.max(out.lac, +(m / t.size).toFixed(4));
      }
    }
    out.noi = seam(list[0].obj, V, M4);
    out.hong = [out.may.n && 'máy', out.than.n && 'thân', out.goc.n && 'góc', out.xuong.n && 'xương', out.lac > LAC && 'lắc', out.noi?.loi && 'nối'].filter(Boolean);
    return out;
  }
  return { measure };
})();
