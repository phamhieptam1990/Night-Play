// Boong thuyền (ngoài trời, cao nhất): ván tếch dài ~140 m, 20 xuồng cứu sinh (16 xuồng gỗ + 4 xuồng gấp; số lẻ mạn phải, số chẵn mạn trái) trên cổ cần quay Welin, bốn ống khói (ống thứ tư là ống giả
// thông gió), thượng tầng (nhà sĩ quan, phòng Marconi, vòm kính cầu thang lớn, phòng tập), lan can, cờ. Cửa tới cầu thang lớn, phòng tập, đài chỉ huy, phòng thuyền trưởng, phòng Marconi
// (places.json).
// Dựng thủ tục; biển/trời do cảnh ngoài vẽ. opts.funnels: điểm xuất phát dưới chân ống khói số 3 nhìn ngước lên.
import { make3 } from './tt-int-kit3.js';
import { extra } from './tt-int-kit2.js';
import { deckKit } from './tt-int-deckkit.js';

const FY = 17.3,
  XA = -63,
  XB = 76,
  ZR = 11.9,
  FUN = [63.9, 26.8, -10.4, -47.2];
export function build(THREE, ctx, opts = {}) {
  const T = THREE,
    K = make3(T, ctx, 0, FY),
    M = K.mats,
    X = K.X,
    low = K.low,
    E = extra(T, K),
    D = deckKit(T, K),
    blk = [];
  const teak = E.M.teak.clone();
  teak.map = M.rep(E.M.teak.map, (ZR * 2) / 1.1, (XB - XA) / 1.1);
  const fl = K.mesh(new T.PlaneGeometry(ZR * 2 + 0.6, XB - XA), teak, (XA + XB) / 2, 0, 0, 0);
  fl.rotation.x = -Math.PI / 2;
  fl.rotation.z = Math.PI / 2;
  D.hullSides(XA - 4, XB + 1, ZR + 0.7, FY);
  // thượng tầng: tường sơn trắng + nóc + cửa sổ; cửa vào theo từng nơi
  const gl = [];
  const house = (x0, x1, z0, z1, h = 2.9, win = true) => {
    K.wall(x0, z0, x1, z0, h, M.plaster, 0, M.oak);
    K.wall(x0, z1, x1, z1, h, M.plaster, 0, M.oak);
    K.wall(x0, z0, x0, z1, h, M.plaster, 0, M.oak);
    K.wall(x1, z0, x1, z1, h, M.plaster, 0, M.oak);
    K.box(x1 - x0 + 0.3, 0.12, z1 - z0 + 0.3, D.m.white, (x0 + x1) / 2, h, (z0 + z1) / 2);
    blk.push([x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15]);
    if (win) for (let x = x0 + 1.6; x < x1 - 1; x += 2.2) [z0, z1].forEach((z) => gl.push([x, 1.75, z + (z === z0 ? -0.15 : 0.15), z === z0 ? Math.PI : 0]));
  };
  house(69, 76, -7.6, -5.4);
  house(69, 76, 5.4, 7.6);
  house(45.5, 55, -4.6, 4.6);
  house(31, 41, -7, 7, 2.9, false);
  house(6, 18, -7, 7);
  house(-27, -18, -6.5, 6.5, 2.9, false);
  house(-62, -56, -5, 5);
  FUN.forEach((fx, i) => {
    house(fx - 4.6, fx + 4.6, -4.2, 4.2, 3.0, false);
    D.funnel(fx, 0, 3.0, 35.7 - FY, i === 3);
    for (let k = -1; k <= 1; k += 2) gl.push([fx + k * 2.4, 1.7, 4.35, 0], [fx + k * 2.4, 1.7, -4.35, Math.PI]);
  });
  house(22.2, 31.4, -4.2, 4.2, 3.0, false);                                           // vỏ ống khói 2 liền với nhà cầu thang
  D.windows(gl);
  // vòm kính cầu thang lớn (sáng từ trong) + vòm cầu thang đuôi
  const dome = (cx, rx, rz, glass) => {
    const g = new T.SphereGeometry(1, low ? 14 : 24, 8, 0, 6.2832, 0, Math.PI / 2);
    g.scale(rx, 2.3, rz);
    const m = new T.Mesh(g, glass);
    m.position.set(cx, 3.0, 0);
    K.g.add(m);
    for (let i = 0; i < 7; i++) {
      const r = new T.Mesh(new T.TorusGeometry(1, 0.05, 4, 20, Math.PI), M.brass);
      r.scale.set(rx, 2.3, rz);
      r.position.set(cx, 3.0, 0);
      r.rotation.y = (i / 7) * Math.PI;
      K.g.add(r);
    }
    K.box(rx * 2 + 0.4, 0.25, rz * 2 + 0.4, D.m.white, cx, 2.95, 0);
  };
  const glass = new T.MeshStandardMaterial({ color: '#cfe6f2', transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0.2, depthWrite: false, side: T.DoubleSide, emissive: '#ffb060',
    emissiveIntensity: 0.1 });
  K.R.emissiveMats.push(glass);
  dome(36, 4.6, 5.4, glass);
  dome(-22.5, 3.6, 4.6, glass);
  // cửa
  K.door('cau-thang-lon', 'grand-staircase', 36, 0, 7.12, 0, 1);
  K.door('phong-gym', 'gym', 12, 0, 7.12, 0, 1);
  K.door('dai-chi-huy', 'boat-deck-bridge', XB + 0.3, 0, 0, -1, 0);
  K.door('phong-thuyen-truong', 'captain', 72.5, 0, -5.28, 0, 1);
  K.door('phong-marconi', 'marconi', 45.38, 0, 0, -1, 0);
  K.box(0.3, 3.2, 19.2, D.m.white, XB + 0.4, 0, 0);                                 // vách đuôi đài chỉ huy
  [-8, 8].forEach((z) => K.box(0.12, 1.1, 1.0, D.m.white, XB + 0.2, 0, z));
  blk.push([XB, -9.8, XB + 0.6, 9.8]);
  // lan can hai mạn + cuối boong
  D.rail(XA, -ZR, XB, -ZR);
  D.rail(XA, ZR, XB, ZR);
  D.rail(XA, -ZR, XA, ZR);
  D.flushRails();
  // 20 xuồng: số lẻ mạn phải (+z), số chẵn mạn trái; mỗi mạn 8 xuồng gỗ cách 15 m, hai xuồng gấp C/D ở boong, A/B trên nóc nhà sĩ quan
  const boats = [];
  for (let i = 0; i < 8; i++) {
    const x = 72 - i * 15;
    boats.push({ n: 2 * i + 1, x, z: 10.6, s: 1 }, { n: 2 * i + 2, x, z: -10.6, s: -1 });
  }
  boats.push({ n: 'A', x: 72.4, z: 6.5, s: 1, y: 3.0, col: 1 }, { n: 'B', x: 72.4, z: -6.5, s: -1, y: 3.0, col: 1 }, { n: 'C', x: 65.5, z: 8.7, s: 1, col: 1 }, { n: 'D', x: 65.5, z: -8.7,
    s: -1, col: 1 });
  blk.push(...D.boats(boats));
  // ghế dài gỗ dựa tường nhà, thông gió hình loa, phao tròn, đèn tường
  const bn = [];
  [[-7.6, 24], [-7.6, -2], [7.6, -2], [-7.6, -32], [7.6, -34]].forEach(([z, x]) => bn.push([x, 0, z > 0 ? 7.2 : -7.2, z > 0 ? Math.PI : 0, 1]));
  K.inst(K.benchGeo(2.8, 0.45, 0.45), M.pine, bn);
  const vent = K.merge([[new T.CylinderGeometry(0.22, 0.26, 1.2, 10), 0, 0.6, 0], [new T.CylinderGeometry(0.38, 0.2, 0.5, 10, 1, true), 0, 1.4, 0, 0, 0],
     [new T.SphereGeometry(0.22, 8, 5), 0, 1.8, 0]]);
  K.inst(vent, X.paintCream, [[-36, 0, 8.6, 0, 1], [-36, 0, -8.6, 0, 1], [49, 0, 7.4, 1, 1], [49, 0, -7.4, 2, 1], [-30, 0, 6.2, 0.5, 1], [-30, 0, -6.2, 0, 1]]);
  const dc = [];
  [[-30, 7.5], [-27.5, 7.5], [-25, 7.5], [3, 7.5], [5.4, 7.5], [-8, -7.4], [-10.4, -7.4], [26, -7.4], [28.4, -7.4],
     [30.8, -7.4]].forEach(([x, z]) => dc.push([x, 0, z, z > 0 ? -Math.PI / 2 : Math.PI / 2, 1]));
  E.deckChair(dc.slice(0, low ? 5 : 99));
  const lamps = [];
  [[69, 5.3], [69, -5.3], [36, 7.2], [12, 7.2], [46, 4.7], [46, -4.7], [-18, 6.6], [-18, -6.6], [-56, 5.1]].forEach(([x, z]) => lamps.push([x, 2.35, z]));
  K.inst(new T.SphereGeometry(0.11, 6, 5), M.bulb, lamps);
  K.inst(new T.CylinderGeometry(0.05, 0.06, 0.16, 6), M.brass, lamps.map(([x, y, z]) => [x, y + 0.1, z]));
  [[36, 5], [12, 5], [60, 9], [-14, 9]].forEach(([x, z]) => K.lamp(x, 3.2, z, 26, 20, 0));
  // cột cờ trên nóc nhà sĩ quan (cờ đuôi én đỏ của hãng) + hơi/khói ống khói 1-3
  K.cyl(0.05, 0.07, 5.5, 6, X.paintCream, 74, 3.0, 5.2);
  D.flag(74, 8.1, 5.2, 2.0, 0.8, '#b3242a');
  D.smoke(FUN.slice(0, 3).map((fx) => [fx, 35.7 - FY, 0]));
  K.people([[52, 0, 8.2, 3.4, 'f'], [51, 0, 8.4, 3.2, 'm'], [2, 0, -9, 0.3, 'm'], [-8, 0, 8.6, 1.2, 'f']].slice(0, low ? 2 : 4));
  K.figures([[73, 0, 1.5, 3.1], [20, 0, 9.2, 2]], 'c', X.crew);
  // cột ăng-ten vô tuyến Marconi: hai cột sắt đầu/cuối + hai dây ăng-ten song song kéo dọc boong, dây néo xuống lan can
  [[XB - 1, 4.8], [XA + 3, 4.8]].forEach(([mx, off]) => {
    K.cyl(0.12, 0.2, 21, 6, X.steelBlack, mx, 3.0, off - 4.8);
    K.cyl(0.04, 0.04, 8, 4, X.steelBlack, mx, 21, off - 4.8);
  });
  const aer = [];
  [-0.55, 0.55].forEach((dz) => aer.push(XB - 1, 28, dz, XA + 3, 26.5, dz));
  [-1, 1].forEach((s) => aer.push(XB - 1, 24, 0, XB - 7, 1.2, s * ZR * 0.9, XA + 3, 24, 0, XA + 9, 1.2, s * ZR * 0.9));
  const ag = new T.BufferGeometry();
  ag.setAttribute('position', new T.Float32BufferAttribute(aer, 3));
  K.g.add(new T.LineSegments(ag, new T.LineBasicMaterial({ color: 0x15161a })));
  K.walkAuto(XA + 0.7, -ZR + 0.7, XB - 0.4, ZR - 0.7, 0, 0.15, blk);
  if (opts.funnels) K.spawn(-3, 0, 0, Math.PI), (K.R.spawn.pitch = 1.0);
  else K.spawn(-4, 0, 8.2, 0), (K.R.spawn.pitch = 0.1);
  const night = { day: 0.03, dusk: 1.0, night: 2.2 },
    R = K.finish3({
      outdoor: true,
      hemiK: 1,
      onTod: (t) => {
        D.m.glow.emissiveIntensity = night[t] ?? 2;
        glass.emissiveIntensity = t === 'day' ? 0.08 : t === 'dusk' ? 0.5 : 0.9;
        D.smokeMat.color.set(t === 'night' ? '#222428' : '#4a4a4e');
        const sun = K.R.lights.find((l) => l.isDirectionalLight);
        if (sun) {
          if (t === 'dusk') sun.position.set(-70, 14, -30);
          else if (t === 'night') sun.position.set(40, 36, -26);
          else sun.position.set(-30, 50, 20);
        }
      }
    });
  return R;
}
