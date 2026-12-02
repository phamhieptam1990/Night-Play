/* Xếp Chồng Thăng Bằng — kho khối (đa giác lồi ghép) + bảng 12 level HỮU HẠN + loại chơi.
   Mỗi khối: id, d = bậc khó (0 dễ xếp … 3 dễ đổ), k = kiểu tô màu/hình (cho giao diện), p = các đa giác lồi (đơn vị 1 ≈ 44px). */
const W = 360, H = 480, CX = 180, TOP = 420, UNIT = 44, TBH = 26;
const ng = (r, n, sx, sy, o) => Array.from({ length: n }, (_, i) => { const a = (o || 0) + i * 6.283185307 / n; return [Math.cos(a) * r * (sx || 1), Math.sin(a) * r * (sy || 1)]; });
const bx = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const egg = Array.from({ length: 14 }, (_, i) => { const a = i * 6.283185307 / 14; return [.52 * Math.cos(a) * (1 - .22 * Math.sin(a)), -.7 * Math.sin(a)]; });
const starP = (() => { const t = k => [Math.cos(-1.5708 + k * 1.2566) * .88, Math.sin(-1.5708 + k * 1.2566) * .88], n = k => [Math.cos(-1.5708 + 0.6283 + k * 1.2566) * .38, Math.sin(-1.5708 + 0.6283 + k * 1.2566) * .38];
  return [Array.from({ length: 5 }, (_, k) => n(k))].concat(Array.from({ length: 5 }, (_, k) => [n((k + 4) % 5), t(k), n(k)])); })();
const dome = (() => { const a = [[-.9, 0]]; for (let i = 1; i < 8; i++) a.push([-Math.cos(i * Math.PI / 8) * .9, -Math.sin(i * Math.PI / 8) * .85]); a.push([.9, 0]); return a; })();
/* k: wood gỗ, cake bánh, toy đồ chơi, cat mèo, egg trứng, star sao, ball bóng */
const SHAPES = [
  { id: "cube", d: 0, k: "wood", p: [bx(-.5, -.5, .5, .5)] },
  { id: "plank", d: 0, k: "wood", p: [bx(-1.05, -.28, 1.05, .28)] },
  { id: "trap", d: 0, k: "toy", p: [[[-.9, .4], [.9, .4], [.55, -.4], [-.55, -.4]]] },
  { id: "cake", d: 0, k: "cake", p: [bx(-.85, 0, .85, .55), bx(-.55, -.5, .55, 0)] },
  { id: "pillar", d: 1, k: "wood", p: [bx(-.3, -.75, .3, .75)] },
  { id: "hex", d: 1, k: "toy", p: [ng(.66, 6, 1, 1, 0)] },
  { id: "arch", d: 1, k: "toy", p: [dome] },
  { id: "ell", d: 1, k: "wood", p: [bx(0, .5, 1.4, 1), bx(0, -.5, .5, .5)] },
  { id: "tri", d: 1, k: "toy", p: [[[-.75, .5], [.75, .5], [0, -.6]]] },
  { id: "tee", d: 2, k: "wood", p: [bx(-.8, -.5, .8, 0), bx(-.25, 0, .25, .9)] },
  { id: "star", d: 2, k: "star", p: starP },
  { id: "cat", d: 2, k: "cat", p: [ng(.6, 10, 1.05, .86, .31416), [[-.52, -.28], [-.46, -.88], [-.1, -.55]], [[.52, -.28], [.46, -.88], [.1, -.55]]] },
  { id: "dia", d: 2, k: "toy", p: [[[0, -.85], [.55, 0], [0, .85], [-.55, 0]]] },
  { id: "egg", d: 3, k: "egg", p: [egg] },
  { id: "ball", d: 3, k: "ball", p: [ng(.58, 14, 1, 1, 0)] }
];
/* 12 level hữu hạn: tw bề rộng bàn, n số khối, sw tốc độ lắc khối chờ (rad/giây), wind gió, rock biên độ lắc bàn (rad), shk rung ngang (px), tilt nghiêng bàn (rad),
   sz cỡ khối, fr ma sát khối, md bậc khó tối đa của khối. Level 12 = thử thách không ai qua nổi (bàn 70px, gió mạnh, bàn lắc + rung + nghiêng, khối nhỏ trơn). */
const LVC = [
  { tw: 250, n: 8, sw: 1.2, wind: 0, rock: 0, shk: 0, tilt: 0, sz: 1.1, fr: .62, md: 0 }, { tw: 235, n: 10, sw: 1.4, wind: 0, rock: 0, shk: 0, tilt: 0, sz: 1.05, fr: .6, md: 0 },
  { tw: 220, n: 12, sw: 1.55, wind: 0, rock: 0, shk: 0, tilt: 0, sz: 1, fr: .58, md: 1 }, { tw: 205, n: 14, sw: 1.7, wind: 12, rock: 0, shk: 0, tilt: 0, sz: 1, fr: .55, md: 1 },
  { tw: 190, n: 16, sw: 1.85, wind: 24, rock: 0, shk: 0, tilt: 0, sz: .96, fr: .52, md: 2 }, { tw: 175, n: 18, sw: 2, wind: 34, rock: .012, shk: 0, tilt: 0, sz: .92, fr: .5, md: 2 },
  { tw: 160, n: 20, sw: 2.2, wind: 44, rock: .02, shk: 0, tilt: 0, sz: .88, fr: .46, md: 2 }, { tw: 145, n: 22, sw: 2.4, wind: 56, rock: .03, shk: 3, tilt: 0, sz: .84, fr: .42, md: 3 },
  { tw: 130, n: 24, sw: 2.6, wind: 70, rock: .04, shk: 5, tilt: .012, sz: .8, fr: .38, md: 3 }, { tw: 115, n: 26, sw: 2.8, wind: 86, rock: .05, shk: 8, tilt: .02, sz: .75, fr: .34, md: 3 },
  { tw: 100, n: 30, sw: 3.1, wind: 105, rock: .07, shk: 12, tilt: .03, sz: .7, fr: .3, md: 3 }, { tw: 70, n: 40, sw: 4.2, wind: 190, rock: .14, shk: 26, tilt: .08, sz: .55, fr: .22, md: 3 }
];
const XT_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🌪️", "Gió lớn", "Windy"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Gió mạnh · 2 Bàn xoay lắc · 3 Ít khối (ít khối hơn, mỗi khối thưởng nhiều) */
const CFG = [{ wind: 0, rock: 0, few: 0 }, { wind: 1, rock: 0, few: 0 }, { wind: 0, rock: 1, few: 0 }, { wind: 0, rock: 0, few: 1 }];
/* chọn khối theo hạt giống: bậc khó cao dần theo level, không cho hai khối bậc 3 liền nhau */
function pickSeq(seed, n, md, lv) {
  const R = sub(seed, 77), out = []; let prev = -1;
  for (let i = 0; i < n; i++) {
    const w = SHAPES.map(s => s.d > md ? 0 : 1 + s.d * (.4 + lv * .18) * (i > 2 ? 1 : .3) - (s.d === 3 && prev === 3 ? 9 : 0)), tot = w.reduce((a, b) => a + Math.max(0, b), 0);
    let r = R() * tot, k = 0; for (; k < w.length - 1; k++) { r -= Math.max(0, w[k]); if (r <= 0) break; }
    out.push(k); prev = SHAPES[k].d;
  }
  return out;
}
/* thân khối (vật lý) từ khối k, cỡ sz, góc a */
function mkBlock(k, sz, fr, x, y, a) {
  const S = SHAPES[k], u = UNIT * sz, b = mkBody(S.p.map(v => v.map(p => [p[0] * u, p[1] * u])), { x, y, a, fr });
  b.tag = k + 1; return b;
}
function mkTable(L) {
  const b = mkBody([bx(-L.tw / 2, -TBH / 2, L.tw / 2, TBH / 2)], { fixed: true, x: CX, y: TOP + TBH / 2, fr: .85 }); b.tag = -1; return b;
}
