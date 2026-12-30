/* rb-kp-layout.js - bố cục lớp thường của bàn phím TRONG BÀI HỌC: nước bài cần mà không nằm ở lớp thường được đổi vào ô "rảnh" (M, M', y, x mà bài không dùng),
 * nước bị thay xuống lớp Shift (đổi chỗ, không mất phím). R L U D F không bao giờ đổi vị trí. Hàm thuần. API: kpLayout(defs [{b,a}], moves | null, N) -> [[b, a]]. */
export function kpLayout(defs, moves, N) {
  const out = defs.map((k) => [k.b, k.a]);
  if (!moves) return out;
  const one = (m) => { const p = N.split(m); return p.turns === 2 ? N.join(p.face, 1) : m; };
  const need = new Set(moves.filter((m) => N.isMove(m)).map(one));
  const slot = (mv) => defs.findIndex((k) => k.b === mv);
  const used = new Set();
  function put(mv, i) {
    const j = out.findIndex((k) => k[1] === mv), [b, a] = out[i];
    if (j >= 0 && j !== i) out[j][1] = a;   // nước đang ở lớp Shift của ô khác: đổi chỗ để không mất nước nào
    out[i] = [mv, b]; used.add(i);
  }
  const spare = () => ['M', "M'", 'y', 'x'].map(slot).find((i) => i >= 0 && !used.has(i) && !need.has(defs[i].b));
  if ((need.has('B') || need.has("B'")) && !need.has('M') && !need.has("M'")) { put('B', slot('M')); put("B'", slot("M'")); }
  need.forEach((m) => {
    if (out.some((k) => k[0] === m)) return;
    const i = spare(); if (i !== undefined) put(m, i);
  });
  return out;
}
