// Kiểu người trên tàu: tên tệp mô hình và ba biến thể màu áo / tóc / da (hệ số nhân lên ảnh bề mặt) để một khu không có người sinh đôi.
import * as THREE from 'three';

// base = màu áo đã dựng (scripts/titanic/people/spec*.js); wear = ba màu áo mong muốn
const L = (file, base, wear) => ({ file, base, wear: wear || [base, base, base] });
export const LOOKS = {
  m: L('quy-ong', '#5b5450', ['#5b5450', '#4b3c2e', '#2e3444']), f: L('quy-ba', '#4c3a5c', ['#4c3a5c', '#28505a', '#6a2e38']),
  s: L('tho-lo', '#a39b8b', ['#a39b8b', '#8a8478', '#9a8468']), c: L('si-quan', '#252e4a'),
  m2: L('khach-hai-nam', '#6a5138', ['#6a5138', '#4e5050', '#3c4434']), f2: L('khach-hai-nu', '#cfc8b8', ['#cfc8b8', '#a9bccb', '#cbb0a4']),
  p3m: L('khach-ba-nam', '#5a5244', ['#5a5244', '#3e4046', '#6a4a34']), p3f: L('khach-ba-nu', '#6d5747', ['#6d5747', '#4e5a54', '#6e4040']),
  me: L('da-tiec-nam', '#1b1b22', ['#1b1b22', '#141416', '#1a2034']), fe: L('da-tiec-nu', '#7c2038', ['#7c2038', '#1f5a4c', '#b09466']),
  w: L('phuc-vu', '#e4e1d8'), k: L('dau-bep', '#e9e6dd'), sa: L('thuy-thu', '#1f2b4a'),
  bo: L('be-trai', '#4f4c46', ['#4f4c46', '#6a5236', '#2f3c56']), gi: L('be-gai', '#3e5a78', ['#3e5a78', '#8a3c3c', '#4e6a48'])
};
export const FEMALE = new Set(['f', 'f2', 'p3f', 'fe', 'gi']);
export const KIDS = new Set(['bo', 'gi']);
const HAIR = [[1, 1, 1], [0.42, 0.4, 0.42], [1.04, 0.95, 0.86]], SKIN = [[1, 1, 1], [1.07, 1.05, 1.05], [0.86, 0.82, 0.8]];
// [áo0, tóc0, da0, áo1, ...] cho uniform uVar[9]
export function variants(kind) {
  const look = LOOKS[kind], base = new THREE.Color(look.base), c = new THREE.Color(), out = [];
  look.wear.forEach((hex, i) => {
    c.set(hex);
    out.push(new THREE.Vector3(c.r / base.r, c.g / base.g, c.b / base.b), new THREE.Vector3(...HAIR[i]), new THREE.Vector3(...SKIN[i]));
  });
  return out;
}
