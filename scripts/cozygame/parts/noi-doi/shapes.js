/* Nối Đôi — hình dáng bàn theo level: mỗi hình là một mặt nạ ô (x,y từ 1) cắt từ lưới C×R; ô ngoài hình để trống (đường nối đi qua được).
   Số thẻ luôn chẵn (bỏ bớt một ô nếu lẻ). Kết quả {c, r, cells:[[x,y]...]} xác định, không phụ thuộc hạt giống. */
const ascii = rows => rows.reduce((a, row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === "#") a.push([x + 1, y + 1]); return a; }, []);
function byFn(c, r, f) { const a = []; for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) if (f(x, y)) a.push([x + 1, y + 1]); return a; }
const SHAPES = {
  square: () => byFn(5, 4, () => true),
  diamond: () => byFn(7, 7, (x, y) => Math.abs(x - 3) + Math.abs(y - 3) <= 3),
  heart: () => ascii([".##..##.", "########", "########", ".######.", "..####..", "...##..."]),
  cross: () => byFn(9, 9, (x, y) => (x >= 3 && x <= 5) || (y >= 3 && y <= 5)),
  zigzag: () => byFn(10, 8, (x, y) => { const o = [0, 1, 2, 3, 3, 2, 1, 0][y]; return x >= o && x < o + 7; }),
  ring: () => byFn(11, 11, (x, y) => { const d = Math.hypot(x - 5, y - 5); return d <= 5.3 && d >= 2.3; }),
  islands: () => byFn(11, 9, (x, y) => x !== 5 && y !== 4)
};
function shapeOf(name) {
  const cells = SHAPES[name]().slice(); if (cells.length % 2) cells.splice(Math.floor(cells.length / 2), 1);
  return { c: Math.max(...cells.map(q => q[0])), r: Math.max(...cells.map(q => q[1])), cells };
}
