// W0b: texture/vật liệu cho 3 khu (phòng ăn, hút thuốc, Café) — tex4 = phòng ăn + dùng chung (tường, trần cuộn có bump, cảnh ngoài cửa sổ);
// tex5 = hút thuốc; tex6 = Café. mats4(THREE) trả vật liệu của cả ba (có cache).
import { cv, rng, scroll, noise, tex } from './tt-int-tex4-util.js';
import { makers5, mats5 } from './tt-int-tex5.js';
import { makers6, mats6 } from './tt-int-tex6.js';

const CACHE = new Map();
// họa tiết trần cuộn: mode 0 = màu, mode 1 = bản bump (trắng = nổi)
function ceilDraw(g, mode) {
  const bg = mode ? '#5a5a5a' : '#ece8de',
    hi = mode ? '#ffffff' : '#fbf9f2',
    sh = mode ? '#000000' : 'rgba(70,62,50,0.55)';
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);
  const stroke = (fn, k = 1) => {
    g.save();
    g.translate(3.5, 3.5);
    fn(sh, 6 * k);
    g.restore();
    fn(hi, 5.5 * k);
  };
  const frame = (col, w) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.strokeRect(14, 14, 484, 484);
    g.strokeRect(28, 28, 456, 456);
    g.beginPath();
    g.moveTo(256, 60);
    g.lineTo(452, 256);
    g.lineTo(256, 452);
    g.lineTo(60, 256);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.arc(256, 256, 70, 0, 6.283);
    g.moveTo(352, 256);
    g.arc(256, 256, 96, 0, 6.283);
    g.stroke();
  };
  stroke(frame, 1.2);
  for (const [x, y, rot] of [[110, 110, 0.8], [402, 110, 2.4], [402, 402, 3.9], [110, 402, 5.5], [256, 46, 0], [256, 466, 3.14], [46, 256, 4.7], [466, 256, 1.57]])
    stroke((col, w) => scroll(g, x, y, 1.5, rot, col, w), 1.3);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.283;
    stroke((col, w) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(256 + Math.cos(a) * 83, 256 + Math.sin(a) * 83, w * 0.55, 0, 6.283);
      g.fill();
    });
  }
}
const makers = {
  wallWhite(THREE) {
    const [c, g] = cv(128, 128),
      r = rng(3);
    g.fillStyle = '#ece8de';
    g.fillRect(0, 0, 128, 128);
    noise(g, 128, 128, r, 0.05, 300);
    return tex(THREE, c, { rep: 1 });
  },
  ceilOrn(THREE) {
    const [c, g] = cv(512, 512);
    ceilDraw(g, 0);
    noise(g, 512, 512, rng(5), 0.04, 700);
    return tex(THREE, c, { rep: 1, an: 4 });
  },
  ceilBump(THREE) {
    const [c, g] = cv(512, 512);
    ceilDraw(g, 1);
    return tex(THREE, c, { rep: 1, an: 4, lin: 1 });
  },
  linoDark(THREE) {
    // linoleum hoạ tiết tối: ô vuông chéo + vòng, xám nâu
    const [c, g] = cv(256, 256),
      r = rng(9);
    g.fillStyle = '#4a453d';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * 64,
          y = j * 64;
        g.strokeStyle = (i + j) % 2 ? '#7a7366' : '#625b50';
        g.lineWidth = 3;
        g.strokeRect(x + 4, y + 4, 56, 56);
        g.beginPath();
        g.moveTo(x + 4, y + 32);
        g.lineTo(x + 32, y + 4);
        g.lineTo(x + 60, y + 32);
        g.lineTo(x + 32, y + 60);
        g.closePath();
        g.stroke();
        g.fillStyle = '#9a9080';
        g.fillRect(x + 28, y + 28, 8, 8);
      }
    noise(g, 256, 256, r, 0.12, 700);
    return tex(THREE, c, { rep: 1, an: 4 });
  },
  archLead(THREE) {
    // cửa sổ vòm kính chì: nền thạch cao, ô vòm kính nhạt màu hổ phách/xanh lục (alpha thấp, thấy sáng phía sau) + lưới chì đậm
    const [c, g] = cv(256, 384),
      r = rng(41);
    g.fillStyle = '#efebe0';
    g.fillRect(0, 0, 256, 384);
    g.strokeStyle = '#8f8878';
    g.lineWidth = 6;
    g.beginPath();
    g.rect(14, 128, 228, 242);
    g.arc(128, 128, 114, Math.PI, 0);
    g.stroke();
    g.save();
    g.beginPath();
    g.rect(20, 128, 216, 236);
    g.arc(128, 128, 108, Math.PI, 0);
    g.clip();
    g.clearRect(0, 0, 256, 384);
    const pal = ['rgba(240,214,140,0.35)', 'rgba(205,222,170,0.32)', 'rgba(255,240,190,0.25)'];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 5; x++) {
        g.fillStyle = pal[(r() * 3) | 0];
        g.fillRect(20 + x * 43.2, 20 + y * 43.5, 44, 44);
      }
    g.strokeStyle = 'rgba(30,26,20,0.92)';
    g.lineWidth = 3;
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.moveTo(20 + i * 43.2, 0);
      g.lineTo(20 + i * 43.2, 384);
      g.stroke();
    }
    for (let j = 0; j < 9; j++) {
      g.beginPath();
      g.moveTo(0, 20 + j * 43.5);
      g.lineTo(256, 20 + j * 43.5);
      g.stroke();
    }
    g.beginPath();
    g.arc(128, 128, 62, Math.PI, 0);
    g.moveTo(128, 66);
    g.lineTo(128, 128);
    g.stroke();
    g.restore();
    return tex(THREE, c);
  },
  seaView(THREE) {
    // cảnh ngoài cửa sổ ban ngày: trời xanh nhạt + mây mỏng, chân trời, biển xanh có ánh nắng lấp lánh
    const [c, g] = cv(512, 256),
      r = rng(51);
    const sk = g.createLinearGradient(0, 0, 0, 140);
    sk.addColorStop(0, '#8fbce6');
    sk.addColorStop(1, '#eaf3fa');
    g.fillStyle = sk;
    g.fillRect(0, 0, 512, 140);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.3})`;
      g.beginPath();
      g.ellipse(r() * 512, 20 + r() * 90, 40 + r() * 70, 6 + r() * 8, 0, 0, 6.283);
      g.fill();
    }
    const sea = g.createLinearGradient(0, 140, 0, 256);
    sea.addColorStop(0, '#6c98b8');
    sea.addColorStop(1, '#2d5878');
    g.fillStyle = sea;
    g.fillRect(0, 140, 512, 116);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.45})`;
      const y = 142 + r() * r() * 110;
      g.fillRect(r() * 512, y, 6 + r() * 26 * ((y - 140) / 40 + 0.3), 1 + (y - 140) / 60);
    }
    return tex(THREE, c);
  },
  studLeather(THREE) {
    // da ghế phòng ăn: nâu ấm sáng + viền đinh tán đồng (hàng đinh sát mép) + đường may chìm
    const [c, g] = cv(128, 128),
      r = rng(61);
    g.fillStyle = '#5d4330';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,230,190'},${r() * 0.07})`;
      g.fillRect(r() * 128, r() * 128, 2, 1);
    }
    g.strokeStyle = 'rgba(40,24,10,0.55)';
    g.lineWidth = 2;
    g.strokeRect(14, 14, 100, 100);
    const stud = (x, y) => {
      g.fillStyle = 'rgba(30,18,8,0.55)';
      g.beginPath();
      g.arc(x + 1, y + 1.2, 3.3, 0, 6.283);
      g.fill();
      g.fillStyle = '#e2bd6a';
      g.beginPath();
      g.arc(x, y, 3, 0, 6.283);
      g.fill();
      g.fillStyle = '#fff3c4';
      g.fillRect(x - 1.2, y - 1.4, 1.6, 1.6);
    };
    for (let i = 0; i < 13; i++) {
      const p = 8 + i * 9.5;
      stud(p, 7);
      stud(p, 121);
      stud(7, p);
      stud(121, p);
    }
    return tex(THREE, c, { an: 4 });
  },
  carvedOak(THREE) {
    // vách sồi chạm khắc cuối phòng ăn: 2 ô vòm lõm mỗi tile, cuộn hoa văn sáng, đai gờ trên + chân vách (tile 4 m x 3,2 m)
    const [c, g] = cv(512, 512),
      r = rng(71);
    g.fillStyle = '#5f3e22';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '30,14,4' : '150,100,56'},${0.06 + r() * 0.14})`;
      g.fillRect(r() * 512, 0, 1 + r() * 2, 300 + r() * 212);
    }
    const col = 'rgba(214,170,106,0.85)';
    [0, 256].forEach((ox) => {
      g.fillStyle = '#3d2412';
      g.beginPath();
      g.rect(ox + 22, 150, 212, 250);
      g.arc(ox + 128, 150, 106, Math.PI, 0);
      g.fill();
      g.strokeStyle = '#2a170a';
      g.lineWidth = 6;
      g.stroke();
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.strokeRect(ox + 36, 164, 184, 222);
      for (const y of [190, 250, 310, 360]) {
        scroll(g, ox + 84, y, 0.8, 0.3, col, 2.4);
        scroll(g, ox + 172, y, 0.8, 2.84, col, 2.4);
      }
      g.beginPath();
      g.arc(ox + 128, 110, 20, 0, 6.283);
      g.stroke();
      g.fillStyle = col;
      for (let k = 0; k < 8; k++) g.fillRect(ox + 128 + Math.cos(k * 0.785) * 30 - 2, 110 + Math.sin(k * 0.785) * 30 - 2, 4, 4);
    });
    g.fillStyle = '#2a170a';
    g.fillRect(0, 0, 512, 34);
    g.fillStyle = col;
    for (let x = 6; x < 512; x += 14) g.fillRect(x, 12, 8, 10);
    g.fillStyle = '#2a170a';
    g.fillRect(0, 410, 512, 8);
    g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.lineWidth = 3;
    [0, 256].forEach((ox) => g.strokeRect(ox + 20, 430, 216, 70));
    return tex(THREE, c, { rep: 1, an: 4 });
  },
  ...makers5,
  ...makers6
};
export function mats4(THREE) {
  if (CACHE.has(THREE)) return CACHE.get(THREE);
  const t = {};
  Object.keys(makers).forEach((k) => (t[k] = makers[k](THREE)));
  const S = (o) => new THREE.MeshStandardMaterial(o),
    m = {
      t,
      ceilOrn: S({ map: t.ceilOrn, bumpMap: t.ceilBump, bumpScale: 3.5, roughness: 0.95 }),
      linoDark: S({ map: t.linoDark, roughness: 0.55 }),
      archLead: S({ map: t.archLead, transparent: true, roughness: 0.9 }),
      seaView: new THREE.MeshBasicMaterial({ map: t.seaView, fog: false }),
      leatherDark: S({ map: t.studLeather, roughness: 0.5, metalness: 0.04, side: THREE.DoubleSide }),
      carvedOak: S({ map: t.carvedOak, roughness: 0.55 }),
      tableDark: S({ color: '#3a322a', roughness: 0.32 }),
      whitePaint: S({ color: '#f1efe8', roughness: 0.7, emissive: '#6a6860', emissiveIntensity: 0.4 }),
      plasterWhite: S({ color: '#ebe7dc', roughness: 0.9 }),
      wallWhite: S({ map: t.wallWhite, roughness: 0.9 }),
      mahogDark: S({ color: '#341a10', roughness: 0.4 }),
      fireStone: S({ color: '#cfc8b8', roughness: 0.55 }),
      ...mats5(THREE, t),
      ...mats6(THREE, t)
    };
  CACHE.set(THREE, m);
  return m;
}
