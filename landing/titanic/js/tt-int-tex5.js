// W0b: texture phòng hút thuốc hạng nhất — gạch/thảm hình học nhỏ, vách gụ khảm xà cừ dày, da bọc nệm tròn, kính chì nhạt màu hình người.
import { cv, rng, scroll, tex } from './tt-int-tex4-util.js';

const PEARL = 'rgba(240,232,205,0.96)';
export const makers5 = {
  geoTile(THREE) {
    // thảm/gạch hình học nhỏ (8 x 8 ô mỗi tile): ô vuông xen kim cương, viền tối, tương phản thấp
    const [c, g] = cv(256, 256),
      r = rng(7);
    g.fillStyle = '#4a4338';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = i * 32,
          y = j * 32,
          a = (i + j) % 2;
        g.fillStyle = a ? '#675e50' : '#554c40';
        g.fillRect(x + 1, y + 1, 30, 30);
        g.strokeStyle = '#26211b';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, 30, 30);
        g.strokeStyle = a ? '#9a8f78' : '#7d725f';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x + 16, y + 5);
        g.lineTo(x + 27, y + 16);
        g.lineTo(x + 16, y + 27);
        g.lineTo(x + 5, y + 16);
        g.closePath();
        g.stroke();
        g.fillStyle = '#b3a88f';
        g.fillRect(x + 14, y + 14, 4, 4);
        if (r() < 0.25) {
          g.fillStyle = 'rgba(0,0,0,0.12)';
          g.fillRect(x + 1, y + 1, 30, 30);
        }
      }
    return tex(THREE, c, { rep: 1, an: 8 });
  },
  pearlPanel(THREE) {
    // vách gụ tối khảm xà cừ dày đặc: 4 dải dọc (mỗi dải 1 m) chuỗi cuộn + thân lá, đai trên, chân vách ô lõm (tile 4 m x 3,2 m)
    const [c, g] = cv(512, 512),
      r = rng(21);
    g.fillStyle = '#2a120a';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '96,44,20' : '8,2,0'},${0.1 + r() * 0.2})`;
      g.fillRect(r() * 512, 0, 1 + r() * 2, 380 + r() * 130);
    }
    for (let k = 0; k < 4; k++) {
      const ox = k * 128;
      g.fillStyle = '#1b0b05';
      g.fillRect(ox + 4, 26, 120, 366);
      g.strokeStyle = PEARL;
      g.lineWidth = 2;
      g.strokeRect(ox + 9, 31, 110, 356);
      g.strokeRect(ox + 13, 35, 102, 348);
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(ox + 64, 40);
      g.lineTo(ox + 64, 380);
      g.stroke();
      for (let y = 52; y < 380; y += 34) {
        scroll(g, ox + 40, y, 0.55, 0.3, PEARL, 2.2);
        scroll(g, ox + 88, y, 0.55, 2.84, PEARL, 2.2);
        g.fillStyle = PEARL;
        g.beginPath();
        g.ellipse(ox + 64, y + 14, 4, 8, 0, 0, 6.283);
        g.fill();
        g.beginPath();
        g.arc(ox + 64, y, 4.5, 0, 6.283);
        g.fill();
        g.fillRect(ox + 20, y - 8, 3, 3);
        g.fillRect(ox + 105, y - 8, 3, 3);
        g.fillRect(ox + 20, y + 8, 3, 3);
        g.fillRect(ox + 105, y + 8, 3, 3);
      }
    }
    g.fillStyle = 'rgba(206,168,86,0.95)';
    g.fillRect(0, 392, 512, 5);
    g.fillRect(0, 18, 512, 4);
    g.fillStyle = PEARL;
    for (let x = 4; x < 512; x += 12) {
      g.beginPath();
      g.ellipse(x + 3, 10, 3.5, 5, 0, 0, 6.283);
      g.fill();
    }
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = 'rgba(0,0,0,0.55)';
      g.lineWidth = 3;
      g.strokeRect(k * 128 + 10, 412, 108, 88);
      g.strokeStyle = 'rgba(190,150,80,0.5)';
      g.lineWidth = 1.5;
      g.strokeRect(k * 128 + 16, 418, 96, 76);
    }
    return tex(THREE, c, { rep: 1, an: 4 });
  },
  tuft(THREE) {
    // da bọc nệm tròn: nâu đỏ ấm, nút đồng + nếp chéo (dùng làm bump luôn)
    const [c, g] = cv(128, 128),
      r = rng(17);
    g.fillStyle = '#3a281a';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * 32 + 16,
          y = j * 32 + 16,
          gr = g.createRadialGradient(x, y, 2, x, y, 22);
        gr.addColorStop(0, 'rgba(255,214,170,0.1)');
        gr.addColorStop(1, 'rgba(0,0,0,0.4)');
        g.fillStyle = gr;
        g.fillRect(i * 32, j * 32, 32, 32);
      }
    g.strokeStyle = 'rgba(14,6,2,0.6)';
    g.lineWidth = 1.6;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.moveTo(i * 32, j * 32);
        g.lineTo(i * 32 + 32, j * 32 + 32);
        g.moveTo(i * 32 + 32, j * 32);
        g.lineTo(i * 32, j * 32 + 32);
        g.stroke();
      }
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = '#6a5230';
        g.beginPath();
        g.arc(i * 32 + 16, j * 32 + 16, 3.2, 0, 6.283);
        g.fill();
      }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(0,0,0,${r() * 0.08})`;
      g.fillRect(r() * 128, r() * 128, 1, 1);
    }
    const t = tex(THREE, c, { rep: 1, an: 4 });
    t.repeat.set(2, 1.5);
    return t;
  },
  stainedLead(THREE) {
    // vách gụ + viền xà cừ ôm cửa vòm kính chì NHẠT MÀU (hổ phách / xanh lục nhạt), ô kim cương nhỏ, hình người ở giữa, viền chì đậm
    const [c, g] = cv(256, 400),
      r = rng(31);
    g.fillStyle = '#2a120a';
    g.fillRect(0, 0, 256, 400);
    g.strokeStyle = PEARL;
    g.lineWidth = 3;
    g.strokeRect(6, 6, 244, 388);
    g.lineWidth = 1.5;
    g.strokeRect(12, 12, 232, 376);
    for (const [x, y] of [[24, 44], [232, 44], [24, 360], [232, 360], [24, 200], [232, 200]]) scroll(g, x, y, 0.5, x > 100 ? 3.14 : 0, PEARL, 2.6);
    const arch = (clip) => {
      g.beginPath();
      g.rect(34, 130, 188, 250);
      g.arc(128, 130, 94, Math.PI, 0);
      g.closePath();
      clip && g.clip();
    };
    g.save();
    arch(1);
    const pal = ['#e8b84e', '#dca83c', '#9cc46c', '#b8d27c', '#f0d488', '#d9b45a'];
    for (let y = 26; y < 390; y += 22)
      for (let x = 24; x < 240; x += 22) {
        const cx = x + ((y / 22) % 2 ? 11 : 0);
        g.fillStyle = pal[(r() * pal.length) | 0];
        g.fillRect(cx - 11, y - 11, 22, 22);
      }
    const gl = g.createRadialGradient(128, 230, 10, 128, 230, 170);
    gl.addColorStop(0, 'rgba(255,250,220,0.3)');
    gl.addColorStop(1, 'rgba(255,250,220,0)');
    g.fillStyle = gl;
    g.fillRect(0, 0, 256, 400);
    // hình người: áo choàng ngà-hồng + vạt xanh lục nhạt, đầu + tóc, vòng hào quang, hoa dưới chân
    g.fillStyle = '#f3e6c4';
    g.beginPath();
    g.arc(128, 188, 54, 0, 6.283);
    g.fill();
    g.fillStyle = '#e2907e';
    g.beginPath();
    g.moveTo(128, 196);
    g.bezierCurveTo(150, 240, 176, 330, 190, 380);
    g.lineTo(66, 380);
    g.bezierCurveTo(80, 330, 106, 240, 128, 196);
    g.fill();
    g.fillStyle = '#5ea072';
    g.beginPath();
    g.moveTo(128, 214);
    g.lineTo(160, 380);
    g.lineTo(150, 380);
    g.lineTo(112, 250);
    g.fill();
    g.fillStyle = '#f2d8bc';
    g.beginPath();
    g.arc(128, 172, 17, 0, 6.283);
    g.fill();
    g.fillStyle = '#9a6a3a';
    g.beginPath();
    g.arc(128, 168, 20, Math.PI * 0.95, Math.PI * 2.05);
    g.fill();
    for (let i = 0; i < 9; i++) {
      g.fillStyle = ['#e58aa8', '#b79ad8', '#f3b8c8'][i % 3];
      g.beginPath();
      g.arc(46 + i * 18, 360 + (i % 2) * 10, 7, 0, 6.283);
      g.fill();
    }
    g.strokeStyle = 'rgba(30,24,16,0.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(128, 188, 54, 0, 6.283);
    g.moveTo(128, 196);
    g.bezierCurveTo(150, 240, 176, 330, 190, 380);
    g.moveTo(128, 196);
    g.bezierCurveTo(106, 240, 80, 330, 66, 380);
    g.moveTo(111, 172);
    g.arc(128, 172, 17, Math.PI, Math.PI * 3);
    g.stroke();
    g.strokeStyle = 'rgba(16,14,12,0.95)';
    g.lineWidth = 3;
    for (let i = -6; i < 16; i++) {
      g.beginPath();
      g.moveTo(24 + i * 22, 20);
      g.lineTo(24 + i * 22 + 380, 400);
      g.moveTo(24 + i * 22 + 380, 20);
      g.lineTo(24 + i * 22, 400);
      g.stroke();
    }
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(12,10,8,0.95)';
    g.strokeRect(34, 308, 188, 3);
    g.restore();
    g.strokeStyle = '#d6b66a';
    g.lineWidth = 5;
    arch();
    g.stroke();
    g.strokeStyle = 'rgba(14,12,10,0.95)';
    g.lineWidth = 2.5;
    arch();
    g.stroke();
    return tex(THREE, c);
  }
};
export function mats5(THREE, t) {
  const S = (o) => new THREE.MeshStandardMaterial(o);
  return {
    geoTile: S({ map: t.geoTile, bumpMap: t.geoTile, bumpScale: 0.6, roughness: 0.85 }),
    pearlPanel: S({ map: t.pearlPanel, roughness: 0.38, metalness: 0.05 }),
    tuft: S({ map: t.tuft, bumpMap: t.tuft, bumpScale: 1.4, roughness: 0.75, metalness: 0.02, side: THREE.DoubleSide }),
    stainedLead: new THREE.MeshBasicMaterial({ map: t.stainedLead, fog: false, color: 0xb8b8b8 })
  };
}
