// Boong đuôi (poop deck): boong ngoài trời cao nhất ở đuôi, thu nhọn về phía đuôi; cột cờ đuôi với quốc kỳ thương thuyền (Red Ensign), cầu ụ tàu (docking bridge) với điện báo máy + la bàn dự phòng
// trên bốn trụ thép, hai tời neo (capstan), cọc bích, cột buồm sau, ghế dài, và vệt nước đuôi trắng phía sau. Nơi nhiều người tụ tập khi đuôi nhô cao lúc tàu chìm (places.json, ước tính).
// Dựng thủ tục; biển/trời do cảnh ngoài vẽ.
import { make3 } from './tt-int-kit3.js';
import { deckKit } from './tt-int-deckkit.js';

const OX = 0,
  FY = 13.0,
  XF = -104,
  XE = -133,
  HW = 10.4;
const hwAt = (x) => HW * Math.sqrt(Math.max(0.0, 1 - Math.pow(Math.min(1, (XF - x) / (XF - XE - 0.4)), 2.6)));
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, OX, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    D = deckKit(T, K),
    blk = [];
  // sàn thu nhọn (ShapeGeometry) lát ván thông
  const sh = new T.Shape(),
    N = 24,
    xs = [];
  for (let i = 0; i <= N; i++) xs.push(XF - ((XF - XE - 0.4) * i) / N);
  sh.moveTo(XF, -HW);
  xs.forEach((x) => sh.lineTo(x, -hwAt(x)));
  [...xs].reverse().forEach((x) => sh.lineTo(x, hwAt(x)));
  sh.lineTo(XF, HW);
  sh.closePath();
  const dm = M.pine.clone();
  dm.map = M.rep(M.pine.map, 0.6, 0.6);
  dm.color.set('#b99c6e');
  const deck = new T.Mesh(new T.ShapeGeometry(sh), dm);
  deck.rotation.x = -Math.PI / 2;
  deck.scale.y = -1;
  K.g.add(deck);
  // mạn tàu: lan can theo đường viền; dưới boong là thân tàu đen
  for (let i = 0; i < N; i++) {
    D.rail(xs[i], -hwAt(xs[i]), xs[i + 1], -hwAt(xs[i + 1]), 1.08, 1.5);
    D.rail(xs[i], hwAt(xs[i]), xs[i + 1], hwAt(xs[i + 1]), 1.08, 1.5);
  }
  D.rail(XE + 0.4, -hwAt(XE + 0.4 + 0.0001), XE + 0.4, hwAt(XE + 0.4 + 0.0001), 1.08, 1.0);
  D.flushRails();
  for (let i = 0; i < N; i++) {
    const a = xs[i], b = xs[i + 1];
    [-1, 1].forEach((s) => {
      const L = Math.hypot(b - a, hwAt(b) - hwAt(a)),
        ang = Math.atan2(-(s * (hwAt(b) - hwAt(a))), b - a),
        cx = (a + b) / 2,
        cz = (s * (hwAt(a) + hwAt(b))) / 2;
      K.box(L + 0.05, FY + 0.6, 0.1, D.m.hullBlk, cx, -FY, cz + s * 0.12, ang);
      K.box(L + 0.05, 0.14, 0.18, D.m.white, cx, -0.06, cz + s * 0.12, ang);
    });
  }
  // tời neo (capstan) hai bên, cọc bích hai cặp, ống luồn cáp
  [-1, 1].forEach((s) => {
    const x = -118,
      z = s * 4.6;
    K.cyl(0.9, 1.0, 0.45, 20, X.cast, x, 0, z);
    K.cyl(0.55, 0.62, 1.2, 18, X.castLight, x, 0.45, z);
    K.cyl(0.78, 0.78, 0.1, 18, M.brass, x, 1.6, z);
    blk.push([x - 1.0, z - 1.0, x + 1.0, z + 1.0]);
  });
  const bt = [];
  for (let i = 0; i < 6; i++) bt.push([-111 - i * 3.6, 0, (i % 2 ? 1 : -1) * (hwAt(-111 - i * 3.6) - 1.1), 0, 1]);
  bt.push([-129.6, 0, 0.0, Math.PI / 2, 1.2]);
  K.inst(K.merge([[new T.CylinderGeometry(0.17, 0.22, 0.75, 10), -0.28, 0.37, 0], [new T.CylinderGeometry(0.17, 0.22, 0.75, 10), 0.28, 0.37, 0],
     [new T.BoxGeometry(1.0, 0.12, 0.5), 0, 0.04, 0]]), X.steelBlack, bt);
  // cột cờ đuôi + quốc kỳ thương thuyền
  K.cyl(0.07, 0.1, 7.2, 8, M.pine, -131.4, 0, 0);
  K.mesh(new T.SphereGeometry(0.12, 8, 6), M.brass, -131.4, 7.3, 0);
  D.flag(-131.3, 6.5, 0.0, 3.0, 1.5, '#ffffff', true);
  // cầu ụ tàu: sàn trên bốn trụ thép + lan can, điện báo máy đồng, la bàn dự phòng, bánh lái tay
  const BX = -123.5,
    BY = 2.5;
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => K.cyl(0.1, 0.12, BY, 8, X.steelBlack, BX + sx * 2.1, 0, sz * 3.3)));
  K.box(5.0, 0.18, 7.2, M.pine, BX, BY, 0);
  blk.push([BX - 2.6, -3.9, BX + 2.6, 3.9]);
  D.rail(BX - 2.5, -3.5, BX + 2.5, -3.5, 1.0, 1.25, BY + 0.18);
  D.rail(BX - 2.5, 3.5, BX + 2.5, 3.5, 1.0, 1.25, BY + 0.18);
  D.rail(BX - 2.5, -3.5, BX - 2.5, 3.5, 1.0, 1.25, BY + 0.18);
  D.rail(BX + 2.5, -3.5, BX + 2.5, 3.5, 1.0, 1.25, BY + 0.18);
  D.flushRails();
  K.cyl(0.16, 0.2, 1.05, 12, M.brass, BX + 0.4, BY + 0.18, 0.0);
  K.mesh(new T.SphereGeometry(0.3, 12, 8), M.brass, BX + 0.4, BY + 1.35, 0);
  K.cyl(0.1, 0.14, 1.0, 10, X.steelBlack, BX - 0.8, BY + 0.18, 1.6);
  K.mesh(new T.SphereGeometry(0.22, 10, 8), M.glass, BX - 0.8, BY + 1.35, 1.6);
  // cột buồm sau (ở mép trước boong đuôi) + dây néo + cửa xuống boong giếng
  K.cyl(0.4, 0.46, 20, 16, X.paintCream, -106.4, 0, 0);
  const ln = [];
  [-1, 1].forEach((s) => [0, 1].forEach((k) => ln.push(-106.4, 19, 0, -106.4 - 6 - k * 5, 0.9, s * (7 + k * 2.4))));
  const lg = new T.BufferGeometry();
  lg.setAttribute('position', new T.Float32BufferAttribute(ln, 3));
  K.g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x1a1a1c })));
  blk.push([-107, -0.6, -105.8, 0.6]);
  K.door('xuong-gieng', 'well-deck', XF + 0.15, 0, 4.0, 1, 0);
  K.box(0.3, 3.0, 1.8, X.paintCream, XF - 0.05, 0, 4.0);
  K.door('xuong-gieng2', 'well-deck', XF + 0.15, 0, -4.0, 1, 0);
  K.box(0.3, 3.0, 1.8, X.paintCream, XF - 0.05, 0, -4.0);
  // ghế dài, hòm gỗ, hành khách hạng ba, vệt nước đuôi
  const bn = [];
  [-109, -114, -121, -126].forEach((x) => [-1, 1].forEach((sg) => bn.push([x, 0, sg * (hwAt(x) - 1.1), sg > 0 ? Math.PI : 0, 1])));
  K.inst(K.benchGeo(2.6, 0.45, 0.45), M.pine, bn);
  K.box(1.1, 0.8, 0.9, X.crate, -112, 0, 2.2);
  K.box(0.9, 0.6, 0.9, X.crate, -112.8, 0, -3.0);
  [[-114, 3.3], [-114, -3.3], [-128, 0]].forEach(([x, z]) => {
    K.cyl(0.04, 0.05, 2.5, 6, X.steelBlack, x, 0, z);
    K.mesh(new T.SphereGeometry(0.13, 8, 6), M.bulb, x, 2.6, z);
  });
  K.figures([[-110, 0, 6.2, 3.5], [-113.5, 0, -6.4, 0.5], [-126.5, 0, 6.1, 2.2], [-124, 0, -5.5, 4.4]].slice(0, low ? 2 : 4), 'p', M.person);
  K.figures([[-130, 0, 2.0, 0.3]], 'c', X.crew);
  [[-114, 3.3], [-114, -3.3], [-128, 0]].forEach(([x, z]) => K.lamp(x, 2.9, z, 22, 18, 0));
  D.wake(XE + 1.5, -FY + 0.12, 220, 7, 42);
  const out = [];
  for (let i = 0; i < N; i++) {
    const w = Math.max(0.3, hwAt(xs[i + 1]) - 0.75);
    out.push([xs[i + 1], w, xs[i], 20], [xs[i + 1], -20, xs[i], -w]);
  }
  K.walkAuto(XE + 1.2, -HW + 0.8, XF - 0.2, HW - 0.8, 0, 0.15, [...blk, ...out]);
  K.spawn(-109, 0, 0, Math.PI);
  K.R.spawn.pitch = 0.02;
  return K.finish3({
    outdoor: true,
    onTod: (t) => {
      D.wakeMat.opacity = t === 'day' ? 0.85 : t === 'dusk' ? 0.6 : 0.35;
      const sun = K.R.lights.find((l) => l.isDirectionalLight);
      if (sun) sun.position.set(...(t === 'dusk' ? [30, 12, -40] : t === 'night' ? [40, 36, -26] : [-30, 50, 20]));
    }
  });
}
