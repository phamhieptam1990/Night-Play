// Đo quãng đường trên mặt lưới từ chóp đuôi (dùng để tách đuôi khỏi thân).
const { prims } = require('./lib.js');
const len = (a) => Math.hypot(a[0], a[1], a[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// Lưới hàn theo vị trí (bỏ qua đường nối UV) để đi Dijkstra
function graph(doc) {
  const ids = new Map(), pos = [], adj = [], refs = [];
  for (const p of prims(doc)) {
    const P = p.getAttribute('POSITION'), I = p.getIndices(), map = new Int32Array(P.getCount()), v = [0, 0, 0];
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v); const key = v.map((x) => Math.round(x * 2000)).join();
      if (!ids.has(key)) { ids.set(key, pos.length); pos.push([...v]); adj.push(new Set()); }
      map[i] = ids.get(key);
    }
    for (let i = 0; i < I.getCount(); i += 3) {
      const t = [0, 1, 2].map((j) => map[I.getScalar(i + j)]);
      for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
    }
    refs.push({ p, map });
  }
  return { pos, adj, refs };
}

function geodesic({ pos, adj }, start, max) {
  const d = new Float64Array(pos.length).fill(Infinity), heap = [[0, start]];
  d[start] = 0;
  const push = (e) => { heap.push(e); let i = heap.length - 1; while (i) { const m = (i - 1) >> 1; if (heap[m][0] <= heap[i][0]) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break;
        [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; }
    }
    return top;
  };
  while (heap.length) {
    const [x, a] = pop(); if (x > d[a] || x > max) continue;
    for (const b of adj[a]) { const y = x + len(sub(pos[a], pos[b])); if (y < d[b]) { d[b] = y; push([y, b]); } }
  }
  return d;
}

module.exports = { graph, geodesic };
