// Ghép một người: thân MakeHuman đã morph + quần áo khớp .mhclo + đồ dựng → danh sách "phần" {v, uv, tri, vw, slot, paint, layers}.
const fs = require('fs'), path = require('path');
const mh = require('./mh'), { shovel } = require('./shovel'), F = require('./face'), S = require('./skin'), G = require('./garments');
const { outfit } = require('./outfit'), { normals } = require('./bake');
const { headTint } = require('./variant'), { chest } = require('./chest'), { extras2, tray } = require('./extras2'), { makeHat } = require('./hats'), B2 = require('./facebits');
const texOf = (dir) => {
  const d = mh.dirOf(dir), m = fs.readdirSync(d).find((f) => f.endsWith('.mhmat'));
  const t = fs.readFileSync(path.join(d, m), 'utf8').match(/^diffuseTexture\s+(\S+)/m); return path.join(d, t[1]);
};
// bỏ các mảnh rời không dùng của áo mua sẵn (khuy nhỏ bị méo khi rút gọn, cà vạt trên áo nữ, cổ sơ mi rách mép): drop(số tam giác, hộp bao)
function dropPieces(p, drop) {
  const up = new Map(), find = (x) => { while (up.has(x)) x = up.get(x); return x; };
  for (const t of p.tri) for (const k of [1, 2]) { const a = find(p.src[t[0]]), b = find(p.src[t[k]]); if (a !== b) up.set(b, a); }
  const pieces = new Map(); for (const t of p.tri) { const r = find(p.src[t[0]]); if (!pieces.has(r)) pieces.set(r, []); pieces.get(r).push(t); }
  p.tri = [...pieces.values()].filter((tris) => {
    const vs = tris.flat().map((i) => p.v[i]), lo = [0, 1, 2].map((a) => Math.min(...vs.map((v) => v[a]))), hi = [0, 1, 2].map((a) => Math.max(...vs.map((v) => v[a])));
    return !drop(tris.length, lo, hi);
  }).flat();
}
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
  const n = normals(p);
  p.v = p.v.map((v, i) => v.map((x, j) => x + n[i][j] * k));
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
    const keep = c.cutBelow ? (f) => f.c.some(([vi]) => m.v[vi][1] > waist - (c.margin || 0.9)) : null;
    const p = part(m, keep); if (c.drop) dropPieces(p, c.drop); if (c.puff) inflate(p, c.puff);
    Object.assign(p, { slot: c.slot, paint: { file: texOf(c.asset), ...c.paint }, skirt: c.skirt }); parts.push(p);
    // tóc mua sẵn (bé gái): nhuộm theo màu tóc, gắn vào xương đầu
    if (c.hair) { p.paint = { file: texOf(c.asset), tint: spec.hairTint, grain: 0.1, contrast: 0.5, alpha: true }; p.vw = p.vw.map(() => [[bi.head, 1]]); p.wig = true; }
  });
  // thân: chỉ nhóm "body"; bỏ mặt nằm dưới quần áo; tách đầu / tay để mặt được nhiều điểm ảnh
  const skinFile = spec.skin.file ? path.join(mh.SRC, 'a', spec.skin.file) : texOf(spec.skin.dir);
  const skin = { file: skinFile, mul: spec.skin.mul };
  const body = { v: verts, vt: B.vt, faces: B.faces.filter((f) => f.g === 'body'), vw: B.vw };
  const add = (asset, slot, paint, clo) => { const p = part(mh.fit(B, verts, asset, clo)); Object.assign(p, { slot, paint }); parts.push(p); return p; };
  const eyes = add('eyes/low-poly', 'eyes', { file: path.join(mh.SRC, 'a/eyes/materials', spec.eyes + '.png'), mul: [0.84, 0.82, 0.8] });
  // mũ vải: lưới mua sẵn (CC BY); quả dưa và rộng vành tự dựng sau khi đã có đầu (hats.js)
  const cap = spec.hat?.asset ? add(spec.hat.asset, 'hat', { file: texOf(spec.hat.asset), ...spec.hat.paint }) : null;
  if (cap) {
    const { lift = 0, grow = 1 } = spec.hat, cz = cap.v.reduce((s, v) => s + v[2], 0) / cap.v.length;
    cap.v = cap.v.map(([x, y, z]) => [x * grow, y + lift, cz + (z - cz) * grow]);
    cap.vw = cap.vw.map(() => [[bi.head, 1]]);
  }
  const face = part(body, (f) => /head/.test(name(B.vw[f.c[0][0]])));
  const L = F.landmarks(face, eyes, J);
  // cổ luôn được giữ (kể cả phần áo đánh dấu che): áo đã cắt theo đường cổ gọn nằm thấp hơn
  const collarY = L.chinY + spec.neckline[0] - 0.05, neck = (vi) => verts[vi][1] > collarY && Math.hypot(verts[vi][0], verts[vi][2] - J('neck_01')[2] - 0.16) < 1;
  // bé gái váy lửng: còn thấy bắp chân (tất đen) nên chỉ bỏ phần trong váy và trong giày
  const under0 = spec.hem ? /pelvis|thigh|foot|ball/ : /pelvis|thigh|calf|foot|ball/;
  const hidden = (f) => f.c.some(([vi]) => (del.has(vi) && !neck(vi) && !(spec.hem && /calf/.test(name(B.vw[vi])))) || (spec.female && under0.test(name(B.vw[vi]))));
  const isHead = (f) => /head|neck|spine|clavicle/.test(name(B.vw[f.c[0][0]]));
  const head = part(body, (f) => !hidden(f) && isHead(f)), limbs = part(body, (f) => !hidden(f) && !isHead(f));
  Object.assign(head, { slot: 'head', paint: skin }); parts.push(head);
  if (limbs.tri.length) { Object.assign(limbs, { slot: 'hands', paint: skin }); parts.push(limbs); }
  // lớp lót ngực/cổ dưới áo: da bị áo che được giữ lại, thụt vào và sơn màu sơ mi (không còn lỗ nhìn xuyên ở cổ áo)
  const under = part(body, (f) => hidden(f) && f.c.every(([vi]) => verts[vi][1] > L.shY - 1.6 && Math.abs(verts[vi][0]) < 1.15 && verts[vi][2] > J('neck_01')[2]));
  if (under.tri.length && !spec.yoke) { inflate(under, -0.12); Object.assign(under, { slot: 'solid', color: spec.under, paint: { color: spec.under, grain: 0.1 } }); parts.push(under); }
  F.shapeHead(head, L, spec, spec.hat);
  const hat = spec.hat?.make ? makeHat(spec.hat.make, head, L) : null;
  const ctx = { spec, parts, joints, J, bi, L, head, hat };
  outfit(ctx); extras2(ctx);
  const lash = B2.eyelids(head, eyes, L);
  Object.assign(lash, { slot: 'solid', color: '#4a2f27', paint: { color: '#4a2f27' }, noOcclude: true, vw: lash.v.map(() => [[bi.head, 1]]) }); parts.push(lash);
  if (spec.moustache) {
    const m = B2.moustache(head, L);
    Object.assign(m, { slot: 'solid', color: spec.moustache, paint: { color: spec.moustache, grain: 0.35 }, noOcclude: true, keepFar: true, vw: m.v.map(() => [[bi.head, 1]]) }); parts.push(m);
  }
  let bones = B.bones;
  if (spec.extras.includes('shovel')) {
    const at = [3, J('thigh_l')[1], 2], id = bones.length; bones = [...bones, { name: 'prop', parent: 'Root' }]; joints.push(at);
    for (const { m, color } of shovel(at)) { m.vw = m.v.map(() => [[id, 1]]); Object.assign(m, { slot: 'solid', color, keepFar: true, noOcclude: true, paint: { color, grain: 0.3 } }); parts.push(m); }
  }
  if (spec.extras.includes('tray')) {
    const at = [3, J('thigh_l')[1], 2], id = bones.length; bones = [...bones, { name: 'prop', parent: 'Root' }]; joints.push(at);
    for (const { m, color } of tray(at)) { m.vw = m.v.map(() => [[id, 1]]); Object.assign(m, { slot: 'solid', color, keepFar: true, noOcclude: true, paint: { color, grain: 0.05 } }); parts.push(m); }
  }
  for (const p of parts) if (p.slot === 'main') { F.smoothShoulders(p, L); if (!spec.yoke) F.neckline(p, L, J('neck_01')[2] + 0.16, ...spec.neckline); }
  if (spec.yoke) chest({ spec, parts, bi, L, head, J, torso: part(body, (f) => isHead(f) || /upperarm/.test(name(B.vw[f.c[0][0]]))) });
  const skirtInfo = [];
  if (spec.female) for (const p of parts) if (p.skirt) {
    // hạ gấu gần chạm mu giày rồi mới gấp nếp
    const lo = Math.min(...parts.filter((q) => q.slot === 'shoes').flatMap((q) => q.v.map((v) => v[1]))), top = J('thigh_l')[1], hem = Math.min(...p.v.map((v) => v[1])),
      want = spec.hem ? lo + (top - lo) * spec.hem : lo + 0.3;
    p.v = p.v.map(([x, y, z]) => [x, y < top ? top - (top - y) * ((top - want) / (top - hem)) : y, z]);
    p.hipY = top; skirtInfo.push(F.pleats(p, L));
  }
  layers(spec, parts, L, J, skirtInfo[0]);
  if (!spec.yoke) head.layers.splice(head.layers.length - 1, 0, S.shirtBelow(L, J('neck_01')[2] + 0.16, spec.neckline, spec.under));
  // vùng đổi màu: áo gồm cả các tấm ve/thân dựng rời cùng màu áo
  head.tintW = headTint(head, L, spec);
  const Y = spec.yoke; if (Y) for (const p of parts) if (p.slot === 'solid' && [Y.coat, Y.lapelColor].includes(p.color)) p.tint = true;
  for (const p of parts) if (spec.moustache && p.color === spec.moustache) p.wig = true;
  return { parts, joints, bones, waist, L };
}
// lớp vẽ lên ảnh bề mặt cho từng phần
function layers(spec, parts, L, J, skirt) {
  const style = spec.style(L);
  for (const p of parts) {
    if (p.slot === 'head') p.layers = [S.face(L, spec), S.brows(L, spec), S.hair(L, spec), ...(spec.soot ? [S.soot(spec.soot)] : []), S.shade(0.48, 0.3)];
    else if (p.slot === 'hands') p.layers = [...(spec.soot ? [S.soot(spec.soot)] : []), ...(spec.gloves ? [S.gloves(spec.gloves)] : []),
      ...(spec.hem ? [S.gloves('#1d1a1c', L.knee + 1.2)] : []), S.shade(0.6, 0.3)];
    else if (p.slot === 'eyes') p.layers = [S.eyeShade(L)];
    else if (p.slot === 'main') p.layers = [...(style.lift ? [G.lift(...style.lift)] : []), G.folds(L, J, style.folds, style.crease), ...(style.main || []),
      ...(spec.extras.includes('stripes') ? [G.stripes(J, '#c2a052')] : []), S.shade(0.4)];
    else if (p.slot === 'skirt') p.layers = p.skirt ? [G.pleatShade(L, skirt), ...(style.skirt || []), S.shade(0.6)]
      : [G.folds(L, J, style.folds, style.crease), ...(style.pants || []), S.shade(0.75)];
    else if (p.slot === 'yoke') p.layers = [...(style.lift ? [G.lift(...style.lift)] : []), G.folds(L, J, style.folds * 0.6, false), ...(style.yoke || []), S.shade(0.4)];
    else if (p.slot === 'shoes') p.layers = [S.shade(0.65)];
    else if (p.slot === 'hat') p.layers = [S.shade(0)];   // mũ hai lớp: AO theo đỉnh ra vệt đen
    else if (p.wig) p.layers = [S.shade(0.3)];
    else if (p.slot === 'hair') p.layers = [...(p.extra ? [p.extra] : []), S.shade(0.7)];
  }
}
module.exports = { assemble, part, dom };
