// Đọc dữ liệu MakeHuman (CC0): base.obj, .target, .obj quần áo, .mhclo; trọng số xương. Chỉ đọc dữ liệu, không chạy mã đi kèm.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const SRC = process.env.TT_PEOPLE_SRC || '/Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/src';
const lines = (f) => fs.readFileSync(f, 'utf8').split('\n');
function readObj(file) {
  const v = [], vt = [], faces = []; let g = '';
  for (const l of lines(file)) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'v') v.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === 'vt') vt.push([+p[1], +p[2]]);
    else if (p[0] === 'g') g = p[1];
    else if (p[0] === 'f') faces.push({ g, c: p.slice(1).map((s) => { const a = s.split('/'); return [a[0] - 1, a[1] ? a[1] - 1 : 0]; }) });
  }
  return { v, vt, faces };
}
function base() {
  const o = readObj(path.join(SRC, 'base/base.obj'));
  const rig = JSON.parse(fs.readFileSync(path.join(SRC, 'base/rig.game_engine.json'))), W = JSON.parse(fs.readFileSync(path.join(SRC, 'base/weights.game_engine.json'))).weights;
  const bones = [], done = new Set(), all = rig.bones || rig;
  const add = (n) => { if (done.has(n)) return; const b = all[n]; if (b.parent) add(b.parent); done.add(n); bones.push({ name: n, parent: b.parent || null, def: b }); };
  Object.keys(all).forEach(add);
  const vw = o.v.map(() => []);
  bones.forEach((b, i) => (W[b.name] || []).forEach(([vi, w]) => vw[vi].push([i, w])));
  const groups = {};
  for (const f of o.faces) { const s = (groups[f.g] ||= new Set()); f.c.forEach((c) => s.add(c[0])); }
  return { ...o, bones, vw, groups };
}
// morph: [[tên target, hệ số]]
function morph(B, targets) {
  const v = B.v.map((p) => p.slice());
  for (const [name, k] of targets) {
    const f = path.join(SRC, 'base/targets', name + '.target.gz');
    for (const l of zlib.gunzipSync(fs.readFileSync(f)).toString().split('\n')) {
      if (!l || l[0] === '#') continue; const p = l.trim().split(/\s+/); if (p.length < 4) continue;
      const t = v[+p[0]]; if (t) { t[0] += k * p[1]; t[1] += k * p[2]; t[2] += k * p[3]; }
    }
  }
  return v;
}
const dirOf = (name) => path.join(SRC, 'a', name);
// Khớp .mhclo lên cơ thể đã morph: mỗi đỉnh = tổ hợp 3 đỉnh thân + độ lệch co theo tỉ lệ
function fit(B, verts, dir, clo) {
  const file = path.join(dirOf(dir), clo || fs.readdirSync(dirOf(dir)).find((f) => f.endsWith('.mhclo')));
  const L = lines(file), sc = [1, 1, 1], map = [], del = new Set(); let mode = '', objFile = '';
  for (const raw of L) {
    const p = raw.trim().split(/\s+/); if (!p[0] || p[0][0] === '#') continue;
    const s = { x_scale: 0, y_scale: 1, z_scale: 2 }[p[0]];
    if (s !== undefined) { sc[s] = Math.abs(verts[+p[1]][s] - verts[+p[2]][s]) / +p[3]; continue; }
    if (/shear_[xyz]$/.test(p[0])) { const a = 'xyz'.indexOf(p[0].slice(-1)), d = +p[3] - +p[4]; if (d) sc[a] = Math.abs((verts[+p[1]][a] - verts[+p[2]][a]) / d); continue; }
    if (p[0] === 'obj_file') { objFile = p[1]; continue; }
    if (p[0] === 'verts') { mode = 'v'; continue; }
    if (p[0] === 'delete_verts') { mode = 'd'; continue; }
    if (mode === 'v' && /^\d+$/.test(p[0])) {
      const full = p.length >= 6, i = full ? [+p[0], +p[1], +p[2]] : [+p[0], +p[0], +p[0]], w = full ? [+p[3], +p[4], +p[5]] : [1, 0, 0];
      map.push({ i, w, d: p.length >= 9 ? [+p[6], +p[7], +p[8]] : [0, 0, 0] });
    }
    else if (mode === 'd') {
      for (let j = 0; j < p.length; j++) {
        if (p[j + 1] === '-') { for (let k = +p[j]; k <= +p[j + 2]; k++) del.add(k); j += 2; } else if (/^\d+$/.test(p[j])) del.add(+p[j]);
      }
    }
  }
  const o = readObj(path.join(dirOf(dir), objFile));
  const pos = map.map((m) => [0, 1, 2].map((a) => m.w[0] * verts[m.i[0]][a] + m.w[1] * verts[m.i[1]][a] + m.w[2] * verts[m.i[2]][a] + m.d[a] * sc[a]));
  const vw = map.map((m) => {
    const acc = new Map();
    m.i.forEach((vi, k) => B.vw[vi].forEach(([b, w]) => acc.set(b, (acc.get(b) || 0) + Math.max(0, m.w[k]) * w)));
    return [...acc];
  });
  return { v: pos, vt: o.vt, faces: o.faces, vw, del };
}
module.exports = { SRC, base, morph, fit, readObj, dirOf };
