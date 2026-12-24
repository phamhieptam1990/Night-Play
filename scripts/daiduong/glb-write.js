// Ghi một lưới (đỉnh, màu đỉnh tuyến tính 0..1, chỉ số) ra GLB tối giản, pháp tuyến trơn tính từ các mặt.
function merge(parts) {
  const pos = [], col = [], idx = [];
  for (const p of parts) { const base = pos.length; pos.push(...p.pos); col.push(...p.col); for (const i of p.idx) idx.push(i + base); }
  return { pos, col, idx };
}
function normals({ pos, idx }) {
  const n = pos.map(() => [0, 0, 0]);
  for (let f = 0; f < idx.length; f += 3) {
    const [a, b, c] = [pos[idx[f]], pos[idx[f + 1]], pos[idx[f + 2]]], u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
    const x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) n[idx[f + k]][i] += x[i];
  }
  const unit = (v) => { const l = Math.hypot(...v); return l > 1e-12 ? v.map((q) => q / l) : [1, 0, 0]; };
  // bụng nới pháp tuyến lên ngang: đèn từ trên xuống không làm cằm thành mảng đen (giả ánh sáng xuyên qua da mỏng)
  return n.map(unit).map((v) => (v[1] < -0.15 ? unit([v[0], -0.15 + (v[1] + 0.15) * 0.25, v[2]]) : v));
}
function glb(mesh) {
  const count = mesh.pos.length, P = Buffer.alloc(count * 12), N = Buffer.alloc(count * 12), C = Buffer.alloc(count * 8), I = Buffer.alloc(mesh.idx.length * 2);
  if (count > 65535) throw new Error('quá nhiều đỉnh cho chỉ số 16 bit');
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], nor = normals(mesh);
  mesh.pos.forEach((p, i) => {
    for (let k = 0; k < 3; k++) { P.writeFloatLE(p[k], i * 12 + k * 4); N.writeFloatLE(nor[i][k], i * 12 + k * 4); min[k] = Math.min(min[k], Math.fround(p[k])); max[k] = Math.max(max[k], Math.fround(p[k])); }
    for (let k = 0; k < 4; k++) C.writeUInt16LE(Math.round(Math.min(1, Math.max(0, k < 3 ? mesh.col[i][k] : 1)) * 65535), i * 8 + k * 2);
  });
  mesh.idx.forEach((v, i) => I.writeUInt16LE(v, i * 2));
  const chunks = [P, N, C, I], views = []; let offset = 0;
  const padded = chunks.map((b) => { const pad = Buffer.alloc((4 - (b.length % 4)) % 4); views.push({ buffer: 0, byteOffset: offset, byteLength: b.length }); offset += b.length + pad.length; return Buffer.concat([b, pad]); });
  const json = { asset: { version: '2.0', generator: 'daiduong' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.45 } }],
    accessors: [{ bufferView: 0, componentType: 5126, count, type: 'VEC3', min, max }, { bufferView: 1, componentType: 5126, count, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, normalized: true, count, type: 'VEC4' }, { bufferView: 3, componentType: 5123, count: mesh.idx.length, type: 'SCALAR' }],
    bufferViews: views, buffers: [{ byteLength: offset }] };
  const text = Buffer.from(JSON.stringify(json)), head = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]), bin = Buffer.concat(padded);
  const h = (a, b) => { const x = Buffer.alloc(8); x.writeUInt32LE(a, 0); x.writeUInt32LE(b, 4); return x; };
  const top = Buffer.alloc(12); top.write('glTF', 0); top.writeUInt32LE(2, 4); top.writeUInt32LE(12 + 8 + head.length + 8 + bin.length, 8);
  return { bytes: Buffer.concat([top, h(head.length, 0x4e4f534a), head, h(bin.length, 0x004e4942), bin]), size: max.map((v, i) => +(v - min[i]).toFixed(3)) };
}
module.exports = { glb, merge };
