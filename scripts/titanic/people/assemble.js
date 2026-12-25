// Ghép một người: thân MakeHuman đã morph + quần áo khớp .mhclo + đồ dựng → danh sách "phần" {v, uv, tri, vw, slot, paint}.
const fs = require('fs'), path = require('path');
const mh = require('./mh'), P = require('./props'), { shovel } = require('./shovel'), { tidyHair, moustache } = require('./face');
const texOf = (dir) => { const d = mh.dirOf(dir), m = fs.readdirSync(d).find((f) => f.endsWith('.mhmat')); const t = fs.readFileSync(path.join(d, m), 'utf8').match(/^diffuseTexture\s+(\S+)/m); return path.join(d, t[1]); };
// lưới obj → phần: tách đỉnh theo cặp (v, vt), tứ giác → tam giác
function part(src, keep) {
  const out = { v: [], uv: [], tri: [], vw: [], src: [] }, map = new Map();
  for (const f of src.faces) {
    if (keep && !keep(f)) continue;
    const ids = f.c.map(([vi, ti]) => {
      const k = vi + '/' + ti; if (!map.has(k)) { map.set(k, out.v.length); out.v.push(src.v[vi].slice()); out.uv.push(src.vt[ti] || [0, 0]); out.vw.push(src.vw[vi]); out.src.push(vi); }
      return map.get(k);
    });
    for (let i = 2; i < ids.length; i++) out.tri.push([ids[0], ids[i - 1], ids[i]]);
  }
  return out;
}
function inflate(p, k) {
  const n = new Map(), key = (i) => p.src[i];
  for (const t of p.tri) { const [a, b, c] = t.map((i) => p.v[i]), u = [0, 1, 2].map((j) => b[j] - a[j]), w = [0, 1, 2].map((j) => c[j] - a[j]); const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of t) n.set(key(i), (n.get(key(i)) || [0, 0, 0]).map((x, j) => x + f[j])); }
  p.v = p.v.map((v, i) => { const f = n.get(key(i)); if (!f) return v; const L = Math.hypot(...f) || 1; return v.map((x, j) => x + (f[j] / L) * k); });
}
const dom = (vw) => (vw.length ? vw.reduce((a, b) => (b[1] > a[1] ? b : a))[0] : 0);
function assemble(B, spec) {
  const verts = mh.morph(B, spec.targets), bi = Object.fromEntries(B.bones.map((b, i) => [b.name, i])), name = (vw) => B.bones[dom(vw)].name;
  const joint = (b) => { const ids = [...B.groups[b.def.head.cube_name]]; return [0, 1, 2].map((a) => ids.reduce((s, i) => s + verts[i][a], 0) / ids.length); };
  const joints = B.bones.map(joint), J = (n) => joints[bi[n]];
  const waist = J('spine_01')[1] + 0.35, parts = [], del = new Set();
  const clothes = spec.clothes.map((c) => ({ c, m: mh.fit(B, verts, c.asset) }));
  clothes.forEach(({ m }) => m.del.forEach((i) => del.add(i)));
  clothes.forEach(({ c, m }) => {
    const keep = c.cutBelow ? (f) => f.c.some(([vi]) => m.v[vi][1] > waist - 0.9) : null;
    const p = part(m, keep); if (c.puff) inflate(p, c.puff); Object.assign(p, { slot: c.slot, paint: { file: texOf(c.asset), ...c.paint }, skirt: c.skirt }); parts.push(p);
  });
  // thân: chỉ nhóm "body"; bỏ mặt nằm dưới quần áo; tách đầu / tay để mặt được nhiều điểm ảnh
  const skinFile = spec.skin.file ? path.join(mh.SRC, 'a', spec.skin.file) : texOf(spec.skin.dir);
  const skin = { file: skinFile, soot: spec.skin.soot, mul: spec.skin.mul };
  const body = { v: verts, vt: B.vt, faces: B.faces.filter((f) => f.g === 'body'), vw: B.vw };
  const hidden = (f) => f.c.some(([vi]) => del.has(vi) || (spec.female && /pelvis|thigh|calf|foot|ball/.test(name(B.vw[vi]))));
  const isHead = (f) => /head|neck|spine|clavicle/.test(name(B.vw[f.c[0][0]]));
  const head = part(body, (f) => !hidden(f) && isHead(f)), limbs = part(body, (f) => !hidden(f) && !isHead(f));
  Object.assign(head, { slot: 'head', paint: skin }); parts.push(head);
  if (limbs.tri.length) { Object.assign(limbs, { slot: 'hands', paint: skin }); parts.push(limbs); }
  const add = (asset, slot, paint, clo, keep) => { const m = mh.fit(B, verts, asset, clo); const p = part(m, keep); Object.assign(p, { slot, paint }); parts.push(p); return p; };
  add('eyes/low-poly', 'eyes', { file: path.join(mh.SRC, 'a/eyes/materials', spec.eyes + '.png'), mul: [0.9, 0.88, 0.86] });
  add(spec.brow, 'brow', { file: texOf(spec.brow), alpha: true, tint: spec.browTint, fade: spec.browFade });
  if (spec.lash) add('eyelashes01', 'lash', { file: texOf('eyelashes01'), alpha: true });
  const hair = spec.hair && add(spec.hair.asset, 'hair', { file: texOf(spec.hair.asset), alpha: true, tint: spec.hair.tint, contrast: 0.7 });
  const hair2 = spec.hair2 && add(spec.hair2.asset, 'hair2', { file: texOf(spec.hair2.asset), alpha: true, tint: spec.hair2.tint, contrast: 0.7 });
  let hat = null;
  if (spec.hat) hat = add(spec.hat.asset, 'hat', { file: texOf(spec.hat.asset), ...spec.hat.paint });
  if (hat) hat.vw = hat.vw.map(() => [[bi.head, 1]]);
  if (hair) tidyHair(hair, head, spec, hat);
  if (hair2 && hat) { const lim = Math.min(...hat.v.map((v) => v[1])) + 0.2, chin = Math.max(...head.v.map((v) => v[1])) - 2.3; hair2.tri = hair2.tri.filter((t) => t.every((i) => hair2.v[i][1] > chin)); hair2.v.forEach((v) => { if (v[1] > lim) v[1] = lim + (v[1] - lim) * 0.25; }); }
  if (spec.moustache) { const m = moustache(head, spec.moustache); m.vw = m.v.map(() => [[bi.head, 1]]); parts.push(m); }
  extras({ B, verts, spec, parts, joints, J, bi, waist, head, hat });
  let bones = B.bones;
  if (spec.extras.includes('shovel')) {
    const at = [3, J('thigh_l')[1], 2], id = bones.length; bones = [...bones, { name: 'prop', parent: 'Root' }]; joints.push(at);
    for (const { m, color } of shovel(at)) { m.vw = m.v.map(() => [[id, 1]]); Object.assign(m, { slot: 'solid', color, keepFar: true, paint: { color, grain: 0.3 } }); parts.push(m); }
  }
  return { parts, joints, bones, waist };
}
function extras({ spec, parts, J, bi, waist, head, hat }) {
  const cloth = parts.filter((p) => ['main', 'skirt'].includes(p.slot));
  const nearest = (p) => { let best = null, bd = 1e9; for (const s of cloth) for (let i = 0; i < s.v.length; i++) { const d = (s.v[i][0] - p[0]) ** 2 + (s.v[i][1] - p[1]) ** 2 + (s.v[i][2] - p[2]) ** 2; if (d < bd) { bd = d; best = s.vw[i]; } } return best; };
  const push = (m, color, bone, extra = {}) => { m.vw = m.v.map((v) => (bone ? [[bi[bone], 1]] : nearest(v))); Object.assign(m, { slot: 'solid', color, paint: { color, grain: 0.12, ...extra } }); parts.push(m); };
  const sh = J('upperarm_l')[1], hipY = J('thigh_l')[1], chest = J('spine_03')[1];
  const radiusAt = (y, list) => { let rx = 0, z0 = 1e9, z1 = -1e9; for (const s of list) for (const v of s.v) if (Math.abs(v[1] - y) < 0.25 && Math.abs(v[0]) < 2.2) { rx = Math.max(rx, Math.abs(v[0])); z0 = Math.min(z0, v[2]); z1 = Math.max(z1, v[2]); } return { rx, rz: (z1 - z0) / 2, cz: (z0 + z1) / 2 }; };
  // đơn vị MakeHuman: dm
  if (spec.extras.includes('chain')) push(P.strap(cloth, [[-0.55, waist + 0.45], [-0.25, waist + 0.2], [0.05, waist + 0.5]], 0.05, 1, 0.04), '#b9924a', null, { grain: 0.5 });
  if (spec.extras.includes('brooch')) push(P.ball([0, sh - 0.12, (P.surf(cloth, 0, sh - 0.12, 1) ?? 1) + 0.05], 0.13, 1, 1.25, 0.5), '#d8c9a8');
  if (spec.extras.includes('sash')) { const r = radiusAt(waist, parts.filter((p) => p.slot === 'main' || p.slot === 'skirt')); push(P.lathe([[1.02, -0.22], [1.05, 0], [1.02, 0.22]], [0, waist, r.cz], 28, Math.min(r.rx, 1.55), r.rz + 0.04), '#1d1420'); }
  if (spec.extras.includes('neckcloth')) { const n = J('neck_01'), y = n[1] + 0.3, ring = head.v.filter((v) => Math.abs(v[1] - y) < 0.15 && Math.abs(v[0]) < 0.9), rx = Math.max(...ring.map((v) => Math.abs(v[0]))), z0 = Math.min(...ring.map((v) => v[2])), z1 = Math.max(...ring.map((v) => v[2])); const nc = P.lathe([[1.04, -0.09], [1.1, 0], [1.02, 0.09]], [0, y - 0.08, (z0 + z1) / 2], 20, rx, (z1 - z0) / 2); P.ball([0, y - 0.14, z1 + 0.06], 0.13, 1.2, 0.9, 0.8, nc, 6); for (const s of [-1, 1]) P.tube([s * 0.05, y - 0.18, z1 + 0.08], [s * 0.3, y - 0.75, z1 + 0.16], 0.08, 0.05, 5, nc); push(nc, '#6e2f28', 'neck_01'); }
  if (spec.extras.includes('braces')) for (const s of [-1, 1]) for (const dir of [1, -1]) push(P.strap(cloth, [[s * 0.85, waist - 0.05], [s * 0.82, chest], [s * (dir > 0 ? 0.85 : 0.25), sh + (dir > 0 ? 0.12 : -0.9)]], 0.2, dir, 0.06), '#2a1c14');
  if (spec.extras.includes('buttons')) {
    const gold = P.mesh(); for (const x of [-0.48, 0.48]) for (let k = 0; k < 4; k++) { const y = waist + 0.35 + k * 0.62, z = P.surf(cloth, x, y, 1); if (z !== null) P.ball([x, y, z + 0.035], 0.095, 1, 1, 0.55, gold, 6); }
    push(gold, '#d2a84a', null, { grain: 0 });
  }
  if (spec.extras.includes('stripes')) for (const s of ['l', 'r']) {
    const a = J('lowerarm_' + s), b = J('hand_' + s), at = (k) => a.map((x, i) => x + (b[i] - x) * k);
    const main = parts.find((p) => p.slot === 'main'); let r = 0; const c = at(0.76); for (const v of main.v) { const d = Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]); if (d < 0.6) r = Math.max(r, d); }
    r = Math.min(r || 0.42, 0.48);
    for (const k of [0.72, 0.8]) push(P.tube(at(k), at(k + 0.035), r * 0.96 + 0.015, r * 0.95 + 0.015, 14), '#c9a24b', 'lowerarm_' + s, { grain: 0 });
  }
  const top = Math.max(...head.v.map((v) => v[1]));
  if (spec.extras.includes('cap')) {
    const y0 = top - 0.62, ring = head.v.filter((v) => v[1] > y0 - 0.1), xs = ring.map((v) => Math.abs(v[0])), zs = ring.map((v) => v[2]);
    const rx = Math.max(...xs) + 0.07, z0 = Math.min(...zs), z1 = Math.max(...zs), rz = (z1 - z0) / 2 + 0.07, c = [0, y0, (z0 + z1) / 2];
    push(P.lathe([[1.0, -0.02], [1.02, 0.36]], c, 28, rx, rz, P.mesh(), 0.04), '#0c0e14', 'head');
    push(P.lathe([[1.02, 0.36], [1.17, 0.6], [1.19, 0.7], [1.0, 0.82], [0.55, 0.9], [0.001, 0.91]], c, 28, rx, rz, P.mesh(), 0.04), '#141a2b', 'head');
    const visor = P.mesh(); for (let i = 0; i <= 14; i++) { const a = -1.15 + (i / 14) * 2.3; for (const k of [0, 1]) { const m = 1 + k * 0.36 * Math.cos(a * 1.2); visor.v.push([Math.sin(a) * rx * m, y0 + 0.02 - k * 0.2 - Math.cos(a) * rz * 0.04, c[2] + Math.cos(a) * rz * m]); visor.uv.push([i / 14, k]); } if (i) { const b = (i - 1) * 2; visor.tri.push([b, b + 1, b + 3], [b, b + 3, b + 2]); } }
    push(visor, '#07070a', 'head', { grain: 0 });
    push(P.ball([0, y0 + 0.36, c[2] + rz * 1.06], 0.16, 1, 1.15, 0.35), '#caa449', 'head', { grain: 0 });
  }
  if (spec.extras.includes('flowers') && hat) {
    const hy = Math.max(...hat.v.map((v) => v[1])), hz = hat.v.reduce((s, v) => s + v[2], 0) / hat.v.length;
    for (const [col, list] of [['#b88a93', [[-0.75, -0.55, 0.45, 0.17], [-0.95, -0.6, -0.05, 0.14], [-0.85, -0.6, 0.22, 0.13]]], ['#e2d6bd', [[-0.45, -0.5, 0.75, 0.13], [-1.0, -0.58, 0.4, 0.11], [-0.62, -0.5, 0.62, 0.1]]], ['#4f5a3c', [[-0.62, -0.68, 0.72, 0.2], [-1.05, -0.7, 0.12, 0.2]]]]) {
      const m = P.mesh(); for (const [x, y, z, r] of list) P.ball([x, hy + y, hz + z], r, 1, 0.7, 1, m, 7); push(m, col, 'head', { grain: 0.5 });
    }
  }
}
module.exports = { assemble, part, dom };
