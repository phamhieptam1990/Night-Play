// Bảng 28 thiên thể 3D (id theo hợp đồng). size/dist/orbitR là đơn vị cảnh (nén, không đúng tỉ lệ thật); period = giây/vòng quỹ đạo; spin = rad/giây.
import { AU, distLog } from './vt-ephem.js';

const P = (id, name, tex, size, period, tilt, spin, extra = {}) => ({ id, name, kind: 'planet', tex, size, dist: distLog(AU[id]), period, tilt, spin, ...extra });
export const SUN_SIZE = 3.6;
export const BODIES = [
  { id: 'mat-troi', name: 'Mặt Trời', kind: 'sun', size: SUN_SIZE, spin: 0.01 },
  P('sao-thuy', 'Sao Thủy', 'mercury', 0.55, 38, 0.03, 0.02, { bump: 2.2, grade: 'neutral' }),
  P('sao-kim', 'Sao Kim', 'venus', 0.95, 55, 177, 0.015, { tint: 0xffe2a0, grade: 'sao-kim' }),
  P('trai-dat', 'Trái Đất', 'earth', 1.0, 75, 23.4, 0.07, { earth: true, grade: 'neutral', land: false }),
  P('sao-hoa', 'Sao Hỏa', 'mars', 0.75, 100, 25.2, 0.065, { bump: 2.4, land: true, grade: 'sao-hoa' }),
  P('sao-moc', 'Sao Mộc', 'jupiter', 2.5, 170, 3.1, 0.12, { flow: true }),
  P('sao-tho', 'Sao Thổ', 'saturn', 2.1, 230, 26.7, 0.1, { ring: [1.3, 2.35] }),
  P('sao-thien-vuong', 'Sao Thiên Vương', 'uranus', 1.5, 290, 97.8, 0.07, { grade: 'sao-thien-vuong' }),
  P('sao-hai-vuong', 'Sao Hải Vương', 'neptune', 1.5, 340, 28.3, 0.08, { grade: 'sao-hai-vuong' }),
  P('sao-diem-vuong', 'Sao Diêm Vương', null, 0.4, 420, 122, 0.03, { minor: 'pluto', atm: null }),
  { id: 'mat-trang', name: 'Mặt Trăng', kind: 'moon', parent: 'trai-dat', tex: 'moon', size: 0.27, orbitR: 2.5, period: 26, tilt: 1.5, spin: 0.24, bump: 2.4, lock: true },
  { id: 'io', name: 'Io', kind: 'moon', parent: 'sao-moc', minor: 'io', size: 0.3, orbitR: 4.1, period: 15, tilt: 0, spin: 0.42, lock: true },
  { id: 'europa', name: 'Europa', kind: 'moon', parent: 'sao-moc', minor: 'europa', size: 0.26, orbitR: 5.3, period: 27, tilt: 0, spin: 0.23, lock: true },
  { id: 'titan', name: 'Titan', kind: 'moon', parent: 'sao-tho', minor: 'titan', size: 0.42, orbitR: 7.6, period: 48, tilt: 0, spin: 0.13, lock: true, atmKey: 'titan' },
  { id: 'ganymede', name: 'Ganymede', kind: 'moon', parent: 'sao-moc', minor: 'ganymede', size: 0.36, orbitR: 6.7, period: 54, tilt: 0, spin: 0.2, lock: true },
  { id: 'callisto', name: 'Callisto', kind: 'moon', parent: 'sao-moc', minor: 'callisto', size: 0.33, orbitR: 8.4, period: 125, tilt: 0, spin: 0.15, lock: true },
  { id: 'enceladus', name: 'Enceladus', kind: 'moon', parent: 'sao-tho', minor: 'enceladus', size: 0.14, orbitR: 5.8, period: 22, tilt: 0, spin: 0.3, lock: true },
  { id: 'triton', name: 'Triton', kind: 'moon', parent: 'sao-hai-vuong', minor: 'triton', size: 0.24, orbitR: 3.5, period: -42, tilt: 0, spin: 0.2, lock: true },
  { id: 'charon', name: 'Charon', kind: 'moon', parent: 'sao-diem-vuong', minor: 'charon', size: 0.2, orbitR: 1.0, period: 24, tilt: 0, spin: 0.2, lock: true },
  { id: 'phobos', name: 'Phobos', kind: 'moon', parent: 'sao-hoa', rock: { seed: 21, k: 0.05, squash: 0.82, color: 0x7d6e63, stretch: [1.25, 1, 1] }, size: 0.1, orbitR: 1.4, period: 60, tilt: 0, spin: 0.3, lock: true },
  { id: 'deimos', name: 'Deimos', kind: 'moon', parent: 'sao-hoa', rock: { seed: 5, k: 0.04, squash: 0.88, color: 0x9a8672, stretch: [1.2, 1, 1] }, size: 0.08, orbitR: 2.1, period: 220, tilt: 0, spin: 0.2, lock: true },
  { id: 'ceres', name: 'Ceres', kind: 'asteroid', rock: { seed: 3, k: 0.05, squash: 0.97, color: 0x8d8780 }, size: 0.3, dist: 24.3, period: 165, tilt: 4, spin: 0.35 },
  { id: 'vesta', name: 'Vesta', kind: 'asteroid', rock: { seed: 8, k: 0.16, squash: 0.85, color: 0x9c968c }, size: 0.26, dist: 23.5, period: 150, tilt: 29, spin: 0.5 },
  { id: 'bennu', name: 'Bennu', kind: 'asteroid', rock: { seed: 12, k: 0.1, squash: 1, color: 0x4a4540, top: true }, size: 0.1, dist: 25.4, period: 175, tilt: 178, spin: 0.9 },
  P('eris', 'Eris', null, 0.42, 560, 44, 0.05, { minor: 'eris', atm: null, dist: 57.5 }),
  P('haumea', 'Haumea', null, 0.25, 480, 28, 0.5, { minor: 'haumea', atm: null, dist: 52, stretch: [1.6, 0.8, 1] }),
  P('makemake', 'Makemake', null, 0.33, 520, 29, 0.06, { minor: 'makemake', atm: null, dist: 54.8 }),
  { id: 'sao-choi-67p', name: 'Sao chổi 67P', kind: 'asteroid', rock: { seed: 4, k: 0.06, squash: 0.95, color: 0x8a8076, duck: true }, size: 0.16, dist: 28.4, period: 190, tilt: 52, spin: 0.7 },
];
export const BELT = { rIn: distLog(2.2), rOut: distLog(3.2), count: 1400 };
