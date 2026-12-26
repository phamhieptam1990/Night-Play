// node scripts/titanic/people/build.js [id...] → landing/titanic/models/people/<id>.glb (lưới gần + xa, atlas WebP, xương; nén meshopt)
const path = require('path');
const T = (process.env.TT_TOOLS || '/Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/tools') + '/node_modules/';
const { Document, NodeIO } = require(T + '@gltf-transform/core'), { EXTMeshoptCompression, EXTTextureWebP } = require(T + '@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptSimplifier } = require(T + 'meshoptimizer');
const { occlusion } = require('./bake');
const mh = require('./mh'), { tintOf, sitSkirt } = require('./variant'), { assemble } = require('./assemble'), { atlas } = require('./paint'), SPEC = require('./spec');
const SIZE = 2048;
// ô trong atlas [x, y, rộng, cao] và ngân sách tam giác [gần, xa] theo loại phần
const CELL = {
  head: [0, 0, 1024, 1024], main: [1024, 0, 1024, 1024], skirt: [0, 1024, 1024, 1024], hands: [1024, 1024, 512, 512],
  shoes: [1536, 1024, 512, 256], yoke: [1536, 1280, 512, 256], hair: [1024, 1536, 512, 512], hat: [1536, 1536, 256, 256], eyes: [1792, 1536, 256, 256]
};
const BUDGET = {
  head: [4200, 480], main: [5200, 560], skirt: [1800, 260], hands: [2000, 170], shoes: [600, 80],
  hair: [700, 80], hat: [1400, 180], yoke: [1800, 150], eyes: [160, 24]
};
function layout(parts) {
  const cells = []; let solid = 0;
  for (const p of parts) {
    if (p.slot === 'solid') {
      const x = 1536 + (solid % 16) * 32, y = 1792 + Math.floor(solid / 16) * 32; solid++;
      cells.push({ x, y, w: 32, h: 32, spec: p.paint, rect: [0, 0, 1, 1] });
      p.uv = p.uv.map(() => [(x + 16) / SIZE, (y + 16) / SIZE]); continue;
    }
    const [x, y, w, h] = CELL[p.slot];
    let u0 = 1, v0 = 1, u1 = 0, v1 = 0;
    for (const [u, v] of p.uv) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    u0 = Math.max(0, u0 - 0.004); v0 = Math.max(0, v0 - 0.004); u1 = Math.min(1, u1 + 0.004); v1 = Math.min(1, v1 + 0.004);
    cells.push({ x, y, w, h, spec: p.paint, rect: [u0, v0, u1, v1] });
    const fit = (t) => Math.min(1, Math.max(0, t));
    p.uv = p.uv.map(([u, v]) => [(x + fit((u - u0) / (u1 - u0)) * w) / SIZE, (y + fit((v1 - v) / (v1 - v0)) * h) / SIZE]);
  }
  return cells;
}
// rút gọn từng phần tới ngân sách tam giác (giữ viền UV)
function reduce(p, target) {
  if (p.slot === 'solid') {
    if (!target.lod) return p.tri;
    if (!p.keepFar) return [];
    if (p.tri.length <= 24) return p.tri;
    // bản xa: đồ dựng cũng rút gọn (vỏ ngực, mũ có rất nhiều hàng lưới chỉ cần khi nhìn gần)
    const [few] = MeshoptSimplifier.simplify(new Uint32Array(p.tri.flat()), new Float32Array(p.v.flat()), 3, Math.max(12, Math.round(p.tri.length / 9)) * 3, 0.1, []);
    const t = []; for (let i = 0; i < few.length; i += 3) t.push([few[i], few[i + 1], few[i + 2]]); return t;
  }
  const want = BUDGET[p.slot][target.lod]; if (!want) return [];
  if (p.tri.length <= want) return p.tri;
  const idx = new Uint32Array(p.tri.flat()), pos = new Float32Array(p.v.flat()), uv = new Float32Array(p.uv.flat());
  const err = target.lod ? 0.08 : p.slot === 'shoes' ? 0.06 : 0.02;
  let [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, uv, 2, [0.6, 0.6], null, want * 3, err, target.lod ? [] : ['LockBorder']);
  if (out.length > want * (target.lod ? 4.5 : 9)) [out] = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, want * 3, 0.03);
  const t = []; for (let i = 0; i < out.length; i += 3) t.push([out[i], out[i + 1], out[i + 2]]); return t;
}
const simplify = (p, target) => [...reduce(p, target), ...((!target.lod && p.tail) || [])];
// gộp các phần thành một lưới, pháp tuyến mịn theo vị trí
function merge(parts, lod, scale, floor) {
  const V = [], N = [], UV = [], J = [], W = [], I = [], BL = [], TI = [];
  for (const p of parts) {
    // pháp tuyến theo đỉnh gốc: vành mũ hai mặt không triệt pháp tuyến nhau
    const tri = (p.tris[lod] ||= simplify(p, { lod })), nrm = new Map(), key = (i) => (p.src ? p.src[i] : p.v[i].map((x) => Math.round(x * 2000)).join());
    for (const t of tri) {
      const [a, b, c] = t.map((i) => p.v[i]), u = [0, 1, 2].map((k) => b[k] - a[k]), w = [0, 1, 2].map((k) => c[k] - a[k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (const i of t) { const k = key(i), s = nrm.get(k) || [0, 0, 0]; nrm.set(k, s.map((x, j) => x + n[j])); }
    }
    const map = new Map();
    for (const t of tri) for (const i of t) {
      if (!map.has(i)) {
        map.set(i, V.length / 3); const v = p.v[i]; V.push(v[0] * scale, (v[1] - floor) * scale, v[2] * scale);
        const n = p.fixedN?.[i] || nrm.get(key(i)), L = Math.hypot(...n) || 1; N.push(n[0] / L, n[1] / L, n[2] / L); UV.push(...p.uv[i]);
        TI.push(...tintOf(p, i));
        BL.push(p.blink ? Math.round(Math.min(1, (p.blink[i] * scale) / 0.02) * 255) : 0);
        const top = [...p.vw[i]].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
        // bốn trọng số phải cộng đúng 255: lệch 1/255 là đỉnh bị co giãn vài mm về gốc toạ độ, mép áo thành răng cưa
        const q = [0, 1, 2, 3].map((k) => Math.round(((top[k]?.[1] || (!top.length && !k ? 1 : 0)) / (top.length ? sum : 1)) * 255));
        q[0] += 255 - q.reduce((a, b) => a + b, 0);
        for (let k = 0; k < 4; k++) { J.push(top[k]?.[0] || 0); W.push(q[k]); }
      }
      I.push(map.get(i));
    }
  }
  return { V, N, UV, J, W, I, BL, TI };
}
// váy dài: theo hông ở trên, ngả dần theo hai đùi phía dưới (không dùng trọng số đỉnh phụ)
function skirtWeights(p, A, waist) {
  const bi = Object.fromEntries(A.bones.map((b, i) => [b.name, i])), hipY = A.joints[bi.thigh_l][1], hem = Math.min(...p.v.map((v) => v[1]));
  p.vw = p.v.map(([x, y]) => {
    if (y > hipY) return [[bi.pelvis, 0.7], [bi.spine_01, 0.3]];
    const h = Math.min(1, (hipY - y) / (hipY - hem)), leg = 0.6 * Math.pow(h, 0.7), s = Math.min(1, Math.max(0, x / 2.2 + 0.5)), calf = Math.max(0, h - 0.55);
    // ống chân chỉ kéo phần hai bên, đổi dần: chính giữa váy không bị xé thành hai ống
    const cl = leg * s * calf * Math.min(1, Math.max(0, (s - 0.5) * 3)), cr = leg * (1 - s) * calf * Math.min(1, Math.max(0, (0.5 - s) * 3));
    return [[bi.pelvis, 1 - leg], [bi.thigh_l, leg * s - cl], [bi.thigh_r, leg * (1 - s) - cr], [s > 0.5 ? bi.calf_l : bi.calf_r, cl + cr]];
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
    const scale = spec.height / (hi - lo);
    occlusion(A.parts);
    A.parts.forEach((p) => (p.tris = {}));
    const cells = layout(A.parts), img = await atlas(cells, SIZE, A.parts);
    const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene();
    doc.createExtension(EXTTextureWebP).setRequired(true);
    const tex = doc.createTexture('atlas').setMimeType('image/webp').setImage(img), mat = doc.createMaterial('m').setBaseColorTexture(tex).setRoughnessFactor(0.85).setMetallicFactor(0);
    const acc = (type, arr, norm) => doc.createAccessor().setType(type).setArray(arr).setNormalized(!!norm).setBuffer(buf);
    const joints = A.joints.map((j) => [j[0] * scale, (j[1] - lo) * scale, j[2] * scale]);
    const parentOf = (b) => (b.parent ? A.bones.findIndex((x) => x.name === b.parent) : -1);
    const nodes = A.bones.map((b, i) => doc.createNode(b.name).setTranslation(parentOf(b) < 0 ? joints[i] : joints[i].map((x, k) => x - joints[parentOf(b)][k])));
    A.bones.forEach((b, i) => { if (parentOf(b) >= 0) nodes[parentOf(b)].addChild(nodes[i]); else scene.addChild(nodes[i]); });
    const tris = [];
    for (const lod of [0, 1]) {
      const m = merge(A.parts, lod, scale, lo); tris.push(m.I.length / 3);
      const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(m.I)))
        .setAttribute('POSITION', acc('VEC3', new Float32Array(m.V))).setAttribute('NORMAL', acc('VEC3', Int8Array.from(m.N, (x) => Math.round(x * 127)), true))
        .setAttribute('TEXCOORD_0', acc('VEC2', Uint16Array.from(m.UV, (x) => Math.round(x * 65535)), true))
        .setAttribute('_BONE', acc('VEC4', new Uint8Array(m.J))).setAttribute('_SKINW', acc('VEC4', new Uint8Array(m.W), true))
        .setAttribute('_BLINK', acc('SCALAR', new Uint8Array(m.BL), true)).setAttribute('_TINT', acc('VEC4', new Uint8Array(m.TI), true));
      scene.addChild(doc.createNode('lod' + lod).setMesh(doc.createMesh('lod' + lod).addPrimitive(prim)));
      // váy ngồi: cùng tam giác và ảnh, chỉ khác vị trí và trọng số của váy (ngả theo đùi và ống chân)
      if (A.parts.some((p) => p.skirt)) {
        const s = merge(sitSkirt(A), lod, scale, lo), sp = doc.createPrimitive().setMaterial(mat).setIndices(prim.getIndices());
        for (const k of ['TEXCOORD_0', '_BLINK', '_TINT', 'NORMAL']) sp.setAttribute(k, prim.getAttribute(k));
        sp.setAttribute('POSITION', acc('VEC3', new Float32Array(s.V))).setAttribute('_BONE', acc('VEC4', new Uint8Array(s.J))).setAttribute('_SKINW', acc('VEC4', new Uint8Array(s.W), true));
        scene.addChild(doc.createNode('sit' + lod).setMesh(doc.createMesh('sit' + lod).addPrimitive(sp)));
      }
    }
    scene.setExtras({ bones: A.bones.map((b, i) => ({ n: b.name, p: parentOf(b), h: joints[i].map((x) => +x.toFixed(4)) })), height: spec.height });
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
    const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
    const out = path.join(__dirname, '../../../landing/titanic/models/people', spec.id + '.glb'), bin = await io.writeBinary(doc);
    require('fs').writeFileSync(out, bin);
    const sizes = [Math.round(bin.length / 1024), Math.round(img.length / 1024)];
    console.log(spec.id, 'tam giác', tris.join('/'), 'KB', sizes[0], 'atlas KB', sizes[1]);
  }
})();
