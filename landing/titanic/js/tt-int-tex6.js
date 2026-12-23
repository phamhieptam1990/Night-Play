// W0b: texture Café Parisien (boong B) — ván sàn boong nâu xám có rãnh, giàn mắt cáo, bánh lái, khung cửa sổ trắng, mây đan, vệt nắng + tia nắng.
import { cv, rng, noise, tex } from './tt-int-tex4-util.js';

export const makers6 = {
  boards(THREE) {
    // ván sàn gỗ boong nâu-xám: 16 tấm/tile, rãnh tối, vân, mối nối so le
    const [c, g] = cv(256, 256),
      r = rng(13);
    for (let i = 0; i < 16; i++) {
      const v = 104 + ((r() * 30) | 0);
      g.fillStyle = `rgb(${v},${v - 7},${v - 20})`;
      g.fillRect(i * 16, 0, 16, 256);
      for (let k = 0; k < 10; k++) {
        g.fillStyle = `rgba(40,30,18,${0.08 + r() * 0.16})`;
        g.fillRect(i * 16 + r() * 14, r() * 256, 1, 18 + r() * 90);
      }
      g.fillStyle = 'rgba(20,14,8,0.9)';
      g.fillRect(i * 16, 0, 2.5, 256);
      const j = (i * 97 + 40) % 256;
      g.fillRect(i * 16, j, 16, 2);
      g.fillStyle = 'rgba(180,165,135,0.18)';
      g.fillRect(i * 16 + 2.5, 0, 1, 256);
    }
    noise(g, 256, 256, r, 0.1, 900);
    return tex(THREE, c, { rep: 1, an: 8 });
  },
  lattice(THREE) {
    // giàn mắt cáo trắng (alpha): thanh chéo hai chiều
    const [c, g] = cv(256, 256);
    g.strokeStyle = '#f6f4ee';
    g.lineWidth = 11;
    for (let k = -4; k <= 4; k++) {
      g.beginPath();
      g.moveTo(k * 64, 0);
      g.lineTo(k * 64 + 256, 256);
      g.moveTo(k * 64 + 256, 0);
      g.lineTo(k * 64, 256);
      g.stroke();
    }
    g.strokeStyle = 'rgba(110,102,88,0.6)';
    g.lineWidth = 2;
    for (let k = -4; k <= 4; k++) {
      g.beginPath();
      g.moveTo(k * 64 + 6, 0);
      g.lineTo(k * 64 + 262, 256);
      g.stroke();
    }
    return tex(THREE, c, { rep: 1 });
  },
  wheel(THREE) {
    // hoa văn bánh lái trên trần (alpha, trắng)
    const [c, g] = cv(256, 256);
    g.strokeStyle = '#f6f4ee';
    g.fillStyle = '#f6f4ee';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(128, 128, 112, 0, 6.283);
    g.stroke();
    g.beginPath();
    g.arc(128, 128, 44, 0, 6.283);
    g.stroke();
    g.lineWidth = 10;
    for (let i = 0; i < 8; i++) {
      const co = Math.cos(i * 0.785),
        si = Math.sin(i * 0.785);
      g.beginPath();
      g.moveTo(128 + co * 44, 128 + si * 44);
      g.lineTo(128 + co * 126, 128 + si * 126);
      g.stroke();
      g.beginPath();
      g.arc(128 + co * 126, 128 + si * 126, 8, 0, 6.283);
      g.fill();
    }
    g.beginPath();
    g.arc(128, 128, 18, 0, 6.283);
    g.fill();
    return tex(THREE, c);
  },
  wicker(THREE) {
    // mây đan trắng ngà: dải đan chéo, khe tối
    const [c, g] = cv(128, 128),
      r = rng(33);
    g.fillStyle = '#b3a98f';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        const o = (i + j) % 2;
        g.fillStyle = o ? '#f0ebdc' : '#ddd7c4';
        g.fillRect(i * 8 + 0.5, j * 8 + (o ? 0.5 : 2), 7, o ? 7 : 4);
      }
    noise(g, 128, 128, r, 0.1, 300);
    return tex(THREE, c, { rep: 1, an: 4 });
  },
  frameWhite(THREE) {
    // khung cửa sổ trắng nhiều ô (alpha): viền dày, 2 nẹp dọc, 1 nẹp ngang, bóng đổ phía trong
    const [c, g] = cv(256, 256);
    g.fillStyle = '#f6f4ec';
    g.fillRect(0, 0, 256, 22);
    g.fillRect(0, 234, 256, 22);
    g.fillRect(0, 0, 22, 256);
    g.fillRect(234, 0, 22, 256);
    [88, 162].forEach((x) => g.fillRect(x, 0, 9, 256));
    g.fillRect(0, 98, 256, 9);
    g.fillStyle = 'rgba(60,56,48,0.45)';
    g.fillRect(22, 22, 3, 212);
    g.fillRect(22, 22, 212, 3);
    g.fillRect(22, 107, 212, 3);
    return tex(THREE, c);
  },
  sunPatch(THREE) {
    // vệt nắng trên sàn: hình cửa sổ (khung tạo bóng chữ thập), viền mờ — cộng sáng (additive)
    const [c, g] = cv(256, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,238,190,0.95)');
    gr.addColorStop(1, 'rgba(255,226,160,0.35)');
    g.fillStyle = gr;
    g.fillRect(10, 10, 236, 236);
    g.fillStyle = 'rgba(0,0,0,1)';
    g.globalCompositeOperation = 'destination-out';
    g.fillRect(84, 0, 8, 256);
    g.fillRect(164, 0, 8, 256);
    g.fillRect(0, 108, 256, 8);
    g.globalCompositeOperation = 'source-over';
    g.filter = 'blur(2px)';
    g.drawImage(c, 0, 0);
    return tex(THREE, c);
  },
  beam(THREE) {
    // tia nắng xiên: dọc sáng -> mờ, mép ngang mờ dần
    const [c, g] = cv(64, 128),
      gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,240,200,0.55)');
    gr.addColorStop(1, 'rgba(255,230,170,0.04)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 128);
    g.globalCompositeOperation = 'destination-in';
    const h = g.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(0,0,0,0)');
    h.addColorStop(0.3, 'rgba(0,0,0,1)');
    h.addColorStop(0.7, 'rgba(0,0,0,1)');
    h.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = h;
    g.fillRect(0, 0, 64, 128);
    return tex(THREE, c);
  }
};
export function mats6(THREE, t) {
  const S = (o) => new THREE.MeshStandardMaterial(o),
    A = (map, o = {}) => S({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, ...o }),
    add = (map, op) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  t.wicker.repeat.set(4, 4);
  return {
    boards: S({ map: t.boards, bumpMap: t.boards, bumpScale: 1.6, roughness: 0.78 }),
    lattice: A(t.lattice, { emissive: '#ffffff', emissiveMap: t.lattice, emissiveIntensity: 0.4 }),
    wheel: A(t.wheel, { emissive: '#ffffff', emissiveMap: t.wheel, emissiveIntensity: 0.22 }),
    wicker: S({ map: t.wicker, roughness: 0.9, side: THREE.DoubleSide }),
    frameWhite: S({ map: t.frameWhite, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.7 }),
    stone: S({ color: '#4d4c4a', roughness: 0.35, metalness: 0.1 }),
    sunPatch: add(t.sunPatch, 0.4),
    beam: add(t.beam, 0.3),
    leaf: S({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 })
  };
}
