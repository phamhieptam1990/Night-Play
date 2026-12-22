// Chân vịt và bánh lái: dưới nước không đi bộ được nên dựng cảnh ụ khô (Thompson Graving Dock, Belfast) nơi chân vịt được lắp: đuôi tàu nằm trên các khối đỡ ky, thân dưới sơn đỏ, hai chân
// vịt cánh ngoài 3 lá
// (~7,2 m), chân vịt giữa 4 lá (~5 m), bánh lái lớn sau trụ lái, giá chống gỗ hai bên, bậc đá hai thành ụ và đèn làm việc. Thân tàu dựng bằng mặt cắt tham số (thủ tục, không tài sản phim).
import { make3 } from './tt-int-kit3.js';
import { deckKit } from './tt-int-deckkit.js';

const KEEL = 2.6,
  WL = KEEL + 10.5,
  TOP = WL + 13,
  FY = -WL;
const beam = (x) => 14.1 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, -95 - x) / 39.5, 2.2)), 0.55) + 0.25;
export function build(THREE, ctx) {
  const T = THREE,
    K = make3(T, ctx, 0, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    D = deckKit(T, K),
    blk = [],
    S = (o) => new T.MeshStandardMaterial(o);
  const stone = S({ color: '#6d6a63', roughness: 0.9, map: M.rep(M.plaster.map, 8, 4) });
  const conc = S({ color: '#55534e', roughness: 0.6, map: M.rep(M.plaster.map, 14, 8) });
  const flr = K.mesh(new T.PlaneGeometry(110, 40), conc, -85, 0, 0);
  flr.rotation.x = -Math.PI / 2;
  [-1, 1].forEach((s) =>
    [0, 1, 2].forEach((k) => {
      const zi = 19 + 3 * k;
      K.box(110, 4.8 * (k + 1), 40 - zi, stone, -85, 0, s * (zi + (40 - zi) / 2));
    })
  );
  K.box(2, 22, 50, stone, -157, 0, 0);
  // thân tàu: mặt cắt theo x (nz lát) và t (ky -> boong); dưới mặt nước sơn đỏ, trên đen
  const NX = low ? 22 : 40,
    NT = 12,
    pos = [],
    col = [],
    idx = [],
    cr = new T.Color('#74291f'),
    cb = new T.Color('#14161a');
  const xs = [];
  for (let i = 0; i <= NX; i++) xs.push(-134.3 + (i / NX) * 104.3);
  [-1, 1].forEach((s, si) => {
    const base = pos.length / 3;
    xs.forEach((x) => {
      for (let j = 0; j <= NT; j++) {
        const t = j / NT,
          y = KEEL + t * (TOP - KEEL),
          tt = Math.min(1, t / 0.38),
          f = Math.sqrt(1 - Math.pow(1 - tt, 2)),
          cut = Math.max(0, Math.min(1, 1 - (-108 - x) / (30 + 70 * t))),
          z = s * beam(x) * f * (x > -108 ? 1 : 0.18 + 0.82 * cut) * (t > 0.38 ? 1 : 1);
        pos.push(x, y + (x < -118 ? ((-118 - x) / 16) * (1 - t) * 3.2 : 0), z);
        (y < WL + 0.4 ? cr : cb).toArray(col, col.length);
      }
    });
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NT; j++) {
        const a = base + i * (NT + 1) + j,
          b = a + 1,
          c = a + NT + 1,
          d = c + 1;
        if (si) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
  });
  const hg = new T.BufferGeometry();
  hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  hg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  hg.setIndex(idx);
  hg.computeVertexNormals();
  K.g.add(new T.Mesh(hg, S({ vertexColors: true, roughness: 0.62, metalness: 0.1, side: T.DoubleSide })));
  K.box(0.45, TOP - KEEL - 4, 0.5, X.steelBlack, -133.2, KEEL + 0.3, 0);                // trụ lái
  // bánh lái (blade lớn) sau trụ lái
  const rudder = K.box(4.6, 15, 0.55, X.steelBlack, -136.0, KEEL + 0.2, 0);
  rudder.rotation.z = 0;
  blk.push([-138.5, -1.0, -131.5, 1.0]);
  // chân vịt: hub + lá xoắn (PlaneGeometry biến dạng: dây cung theo z, xoắn quanh bán kính y) quanh trục x
  const bronze = S({ color: '#c9973c', roughness: 0.3, metalness: 0.45, emissive: '#2a1a06', emissiveIntensity: 0.35, side: T.DoubleSide });
  const blade = (R, root, ch) => {
    const g = new T.PlaneGeometry(1, 1, 3, 8),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        tt = p.getY(i) + 0.5,
        r = root + tt * (R - root),
        w = ch * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, tt * 0.92 + 0.08))),
        a = 1.15 - 0.85 * tt,
        c = (u - 0.5) * w + tt * 0.25;
      p.setXYZ(i, c * Math.sin(a) * -1 + 0, r, c * Math.cos(a));
    }
    g.computeVertexNormals();
    return g;
  };
  const prop = (x, y, z, R, n, ch) => {
    const gp = new T.Group();
    gp.position.set(x, y, z);
    K.g.add(gp);
    const hub = new T.Mesh(new T.CylinderGeometry(R * 0.11, R * 0.15, R * 0.5, 14), bronze);
    hub.rotation.z = Math.PI / 2;
    gp.add(hub);
    const cap = new T.Mesh(new T.SphereGeometry(R * 0.11, 10, 8), bronze);
    cap.position.x = -R * 0.25;
    gp.add(cap);
    const bg = blade(R, R * 0.12, ch);
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(bg, bronze);
      m.rotation.x = (i / n) * Math.PI * 2 + 0.3;
      gp.add(m);
    }
    return gp;
  };
  prop(-123.4, 7.4, -10.7, 3.6, 3, 2.5);
  prop(-123.4, 7.4, 10.7, 3.6, 3, 2.5);
  prop(-129.8, 5.6, 0, 2.5, 4, 1.7);
  // trục + giá chữ A (cánh ngoài): thanh thép xiên về thân tàu; trục giữa ló qua trụ lái
  [-1, 1].forEach((s) => {
    K.pipe([-116, 8.4, s * 6.5], [-123.2, 7.4, s * 10.6], 0.32, X.steelBlack, 10);
    K.pipe([-118.5, 12.4, s * 8.6], [-122.6, 7.6, s * 10.6], 0.22, X.steelBlack, 8);
    K.pipe([-122.4, 5.0, s * 8.2], [-123.2, 7.2, s * 10.6], 0.22, X.steelBlack, 8);
  });
  K.pipe([-120, 5.7, 0], [-129.4, 5.6, 0], 0.3, X.steelBlack, 10);
  // khối đỡ ky (gỗ sồi) + giá chống hai bên; khoảng hở giữa khối cho phép luồn qua dưới ky
  const kb = [];
  for (let x = -131; x < -62; x += 3.4) kb.push([x, 0, 0, 0, 1]);
  K.inst(new T.BoxGeometry(1.6, KEEL, 1.1).translate(0, KEEL / 2, 0), M.oak, kb);
  const sh = [];
  for (let x = -128; x < -96; x += 4) [-1, 1].forEach((s) => sh.push([x, s]));
  sh.forEach(([x, s]) => K.pipe([x, 4.8, s * 19], [x + 0.6, 16, s * 12.2], 0.2, M.oak, 6));
  // giàn giáo gỗ + ván + thang cạnh chân vịt cánh phải, đèn công trường, thợ
  K.box(6, 0.18, 2.6, M.pine, -123.4, 3.0, 14.4);
  [[-126, 11.8], [-121, 11.8], [-126, 15.4], [-121, 15.4]].forEach(([x, z]) => K.cyl(0.07, 0.07, 3.2, 6, M.oak, x, 0, z));
  K.pipe([-125.2, 0, 16.9], [-125.2, 3.3, 15.5], 0.05, M.oak, 5);
  [[-114, 5, 15], [-128, 5, -15], [-122, 4, 0]].forEach(([x, y, z]) => {
    K.cyl(0.05, 0.05, y, 6, X.steelBlack, x, 0, z);
    K.mesh(new T.SphereGeometry(0.17, 8, 6), M.bulb, x, y + 0.1, z);
    K.lamp(x, y, z, 46, 24, 0);
  });
  K.figures([[-120, 0, 12.8, 3.3], [-124.6, 0, 14.5, 1.2], [-112, 0, -9, 0.4]], 's', X.stoker);
  blk.push([-126.1, 11.7, -120.9, 15.5]);
  K.walkAuto(-150, -16.5, -62, 16.5, 0, 0.15, blk);
  K.spawn(-141, 0, 13.5, 0.55);
  K.R.spawn.pitch = 0.18;
  return K.finish3({
    outdoor: true,
    hemiK: 1.2,
    onTod: (t) => {
      const sun = K.R.lights.find((l) => l.isDirectionalLight);
      if (sun) sun.position.set(...(t === 'dusk' ? [-40, 22, -40] : t === 'night' ? [40, 36, -26] : [-60, 60, 30]));
    }
  });
}
