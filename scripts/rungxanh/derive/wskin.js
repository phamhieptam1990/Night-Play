// Uốn hình trên mô hình có xương mà vẫn giữ hoạt ảnh: đổi đỉnh ra toạ độ thế giới (tư thế nghỉ), uốn, rồi đổi ngược về toạ độ gắn xương.
const { req } = require('./lib.js');
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const apply = (m, v) => [0, 1, 2].map((r) => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r]);
function solve(m, p) {   // v sao cho apply(m, v) = p
  const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C, x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14];
  return [(A * x + (c * h - b * i) * y + (b * f - c * e) * z) / det, (B * x + (a * i - c * g) * y + (c * d - a * f) * z) / det, (C * x + (b * g - a * h) * y + (a * e - b * d) * z) / det];
}

// mỗi đỉnh của mỗi mảnh lưới: ma trận gắn → thế giới
function each(doc, fn) {
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const skin = node.getSkin(), ibm = skin?.getInverseBindMatrices(), joints = skin?.listJoints().map((j, i) => mul(j.getWorldMatrix(), ibm.getElement(i, [])));
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), world = node.getWorldMatrix(), v = [0, 0, 0];
      for (let i = 0; i < P.getCount(); i++) {
        let m = world;
        if (skin) {
          const j = J.getElement(i, []), w = W.getElement(i, []), sum = w.reduce((a, b) => a + b, 0) || 1; m = new Array(16).fill(0);
          for (let k = 0; k < 4; k++) if (w[k]) for (let t = 0; t < 16; t++) m[t] += (w[k] / sum) * joints[j[k]][t];
        }
        P.getElement(i, v); fn(p, P, i, v, m);
      }
    }
  }
}
// trước khi uốn phải giải lượng tử hoá, kẻo đỉnh mới bị cắt ở biên [-1, 1]
async function warpWorld(doc, f) {
  await doc.transform(req('@gltf-transform/functions').dequantize());
  const seen = new Set();
  each(doc, (p, P, i, v, m) => { if (!seen.has(P)) P.setElement(i, solve(m, f(apply(m, v), p))); if (i === P.getCount() - 1) seen.add(P); });
}
function worldBounds(doc) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  each(doc, (p, P, i, v, m) => { const w = apply(m, v); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], w[k]); mx[k] = Math.max(mx[k], w[k]); } });
  return { mn, mx };
}
module.exports = { warpWorld, worldBounds, each, apply };
