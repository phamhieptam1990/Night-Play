// SS Californian (Leyland Line) trong Đêm định mệnh: chỉ là ÁNH ĐÈN xa phía mạn trái-mũi (không dựng thân tàu), đúng cách nhân chứng Titanic kể: một đèn trắng cột
// buồm, thỉnh thoảng thêm đèn đỏ mạn trái, vài đèn boong thấp. Vị trí/khoảng cách CÒN TRANH CÃI (biên bản điều tra Anh ước 5-10 hải lý; ở đây vẽ gần hơn để nhìn thấy,
// không đúng tỉ lệ). Hiện từ ~00:10, mờ dần sau bình minh. Nguồn: UK-INQ (Boxhall, Stone, Gibson), US-INQ (Lord Mersey/ Senate report), ET.
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';

export const CAL = { x: 2400, y: 9, z: -650, t0: 1450, t1: 1475, t2: 1690, t3: 1760 };       // hiện lúc 00:10-00:35; mờ dần 03:30 -> 04:40
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function createCalifornian() {
  const g = new THREE.Group(), map = glowTexture(); g.name = 'californian';
  const lamp = (x, y, z, c, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, fog: false })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  const mast = lamp(0, 22, 0, '#fff2cf', 46), red = lamp(-30, 6, 14, '#ff4a3a', 22), deck = [lamp(-14, 5, 0, '#ffcf8a', 14), lamp(10, 5, 0, '#ffcf8a', 12), lamp(26, 8, 0, '#ffb870', 10)];
  g.position.set(CAL.x, CAL.y, CAL.z); g.visible = false;
  return { group: g, update(T, ts) {
    const a = ss(CAL.t0, CAL.t1, T) * (1 - ss(CAL.t2, CAL.t3, T)); g.visible = a > 0.01; if (!g.visible) return;
    const tw = 0.9 + 0.1 * Math.sin(ts * 3.1) * Math.sin(ts * 1.3 + 2);
    mast.material.opacity = a * tw;
    red.material.opacity = a * 0.55 * (0.7 + 0.3 * Math.sin(ts * 0.37));
    deck.forEach((d, i) => { d.material.opacity = a * 0.6 * (0.85 + 0.15 * Math.sin(ts * 2 + i)); });
  } };
}
