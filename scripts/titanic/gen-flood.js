// Sinh landing/titanic/data/flood.json: đường cong nghiêng/chìm (MINH HOẠ) + mức nước từng khoang (mô phỏng cột nước đơn giản). Chạy: node scripts/titanic/gen-flood.js
// Tham số dựa trên dải kết quả nghiên cứu đã công bố (Garzke et al. 1997 SNAME; Hackett & Bedford 1996; biên bản điều tra Anh/Mỹ 1912): 5 khoang phía mũi bị thủng, tàu nổi được khi
// ≤4 khoang đầy; góc chúi mũi khoảng 10-12 độ lúc tàu gãy (có mô hình cho góc lớn hơn). Số cụ thể từng phút là ƯỚC TÍNH/MINH HOẠ, không phải đo đạc.
const fs = require('fs'), path = require('path');
const XB = -28.8, T0 = 1420, T1 = 1580;
const trim = [[1420, 0], [1426, 0.35], [1440, 0.9], [1470, 1.8], [1500, 2.6], [1530, 3.6], [1545, 4.6], [1555, 6], [1565, 7.6], [1570, 9.6], [1574, 12], [1576.5, 17], [1577.8, 22], [1578, 22]];
const sink = [[1420, 0], [1426, 0.7], [1440, 1.3], [1470, 2], [1500, 2.5], [1530, 3.3], [1555, 4.2], [1570, 5], [1578, 5.5]];
// các khoang từ mũi (x=134.5) về đuôi; top = đỉnh vách ngăn phía MŨI của khoang (D = 6.4 m, E = 3.4 m so với mực nước lúc nghỉ); rate: m/phút khi bị thủng
const C = [
  ['fp', 'Khoang mũi', 'Forepeak', 134.5, 120, -5, 6.4, 0.55], ['h1', 'Hầm hàng 1', 'Cargo hold 1', 120, 105, -8, 6.4, 0.6], ['h2', 'Hầm hàng 2', 'Cargo hold 2', 105, 90, -8.6, 6.4, 0.5],
  ['h3', 'Hầm hàng 3', 'Cargo hold 3', 90, 74, -8.6, 6.4, 0.02], ['br6', 'Buồng nồi hơi 6', 'Boiler room 6', 74, 62, -8.6, 6.4, 0.5], ['br5', 'Buồng nồi hơi 5', 'Boiler room 5', 62, 46, -8.6, 3.4, 0.09],
  ['br4', 'Buồng nồi hơi 4', 'Boiler room 4', 46, 30, -8.6, 3.4, 0], ['br3', 'Buồng nồi hơi 3', 'Boiler room 3', 30, 14, -8.6, 3.4, 0], ['br2', 'Buồng nồi hơi 2', 'Boiler room 2', 14, -2, -8.6, 3.4, 0],
  ['br1', 'Buồng nồi hơi 1', 'Boiler room 1', -2, -18, -8.6, 3.4, 0], ['re', 'Máy hơi nước pít-tông', 'Reciprocating engine room', -18, -42, -8.6, 3.4, 0], ['tu', 'Phòng tuabin', 'Turbine room', -42, -58, -8.6, 3.4, 0],
  ['a1', 'Hầm sau 1', 'Aft hold 1', -58, -74, -8.6, 3.4, 0], ['a2', 'Hầm sau 2', 'Aft hold 2', -74, -90, -8.6, 3.4, 0], ['a3', 'Hầm sau 3', 'Aft hold 3', -90, -106, -8, 3.4, 0], ['ap', 'Khoang đuôi', 'Aft peak', -106, -134.5, -5, 3.4, 0]
].map(([id, vi, en, x1, x0, floor, top, rate]) => ({ id, name: { vi, en }, x0, x1, floor, top, rate }));
const hermite = (pts, T) => {                                                       // nội suy Hermite đơn điệu nhẹ, giống tt-night-sink.js
  if (T <= pts[0][0]) return pts[0][1]; const n = pts.length; if (T >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0; while (T > pts[i + 1][0]) i++;
  const sl = (j) => (pts[j + 1][1] - pts[j][1]) / (pts[j + 1][0] - pts[j][0]), m = (j) => (j <= 0 || j >= n - 1 ? (j <= 0 ? sl(0) : sl(n - 2)) : (sl(j - 1) * sl(j) <= 0 ? 0 : (sl(j - 1) + sl(j)) / 2));
  const h = pts[i + 1][0] - pts[i][0], u = (T - pts[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pts[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * pts[i + 1][1] + (u3 - u2) * h * m(i + 1);
};
const L = (x, T) => hermite(sink, T) + (x - XB) * Math.tan((hermite(trim, T) * Math.PI) / 180);   // mực biển trong hệ toạ độ tàu tại x
const lev = C.map((c) => c.floor), samples = [], dt = 0.25;
for (let T = T0; T <= T1 + 1e-6; T += dt) {
  C.forEach((c, i) => {
    const xm = (c.x0 + c.x1) / 2, cap = Math.max(c.floor, L(xm, T));
    if (c.rate > 0.05) lev[i] += c.rate * dt;
    else if (c.rate > 0) lev[i] += c.rate * dt;
    [i - 1, i + 1].forEach((j) => {                                                    // tràn qua đỉnh vách ngăn từ khoang kề đã đầy hơn
      if (j < 0 || j >= C.length) return; const top = j < i ? c.top : C[j].top;
      if (lev[j] > top) lev[i] += Math.min(0.15, 0.1 * (lev[j] - top + 0.4)) * dt;
    });
    if (T > T0 + 0.1) lev[i] = Math.min(lev[i], cap);
  });
  for (let i = 1; i < C.length; i++) if (lev[i] > lev[i - 1] && C[i].rate === 0) lev[i] = Math.min(lev[i], lev[i - 1] + 0.001 + 0);
  if (Math.round((T - T0) / dt) % 8 === 0) samples.push(lev.map((v) => +v.toFixed(2)));
}
// khu đi bộ: nước dâng theo khoang tương ứng (ở phía mũi cho khu nằm xa mũi: MINH HOẠ, ghi proxy)
const zones = [
  { id: 'boiler', floor: -8.6, h: 8.2, comp: 'br4', proxy: true, note: { vi: 'Nước dâng theo khoang nồi hơi 4 (tràn qua vách ngăn khi mũi chúi xuống); mức theo mô phỏng minh hoạ.', en: 'Water rises with boiler room 4 (spilling over the bulkhead as the bow dips); level from an illustrative model.' } },
  { id: 'gates-3', floor: 3.4, h: 2.3, comp: 'h3', proxy: true, note: { vi: 'Minh hoạ: hành lang boong E ngập theo phía mũi (khu này thật ở giữa tàu).', en: 'Illustration: E-deck passage floods like the forward end (this area is actually amidships).' } },
  { id: 'general-3', floor: 6.4, h: 3, comp: 'br5', proxy: true, note: { vi: 'Minh hoạ: phòng chung hạng ba dâng nước theo phía mũi.', en: 'Illustration: third-class general room floods like the forward end.' } },
  { id: 'cabin-3', floor: 0.9, h: 2.3, comp: 'h3', proxy: false, note: { vi: 'Cabin hạng ba phía mũi, nước dâng sớm.', en: 'Forward third-class cabin; water rises early.' } },
  { id: 'dining-3', floor: 0.9, h: 2.4, comp: 'br5', proxy: true, note: { vi: 'Minh hoạ.', en: 'Illustration.' } },
  { id: 'engine', floor: -8.6, h: 8, comp: 'br1', proxy: false, note: { vi: 'Khoang máy ngập muộn.', en: 'Engine room floods late.' } },
  { id: 'cargo', floor: -4.4, h: 5, comp: 'h1', proxy: false, note: { vi: 'Hầm hàng phía mũi, thủng từ đầu.', en: 'Forward cargo hold, breached at once.' } }
];
const out = {
  _note: 'MINH HOẠ/ƯỚC TÍNH. Sinh bởi scripts/titanic/gen-flood.js. t = phút từ 00:00 14/4/1912 (giờ tàu). Góc chúi mũi (độ, mũi chìm dương), độ chìm trung bình (m, tại điểm xoay), mức nước từng khoang (m so với mực nước lúc nghỉ, hệ toạ độ tàu).',
  certainty: 'illustrative',
  refs: ['Garzke, Foecke, Matthias, Wood 1997 (SNAME) — mô phỏng ngập và gãy thân', 'Hackett & Bedford 1996 — vật liệu thân tàu', 'Biên bản điều tra Anh và Mỹ 1912 (UK-INQ, US-INQ) — thủng 5 khoang phía mũi, giờ tàu chìm'],
  sources: ['UK-INQ', 'US-INQ', 'NOAA'],
  pivotX: XB, trim, sink,
  breakup: { t: 1578, x: XB, note: { vi: 'Tàu gãy ở khoảng giữa ống khói 3 và 4. Việc tàu gãy khi còn nổi hay chỉ sau khi chìm sâu từng được tranh luận; khảo sát xác tàu 1985 cho thấy hai nửa cách nhau, và gãy khi còn trên mặt nước được đa số nghiên cứu chấp nhận.', en: 'The ship broke between funnels 3 and 4. Whether she broke at the surface was debated; the 1985 wreck survey shows two separate halves, and a surface break is the view most research supports.' }, certainty: 'disputed',
    bow: { ang: [[1578, 0], [1578.5, 9], [1579.3, 26]], drop: [[1578, 0], [1578.3, 2], [1579, 40], [1579.9, 150]], gap: [[1578, 0], [1578.6, 7]] },
    stern: { ang: [[1578, 22], [1578.5, 5.5], [1579, 30], [1579.7, 72], [1580.1, 92]], drop: [[1578, 0], [1579.3, 2], [1579.9, 12], [1580.9, 140]] } },
  funnel: { t0: 1574.5, t1: 1576.2, index: 0, note: { vi: 'Ống khói phía mũi đổ về mạn phải (nhân chứng kể; thời điểm ước tính).', en: 'The forward funnel fell to starboard (witness accounts; timing estimated).' } },
  power: { flicker: 1575.4, out: 1577 },
  compartments: C, step: 2, t0: T0, levels: samples, zones
};
fs.writeFileSync(path.join(__dirname, '../../landing/titanic/data/flood.json'), JSON.stringify(out) + '\n');
console.log('flood.json', samples.length, 'mẫu');
