// Ria (lưới trơn thay cho nét vẽ răng cưa) và mí chớp mắt (vạt da nằm ẩn dưới mí trên, buông xuống che kín khe mắt khi chớp).
const P = require('./props');
function moustache(head, L) {
  const m = P.mesh(), N = 22, W = 0.37;
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1, x = u * W, k = 1 - u * u;
    const mid = L.mouthY + 0.108 - 0.07 * u * u, half = 0.05 * k + 0.006 - 0.012 * Math.max(0, 1 - Math.abs(u) * 9);
    const z = (y) => P.surf([head], x, y, 1) ?? L.noseZ - 0.3;
    for (const [dy, out] of [[half, 0.004], [half * 0.55, 0.035 * k + 0.008], [-half * 0.15, 0.05 * k + 0.01], [-half * 0.75, 0.038 * k + 0.008], [-half, 0.006]]) {
      m.v.push([x, mid + dy, z(mid + dy * 0.6) + out]); m.uv.push([i / N, 0]);
    }
    if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 5 + j; m.tri.push([a, a + 1, a + 6], [a, a + 6, a + 5]); }
  }
  return m;
}
// mí là chỏm cầu ôm nhãn cầu: lúc mở ép dẹt ở mép trên (nằm sau mí thật), lúc chớp xoè xuống tới mép mí dưới.
// Trả lưới đường mi (phần solid); vạt da được ghép thẳng vào phần đầu (dùng chung ô ảnh da).
function eyelids(head, eyes, L) {
  const lash = P.mesh(); lash.blink = [];
  head.blink = head.v.map((_, i) => head.blink?.[i] || 0);   // cắt da cổ (chest.js) thêm đỉnh: bù cho đủ, không thì mí lệch đỉnh
  head.tail = [];     // tam giác vạt mí: không được rút gọn (mất hàng giữa là cắt vào nhãn cầu)
  head.fixedN = {};   // vạt mí lúc mở bị ép dẹt nên pháp tuyến tính từ hình sẽ sai: cho sẵn
  const cols = 12, rows = 6, rad = Math.PI / 180, real = head.v.length;   // real: đỉnh da thật, trước khi ghép vạt mí
  for (const s of [-1, 1]) {
    const side = eyes.v.filter((v) => v[0] * s > 0), box = (k) => [Math.min(...side.map((v) => v[k])), Math.max(...side.map((v) => v[k]))];
    const [x0, x1] = box(0), [y0, y1] = box(1), [z0, z1] = box(2), r = (x1 - x0) / 2, c = [(x0 + x1) / 2, (y0 + y1) / 2, z1 - r];
    // một điểm da mí trên để lấy màu
    let pick = 0, bz = -1e9; head.v.forEach((v, i) => { if (Math.abs(v[0] - c[0]) < 0.09 && Math.abs(v[1] - L.eyeY - 0.13) < 0.05 && v[2] > bz) { bz = v[2]; pick = i; } });
    const base = head.v.length;
    const skinAt = (q, fallback) => {
      let best = fallback, bd = 0.02; for (let k = 0; k < real; k++) {
        if (Math.hypot(head.uv[k][0] - head.uv[pick][0], head.uv[k][1] - head.uv[pick][1]) > 0.03) continue;   // chỉ trong cùng mảng ảnh da mí
        const v = head.v[k], e = (v[0] - q[0]) ** 2 + (v[1] - q[1]) ** 2 + (v[2] - q[2]) ** 2; if (e < bd) { bd = e; best = k; } }
      return best;
    };
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1, a = u * 56 * rad, top = (40 - 18 * u * u) * rad, bot = (-30 + 24 * u * u) * rad;
      const at = (el, R) => [c[0] + Math.sin(a) * Math.cos(el) * R, c[1] + Math.sin(el) * R, c[2] + Math.cos(a) * Math.cos(el) * R];
      const yTop = at(top, r + 0.036)[1];
      for (let j = 0; j <= rows; j++) {
        const t = j / rows, el = top + (bot - top) * t, p = at(el, r + (j ? 0.05 + 0.012 * u ** 4 : 0.03) + 0.016 * Math.sin(t * Math.PI)), d = yTop - p[1];
        // màu lấy đúng da mí tại chỗ đó (một màu chung thì mép trên lộ răng cưa so với bóng da)
        head.v.push([p[0], yTop, p[2] - 0.4 * d]); head.uv.push(head.uv[skinAt(at(top * 0.9, r + 0.04), pick)].slice()); head.vw.push(head.vw[pick]);
          head.blink.push(d); head.src.push(2e6 + head.v.length);
        head.fixedN[head.v.length - 1] = [Math.sin(a) * 0.45, Math.sin(el) * 0.6 - 0.1, 0.8];
        if (i && j) { const q = base + (i - 1) * (rows + 1) + j - 1, w = q + rows + 1; head.tail.push([q, q + 1, w + 1], [q, w + 1, w]); }
      }
      const low = at(bot, r + 0.07), d = yTop - low[1];
      for (const dy of [0.012, -0.008]) { lash.v.push([low[0], yTop + dy * 0.3, low[2] - 0.4 * d]); lash.uv.push([0, 0]); lash.blink.push(Math.max(0, d - dy * 0.7)); }
      if (i) { const q = lash.v.length - 4; lash.tri.push([q, q + 1, q + 3], [q, q + 3, q + 2]); }
    }
  }
  return lash;
}
module.exports = { moustache, eyelids };
