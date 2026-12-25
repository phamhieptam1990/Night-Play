// node scripts/titanic/people/build.js [id...] → landing/titanic/models/people/<id>.glb (lưới gần + xa, atlas WebP, xương; nén meshopt)
const path = require('path');
const T = (process.env.TT_TOOLS || '/Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/tools') + '/node_modules/';
const { Document, NodeIO } = require(T + '@gltf-transform/core'), { EXTMeshoptCompression, EXTTextureWebP } = require(T + '@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptSimplifier } = require(T + 'meshoptimizer');
const mh = require('./mh'), { assemble } = require('./assemble'), { atlas } = require('./paint'), SPEC = require('./spec');
const SIZE = 2048;
const CELL = { head: [0, 0, 1024, 1024], main: [1024, 0, 1024, 1024], skirt: [0, 1024, 1024, 1024], hands: [1024, 1024, 512, 512], shoes: [1536, 1024, 512, 256], hair: [1024, 1536, 512, 512], hair2: [1792, 1280, 256, 256], hat: [1536, 1536, 256, 256], eyes: [1792, 1536, 256, 256], brow: [1536, 1792, 256, 256], lash: [1792, 1792, 128, 128] };
const BUDGET = { head: [4200, 700], main: [3600, 900], skirt: [1800, 420], hands: [2200, 260], shoes: [700, 160], hair: [1800, 420], hair2: [1400, 300], hat: [1600, 260], eyes: [160, 48], brow: [60, 0], lash: [80, 0] };
function layout(parts) {
  const cells = []; let solid = 0;
  for (const p of parts) {
    if (p.slot === 'solid') {
      const x = 1920 + (solid % 4) * 32, y = 1792 + Math.floor(solid / 4) * 32; solid++;
      cells.push({ x, y, w: 32, h: 32, spec: p.paint, rect: [0, 0, 1, 1] });
      p.uv = p.uv.map(() => [(x + 16) / SIZE, (y + 16) / SIZE]); continue;
    }
    const [x, y, w, h] = CELL[p.slot];
    let u0 = 1, v0 = 1, u1 = 0, v1 = 0; for (const [u, v] of p.uv) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    u0 = Math.max(0, u0 - 0.004); v0 = Math.max(0, v0 - 0.004); u1 = Math.min(1, u1 + 0.004); v1 = Math.min(1, v1 + 0.004);
    cells.push({ x, y, w, h, spec: p.paint, rect: [u0, v0, u1, v1] });
    p.uv = p.uv.map(([u, v]) => [(x + Math.min(1, Math.max(0, (u - u0) / (u1 - u0))) * w) / SIZE, (y + Math.min(1, Math.max(0, (v1 - v) / (v1 - v0))) * h) / SIZE]);
  }
  return cells;
}
// rút gọn từng phần tới ngân sách tam giác (giữ viền UV)
function simplify(p, target) {
  if (p.slot === 'solid') return target.lod && !p.keepFar && p.tri.length > 120 ? [] : p.tri;
  const want = BUDGET[p.slot][target.lod]; if (!want) return [];
  if (p.tri.length <= want) return p.tri;
  const idx = new Uint32Array(p.tri.flat()), pos = new Float32Array(p.v.flat()), uv = new Float32Array(p.uv.flat());
  let [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, uv, 2, [0.6, 0.6], null, want * 3, target.lod ? 0.08 : p.slot === 'shoes' ? 0.06 : 0.02, []);
  if (out.length > want * (target.lod ? 4.5 : 9)) [out] = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, want * 3, 0.03);
  const t = []; for (let i = 0; i < out.length; i += 3) t.push([out[i], out[i + 1], out[i + 2]]); return t;
}
// gộp các phần thành một lưới, pháp tuyến mịn theo vị trí
function merge(parts, lod, scale, floor) {
  const V = [], N = [], UV = [], J = [], W = [], I = [];
  for (const p of parts) {
    const tri = simplify(p, { lod }), nrm = new Map(), key = (i) => (p.src ? p.src[i] : p.v[i].map((x) => Math.round(x * 2000)).join());   // theo đỉnh gốc: vành mũ hai mặt không triệt pháp tuyến nhau
    for (const t of tri) {
      const [a, b, c] = t.map((i) => p.v[i]), u = [0, 1, 2].map((k) => b[k] - a[k]), w = [0, 1, 2].map((k) => c[k] - a[k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (const i of t) { const k = key(i), s = nrm.get(k) || [0, 0, 0]; nrm.set(k, s.map((x, j) => x + n[j])); }
    }
    const map = new Map();
    for (const t of tri) for (const i of t) {
      if (!map.has(i)) {
        map.set(i, V.length / 3); const v = p.v[i]; V.push(v[0] * scale, (v[1] - floor) * scale, v[2] * scale);
        const n = nrm.get(key(i)), L = Math.hypot(...n) || 1; N.push(n[0] / L, n[1] / L, n[2] / L); UV.push(...p.uv[i]);
        const top = [...p.vw[i]].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
        for (let k = 0; k < 4; k++) { J.push(top[k]?.[0] || 0); W.push(Math.round(((top[k]?.[1] || (!top.length && !k ? 1 : 0)) / (top.length ? sum : 1)) * 255)); }
      }
      I.push(map.get(i));
    }
  }
  return { V, N, UV, J, W, I };
}
// váy dài: theo hông ở trên, ngả dần theo hai đùi phía dưới (không dùng trọng số đỉnh phụ)
function skirtWeights(p, A, waist) {
  const bi = Object.fromEntries(A.bones.map((b, i) => [b.name, i])), hipY = A.joints[bi.thigh_l][1], hem = Math.min(...p.v.map((v) => v[1]));
  p.vw = p.v.map(([x, y]) => {
    if (y > hipY) return [[bi.pelvis, 0.7], [bi.spine_01, 0.3]];
    const h = Math.min(1, (hipY - y) / (hipY - hem)), leg = 0.6 * Math.pow(h, 0.7), s = Math.min(1, Math.max(0, x / 2.2 + 0.5)), calf = Math.max(0, h - 0.55);
    return [[bi.pelvis, 1 - leg], [bi.thigh_l, leg * s * (1 - calf)], [bi.thigh_r, leg * (1 - s) * (1 - calf)], [s > 0.5 ? bi.calf_l : bi.calf_r, leg * calf]];
  });
}
(async () => {
  await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  const B = mh.base(), only = process.argv.slice(2);
  for (const spec of SPEC) {
    if (only.length && !only.includes(spec.id)) continue;
    const A = assemble(B, spec);
    A.parts.forEach((p) => p.skirt && skirtWeights(p, A, A.waist));
    let lo = 1e9, hi = -1e9;
    for (const p of A.parts) if (p.slot === 'shoes') for (const v of p.v) lo = Math.min(lo, v[1]);
    for (const p of A.parts) if (p.slot === 'head') for (const v of p.v) hi = Math.max(hi, v[1]);
    for (const p of A.parts) if (p.skirt) { const top = A.joints[A.bones.findIndex((x) => x.name === 'thigh_l')][1], hem = Math.min(...p.v.map((v) => v[1])), want = lo + 0.7; if (hem > want) p.v = p.v.map(([x, y, z]) => [x, y < top ? top - (top - y) * ((top - want) / (top - hem)) : y, z]); }
    const scale = spec.height / (hi - lo);
    const cells = layout(A.parts), img = await atlas(cells, SIZE);
    const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene();
    doc.createExtension(EXTTextureWebP).setRequired(true);
    const tex = doc.createTexture('atlas').setMimeType('image/webp').setImage(img), mat = doc.createMaterial('m').setBaseColorTexture(tex).setRoughnessFactor(0.85).setMetallicFactor(0);
    const acc = (type, arr, norm) => doc.createAccessor().setType(type).setArray(arr).setNormalized(!!norm).setBuffer(buf);
    const joints = A.joints.map((j) => [j[0] * scale, (j[1] - lo) * scale, j[2] * scale]);
    const nodes = A.bones.map((b, i) => { const pi = b.parent ? A.bones.findIndex((x) => x.name === b.parent) : -1; return doc.createNode(b.name).setTranslation(pi < 0 ? joints[i] : joints[i].map((x, k) => x - joints[pi][k])); });
    A.bones.forEach((b, i) => { const pi = A.bones.findIndex((x) => x.name === b.parent); if (pi >= 0) nodes[pi].addChild(nodes[i]); else scene.addChild(nodes[i]); });
    const tris = [];
    for (const lod of [0, 1]) {
      const m = merge(A.parts, lod, scale, lo); tris.push(m.I.length / 3);
      const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(m.I)))
        .setAttribute('POSITION', acc('VEC3', new Float32Array(m.V))).setAttribute('NORMAL', acc('VEC3', Int8Array.from(m.N, (x) => Math.round(x * 127)), true))
        .setAttribute('TEXCOORD_0', acc('VEC2', Uint16Array.from(m.UV, (x) => Math.round(x * 65535)), true))
        .setAttribute('_BONE', acc('VEC4', new Uint8Array(m.J))).setAttribute('_SKINW', acc('VEC4', new Uint8Array(m.W), true));
      scene.addChild(doc.createNode('lod' + lod).setMesh(doc.createMesh('lod' + lod).addPrimitive(prim)));
    }
    scene.setExtras({ bones: A.bones.map((b, i) => ({ n: b.name, p: b.parent ? A.bones.findIndex((x) => x.name === b.parent) : -1, h: joints[i].map((x) => +x.toFixed(4)) })), height: spec.height });
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
    const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
    const out = path.join(__dirname, '../../../landing/titanic/models/people', spec.id + '.glb'), bin = await io.writeBinary(doc);
    require('fs').writeFileSync(out, bin);
    console.log(spec.id, 'tam giác', tris.join('/'), 'KB', Math.round(bin.length / 1024), 'atlas KB', Math.round(img.length / 1024), 'thô', A.parts.map((p) => p.slot[0] + p.tri.length).join(' '));
  }
})();
