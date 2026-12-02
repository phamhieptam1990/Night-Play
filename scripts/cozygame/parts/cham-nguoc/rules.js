/* Chạm Theo Chiều Ngược — luật + sinh đề. Màn chơi hiện các ô (pad) quanh tâm, mỗi lượt (wave) sáng 1-3 ô "đề"; người chơi phải chạm ô ĐỐI XỨNG qua tâm (NGƯỢC, màu xanh)
   hoặc, nếu đề màu cam "ĐẢO LUẬT", chạm CHÍNH ô đó (CÙNG). Hết cửa sổ thời gian (window) hoặc chạm sai = mất 1 mạng (3 mạng). Chuỗi đúng liên tiếp = combo.
   Đề sinh TẤT ĐỊNH theo hạt giống (sub(seed,7)) nên mọi người cùng ngày/thách đấu thấy đúng cùng một chuỗi lượt; thời gian chỉ phụ thuộc chỉ số lượt, không phụ thuộc người chơi. */
const W = 360, H = 480, CG_MAX = 10, LIVES = 3;
/* ô theo toạ độ logic (px,py) ∈ {-1,0,1}: lr = trái/phải, ud = trên/dưới, cross = 4 hướng, ring = 8 ô viền 3×3 (đối xứng qua tâm, cả chéo) */
const LAY = { lr: [[-1, 0], [1, 0]], ud: [[0, -1], [0, 1]], cross: [[-1, 0], [1, 0], [0, -1], [0, 1]], ring: [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] };
/* 10 level hữu hạn: lay = bố cục ô, n = số lượt, w0→w1 = cửa sổ chạm (giây) của lượt đầu → lượt cuối, fl = xác suất đề "ĐẢO LUẬT", m = số đề tối đa một lượt.
   Level 10 (cuối) phi nhân: cửa sổ 0,45s → 0,2s, 60 lượt, đề chéo + đảo luật + 3 đề cùng lúc — người thường không qua được. */
const LVC = [{ lay: "lr", n: 12, w0: 2.8, w1: 2.2, fl: 0, m: 1 }, { lay: "ud", n: 14, w0: 2.6, w1: 2.0, fl: 0, m: 1 }, { lay: "cross", n: 16, w0: 2.4, w1: 1.8, fl: 0, m: 1 },
  { lay: "cross", n: 18, w0: 2.2, w1: 1.6, fl: .2, m: 1 }, { lay: "ring", n: 20, w0: 2.0, w1: 1.45, fl: .2, m: 1 }, { lay: "ring", n: 22, w0: 1.8, w1: 1.3, fl: .3, m: 2 },
  { lay: "ring", n: 24, w0: 1.7, w1: 1.15, fl: .3, m: 2 }, { lay: "ring", n: 26, w0: 1.5, w1: .95, fl: .35, m: 2 }, { lay: "ring", n: 30, w0: 1.3, w1: .72, fl: .4, m: 3 },
  { lay: "ring", n: 60, w0: .45, w1: .2, fl: .5, m: 3 }];
const LVN = [["🐣", "Nhập môn", "Rookie"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lắt léo", "Tricky"],
  ["💀", "Cực khó", "Insane"], ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (đồng hồ tổng, hết giờ thua) · 2 Đảo luật (một nửa đề là "CÙNG") · 3 Nhiều đề (mỗi lượt 2-3 đề cùng lúc) */
const CFG = [{ clock: 0, fl: 0, mm: 0, wm: 1 }, { clock: 1, fl: 0, mm: 0, wm: 1 }, { clock: 0, fl: .5, mm: 0, wm: 1.15 }, { clock: 0, fl: 0, mm: 1, wm: 1 }];
const lerp = (a, b, f) => a + (b - a) * f;
const padKey = (lay, x, y) => LAY[lay].findIndex(q => q[0] === x && q[1] === y);
/* sinh danh sách lượt: mỗi lượt {c:[{p: ô đề, f: 1 nếu ĐẢO LUẬT (cùng), a: ô cần chạm}], win: cửa sổ giây, gp: nghỉ trước lượt} */
function genWaves(seed, L, C) {
  const lay = LAY[L.lay], np = lay.length, opp = lay.map(q => padKey(L.lay, -q[0], -q[1])), R = sub(seed, 7), out = [];
  const fl = Math.max(L.fl, C.fl), m = C.mm ? (L.m >= 2 ? 3 : 2) : L.m;
  for (let i = 0; i < L.n; i++) {
    let k = 1; if (m > 1) { const r = R(); k = m === 2 ? (r < .55 ? 2 : 1) : (r < .4 ? 3 : r < .7 ? 2 : 1); } k = Math.min(k, np);
    let cues = null;
    for (let tr = 0; tr < 40 && !cues; tr++, k = tr > 25 ? 1 : k) {
      const cs = [], used = new Set(), ans = new Set(); let okc = true;
      for (let j = 0; j < k && okc; j++) {
        let p, g = 0; do { p = Math.floor(R() * np); } while (used.has(p) && ++g < 30);
        const f = i >= 2 && R() < fl ? 1 : 0, a = f ? p : opp[p]; if (used.has(p) || ans.has(a)) { okc = false; break; }
        used.add(p); ans.add(a); cs.push({ p, f, a });
      }
      if (okc && cs.length) cues = cs;
    }
    if (!cues) { const p = Math.floor(R() * np); cues = [{ p, f: 0, a: opp[p] }]; }
    const fr = L.n > 1 ? i / (L.n - 1) : 0;
    out.push({ c: cues, win: lerp(L.w0, L.w1, fr) * (1 + .7 * (cues.length - 1)) * C.wm, gp: lerp(.32, .14, fr) });
  }
  return out;
}
