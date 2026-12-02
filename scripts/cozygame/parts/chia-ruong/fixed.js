/* Chia Ruộng — ĐỀ MẪU cố định (hình trên giấy): lâu đài (dựng lại từ ảnh mẫu), nhà, cây thông, thuyền, trái tim, tên lửa.
   rows: '.' = ngoài ruộng. Nếu dùng CHỮ CÁI thì mỗi chữ là một vùng của lời giải; nếu dùng '#' thì game tự chia thành các vùng cỡ `sizes`
   (dò quay lui, theo hạt giống nên mỗi ván cho một khay hình khác nhau nhưng cùng một hình ruộng). */
const FIX = {
  castle: { rows: [".AA..DD.", ".ABB.ED.", "..HBEE..", "GHHCFFFI", "GG.CC.II"] },
  house: { sizes: [3, 4], rows: ["...##...", "..####..", ".######.", "########", ".######.", ".##..##.", ".##..##."] },
  tree: { sizes: [3, 4], rows: ["....#....", "...###...", "..#####..", "...###...", "..#####..", ".#######.", "....#....", "....#...."] },
  boat: { sizes: [3, 4, 5], rows: [".....#....", ".....##...", "....###...", "....####..", "..#######.", ".#########", "..#######."] },
  heart: { sizes: [4], rows: [".##..##.", "########", "########", ".######.", "..####..", "...##..."] },
  rocket: { sizes: [3, 4, 5], rows: ["...#...", "..###..", "..###..", "..###..", ".#####.", ".#####.", "##.#.##", "#..#..#"] }
};
const shufA = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
function bfsOrder(g, nb) {   /* sắp ô của một vùng sao cho ô nào cũng kề một ô đứng trước (để vẽ được bằng một nét) */
  const out = [g[0]], inG = new Set(g); while (out.length < g.length) { const nx = g.find(c => !out.includes(c) && nb[c].some(j => out.includes(j) && inG.has(j))); out.push(nx === undefined ? g.find(c => !out.includes(c)) : nx); } return out;
}
function tileCells(cells, nb, sizes, seed) {
  const n = cells.length;
  for (let att = 0; att < 60; att++) {
    const R = sub(seed + att * 7919, 77), cov = new Uint8Array(n), out = []; let nodes = 0;
    const sets = (a, s) => {
      const res = [], seen = new Set(); const rec = cur => {
        const key = cur.slice().sort((p, q) => p - q).join(); if (seen.has(key)) return; seen.add(key); if (cur.length === s) { res.push(cur.slice()); return; }
        for (const c of cur) for (const j of nb[c]) if (!cov[j] && !cur.includes(j)) { cur.push(j); rec(cur); cur.pop(); }
      }; rec([a]); return res;
    };
    const go = () => {
      if (++nodes > 30000) return false; const a = cov.indexOf(0); if (a < 0) return true;
      for (const s of shufA(sizes.slice(), R)) for (const set of shufA(sets(a, s), R)) { set.forEach(c => { cov[c] = 1; }); out.push(set); if (go()) return true; out.pop(); set.forEach(c => { cov[c] = 0; }); }
      return false;
    };
    if (go() && (sizes.length < 2 || new Set(out.map(o => o.length)).size > 1)) return out;
  }
  return null;
}
function fixField(id, seed) {
  const f = FIX[id], rows = f.rows, gh = rows.length, gw = Math.max(...rows.map(r => r.length)), at = new Int16Array(gw * gh).fill(-1), cells = [];
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const ch = rows[y][x]; if (ch && ch !== ".") { at[y * gw + x] = cells.length; cells.push({ x, y, ch }); } }
  const nb = cells.map(c => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => { const x = c.x + dx, y = c.y + dy; return x < 0 || y < 0 || x >= gw || y >= gh ? -1 : at[y * gw + x]; }).filter(j => j >= 0));
  let sol;
  if (/[A-Za-z]/.test(rows.join(""))) { const g = {}; cells.forEach((c, i) => { (g[c.ch] = g[c.ch] || []).push(i); }); sol = Object.values(g); }
  else sol = tileCells(cells, nb, f.sizes, seed) || tileCells(cells, nb, f.sizes, 1);
  return { gw, gh, at, cells: cells.map(c => ({ x: c.x, y: c.y })), sol: sol.map(g => bfsOrder(g, nb)) };
}
