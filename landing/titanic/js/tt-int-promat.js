// Bộ vật liệu "theo ảnh lịch sử" dùng chung cho nội thất hạng nhất (W0b). Texture canvas ≤512px, cache theo THREE, không tải ảnh.
// Dùng: import { proMats } from './tt-int-promat.js'; const P = proMats(THREE);  (đồ đạc hình học: tt-int-props.js)
// DANH SÁCH (P.<tên>):
//   Sàn     P.tileMinton  gạch men Minton hình học trắng-đen-đỏ đất (cầu thang, sảnh tiếp đón)   | P.tileWhite  gạch trắng viền xám nhạt
//           P.linoDark    vải sơn hoa văn tối (phòng ăn)   | P.deckPlank  ván gỗ sàn boong   | P.rugDark  thảm tối hoạ tiết lớn mờ (thảm tròn/chữ nhật)
//   Gỗ      P.oakCarved   sồi sáng ốp panel khung nổi (có bumpMap) | P.mahoganyDark  gụ tối panel (bumpMap) | P.plasterFrame  thạch cao trắng khung gờ cao (bumpMap)
//           P.plasterWhite thạch cao trắng trơn | P.ceilCoffer  trần ô lõm trắng (1 ô = 1 đơn vị uv)
//   Đá/kim  P.stoneStep   đá vôi sáng bậc thang | P.ironScroll  sắt uốn cuộn (alpha, DoubleSide, trên mặt phẳng; uv.u lặp theo chiều dài)
//           P.bronze      đồng thau sẫm (tượng)  | P.goldMetal  đồng vàng | P.woodRail  tay vịn gỗ sẫm
//   Đồ      P.wickerWeave ghế mây đan (alpha, DoubleSide) | P.wickerFrame  khung gỗ nhạt | P.leatherDark  da đóng đinh sẫm (bump) | P.lampGlass  chụp đèn thuỷ tinh sáng
//           P.frond       lá cọ (alpha, DoubleSide)
// Hàm: proMats(THREE) -> P ; P.rep(tex,a,b) clone texture đổi repeat ; P.bump(tex) lấy bản bumpMap (NoColorSpace).
import { genStoneStep } from './tt-int-promat2.js';
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
let CACHE = null;
const spiral = (g, cx, cy, r0, dir, turns, rot) => {
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = rot + dir * t * turns * 6.283, r = r0 * (1 - t * 0.82);
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.stroke();
};
const gen = {
  tileMinton(T) {
    // gạch Minton kem/nâu nhạt, ô nhỏ 64 px, tương phản thấp: nền kem, hoa thoi nâu sáng, viền nâu mờ
    const [c, g] = cv(512, 512), N = 8, s = 512 / N;
    g.fillStyle = '#e4dbc4';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = i * s, y = j * s, k = (i + j) % 2;
        g.fillStyle = k ? '#cdbd9a' : '#ebe3cf';
        g.fillRect(x + 3, y + 3, s - 6, s - 6);
        g.fillStyle = k ? '#e6dcc2' : '#c2ab80';
        g.beginPath();
        g.moveTo(x + s / 2, y + s * 0.22);
        g.lineTo(x + s * 0.78, y + s / 2);
        g.lineTo(x + s / 2, y + s * 0.78);
        g.lineTo(x + s * 0.22, y + s / 2);
        g.fill();
        g.strokeStyle = '#a89470';
        g.lineWidth = 1.5;
        g.strokeRect(x + 0.75, y + 0.75, s - 1.5, s - 1.5);
      }
    return T(c);
  },
  tileWhite(T) {
    const [c, g] = cv(256, 256);
    g.fillStyle = '#ece8dc';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#b9b3a2';
    g.lineWidth = 3;
    g.strokeRect(1, 1, 254, 254);
    g.fillStyle = 'rgba(120,110,90,.18)';
    g.beginPath();
    g.moveTo(128, 8);
    g.lineTo(248, 128);
    g.lineTo(128, 248);
    g.lineTo(8, 128);
    g.fill();
    return T(c);
  },
  linoDark(T) {
    const [c, g] = cv(256, 256), r = rng(5);
    g.fillStyle = '#2a1d18';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#4a3328';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.strokeRect(i * 64 + 6, j * 64 + 6, 52, 52);
        spiral(g, i * 64 + 32, j * 64 + 32, 16, (i + j) % 2 ? 1 : -1, 1.4, r() * 6);
      }
    return T(c);
  },
  deckPlank(T) {
    const [c, g] = cv(256, 256), r = rng(9);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(36,${30 + r() * 12}%,${52 + r() * 12}%)`;
      g.fillRect(0, i * 32, 256, 32);
      g.fillStyle = 'rgba(60,35,10,.5)';
      g.fillRect(0, i * 32, 256, 2);
      g.fillRect(r() * 256, i * 32, 2, 32);
    }
    return T(c);
  },
  rugDark(T) {
    // thảm Ba Tư hoa văn nhỏ dày: nền nâu đỏ sẫm, 3 viền, trường hoa lưới hoa-lá nhỏ (16 px) xen kẽ kem/xanh/đỏ, huy chương thoi giữa
    const [c, g] = cv(512, 512), r = rng(13), cols = ['#c9a870', '#8e3a34', '#5d7a78', '#d8c9a4'];
    g.fillStyle = '#2b1714';
    g.fillRect(0, 0, 512, 512);
    const petal = (x, y, a, L, W, col) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(W, L * 0.3, W * 0.8, L * 0.8, 0, L);
      g.bezierCurveTo(-W * 0.8, L * 0.8, -W, L * 0.3, 0, 0);
      g.fill();
      g.restore();
    };
    const motif = (x, y, k) => {
      for (let q = 0; q < 6; q++) petal(x, y, q * 1.047 + k * 0.3, 6, 2.6, cols[(k + q) % 2 ? 0 : 1]);
      g.fillStyle = cols[2];
      g.beginPath();
      g.arc(x, y, 1.6, 0, 7);
      g.fill();
    };
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 26; j++) {
        const x = 60 + i * 16 + (j % 2) * 8, y = 60 + j * 16 + 4;
        if (x < 452 && y < 456) motif(x, y, (i + j) % 3);
        g.strokeStyle = 'rgba(93,122,120,.55)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + 4, y + 4);
        g.lineTo(x + 12, y + 12);
        g.stroke();
      }
    g.fillStyle = '#2b1714';
    g.beginPath();
    g.moveTo(256, 150);
    g.lineTo(372, 256);
    g.lineTo(256, 362);
    g.lineTo(140, 256);
    g.fill();
    g.strokeStyle = cols[0];
    g.lineWidth = 4;
    g.stroke();
    for (let q = 0; q < 8; q++) petal(256, 256, q * 0.785, 62, 22, cols[q % 2 ? 3 : 1]);
    for (let q = 0; q < 8; q++) petal(256, 256, q * 0.785 + 0.39, 34, 12, cols[2]);
    g.fillStyle = cols[0];
    g.beginPath();
    g.arc(256, 256, 11, 0, 7);
    g.fill();
    for (let k = 0; k < 120; k++) {
      g.fillStyle = `rgba(20,10,8,${0.08 + r() * 0.16})`;
      g.fillRect(r() * 512, r() * 512, 5, 5);
    }
    [[6, 14, cols[0]], [26, 5, cols[1]], [38, 3, cols[3]], [46, 8, cols[2]]].forEach(([o, w, col]) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.strokeRect(o, o, 512 - o * 2, 512 - o * 2);
    });
    for (let k = 0; k < 30; k++) {
      motif(30 + k * 15.5, 31, k % 3);
      motif(30 + k * 15.5, 481, k % 3);
    }
    return T(c);
  },
  oakCarved(T, light) {
    const [c, g] = cv(512, 512), r = rng(light ? 11 : 37), bump = cv(256, 256);
    g.fillStyle = light ? '#c9a876' : '#4a1f14';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = light ? '#7a5a34' : '#1a0804';
      g.globalAlpha = 0.04 + r() * 0.12;
      g.lineWidth = 1 + r() * 2;
      const x = r() * 512;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 30, 170, x + (r() - 0.5) * 30, 340, x, 512);
      g.stroke();
    }
    g.globalAlpha = 1;
    const b = bump[1];
    b.fillStyle = '#777';
    b.fillRect(0, 0, 256, 256);
    [[8, '#ccc'], [22, '#333'], [38, '#aaa']].forEach(([o, col]) => {
      b.strokeStyle = col;
      b.lineWidth = 5;
      b.strokeRect(o, o, 256 - o * 2, 256 - o * 2);
    });
    b.strokeStyle = '#ddd';
    b.lineWidth = 4;
    b.beginPath();
    b.ellipse(128, 128, 54, 78, 0, 0, 7);
    b.stroke();
    b.fillStyle = '#ccc';
    for (let k = 0; k < 4; k++) {
      b.beginPath();
      b.arc(56 + (k % 2) * 144, 56 + (k >> 1) * 144, 9, 0, 7);
      b.fill();
    }
    g.lineWidth = 6;
    [[14, 'rgba(25,10,2,.85)'], [44, 'rgba(255,225,170,.25)'], [84, 'rgba(25,10,2,.6)']].forEach(([o, col]) => {
      g.strokeStyle = col;
      g.strokeRect(o, o, 512 - o * 2, 512 - o * 2);
    });
    return [T(c), T(bump[0])];
  },
  plasterFrame(T) {
    const [c, g] = cv(512, 512), bump = cv(256, 256), b = bump[1];
    g.fillStyle = '#ebe7dc';
    g.fillRect(0, 0, 512, 512);
    b.fillStyle = '#666';
    b.fillRect(0, 0, 256, 256);
    [[10, 7, '#eee'], [26, 4, '#222'], [34, 3, '#ddd']].forEach(([o, w, col]) => {
      b.strokeStyle = col;
      b.lineWidth = w;
      b.strokeRect(o, o, 256 - o * 2, 256 - o * 2);
    });
    g.strokeStyle = 'rgba(190,150,60,.9)';
    g.lineWidth = 4;
    g.strokeRect(20, 20, 472, 472);
    g.strokeStyle = 'rgba(205,170,80,.9)';
    g.lineWidth = 2.5;
    g.strokeRect(54, 54, 404, 404);
    g.strokeStyle = 'rgba(90,80,60,.25)';
    g.lineWidth = 8;
    g.strokeRect(70, 70, 372, 372);
    return [T(c), T(bump[0])];
  },
  plasterWhite(T) {
    const [c, g] = cv(128, 128), r = rng(3);
    g.fillStyle = '#ece8dc';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(110,100,80,${r() * 0.06})`;
      g.fillRect(r() * 128, r() * 128, 2 + r() * 6, 2);
    }
    return T(c);
  },
  ceilCoffer(T) {
    const [c, g] = cv(256, 256), grd = g.createLinearGradient(0, 0, 256, 256);
    grd.addColorStop(0, '#d9d4c6');
    grd.addColorStop(1, '#f3efe4');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(110,100,80,.6)';
    g.lineWidth = 6;
    g.strokeRect(3, 3, 250, 250);
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(150,130,80,.5)';
    g.strokeRect(22, 22, 212, 212);
    return T(c);
  },
  stoneStep: genStoneStep,
  ironScroll(T) {
    // một ô 256x256: khung trên/dưới, huy chương giữa, hai cặp cuộn đối xứng; nét sắt đen có viền đồng sáng
    const [c, g] = cv(256, 256);
    const stroke = (fn) => {
      [['#a98a46', 13], ['#0c0907', 9.5]].forEach(([col, w]) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        fn();
      });
    };
    stroke(() => {
      g.strokeRect(-8, 10, 272, 236);
      g.strokeRect(-8, 40, 272, 176);
    });
    stroke(() => {
      g.beginPath();
      g.arc(128, 128, 36, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(128, 128, 16, 0, 7);
      g.stroke();
    });
    [[64, 1], [192, -1]].forEach(([cx, d]) => {
      stroke(() => spiral(g, cx, 98, 30, d, 1.4, 3.1));
      stroke(() => spiral(g, cx, 158, 30, -d, 1.4, 0));
      stroke(() => spiral(g, cx + d * 40, 128, 20, d, 1.3, 1.6));
    });
    stroke(() => {
      g.beginPath();
      g.arc(128, 128, 56, 0.4, 2.7);
      g.arc(128, 128, 56, 3.5, 5.8);
      g.stroke();
    });
    g.fillStyle = '#0c0907';
    [[128, 128, 9], [128, 56, 7], [128, 200, 7], [20, 128, 6], [236, 128, 6]].forEach(([x, y, r]) => {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    });
    return T(c);
  },
  wickerWeave(T) {
    // lưới mây đan kem nhạt: sợi chéo đủ dày (phủ ~85% sau khi mip) để alphaTest không làm trống lỗ khi nhìn xa
    const [c, g] = cv(128, 128);
    g.strokeStyle = '#c9b283';
    g.lineWidth = 9;
    for (let i = -1; i < 9; i++) {
      g.beginPath();
      g.moveTo(i * 16, 0);
      g.lineTo(i * 16 + 128, 128);
      g.moveTo(i * 16 + 128, 0);
      g.lineTo(i * 16, 128);
      g.stroke();
    }
    g.strokeStyle = '#eee2c2';
    g.lineWidth = 2.5;
    for (let i = -1; i < 9; i++) {
      g.beginPath();
      g.moveTo(i * 16, 0);
      g.lineTo(i * 16 + 128, 128);
      g.stroke();
    }
    return T(c);
  },
  frond(T) {
    const [c, g] = cv(128, 256);
    g.strokeStyle = '#2f6a34';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(64, 256);
    g.lineTo(64, 0);
    g.stroke();
    g.lineWidth = 6;
    for (let y = 10; y < 250; y += 9) {
      const w = 60 * Math.sin((1 - y / 256) * 2.6 + 0.3);
      g.strokeStyle = y % 18 ? '#2a5a2c' : '#3f8040';
      g.beginPath();
      g.moveTo(64, y);
      g.lineTo(64 - w, y + w * 0.5);
      g.moveTo(64, y);
      g.lineTo(64 + w, y + w * 0.5);
      g.stroke();
    }
    return T(c);
  },
  leather(T) {
    const [c, g] = cv(128, 128);
    g.fillStyle = '#2b2018';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#9a7a40';
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.arc(16 + i * 32, 16 + j * 32, 3.5, 0, 7);
        g.fill();
      }
    return T(c);
  }
};
export function proMats(THREE) {
  if (CACHE) return CACHE;
  const T = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const S = (o) => new THREE.MeshStandardMaterial(o), D = THREE.DoubleSide;
  const rep = (tx, a, b) => {
    const c = tx.clone();
    c.needsUpdate = true;
    c.repeat.set(a, b);
    return c;
  };
  const bumpOf = (tx) => {
    const b = tx.clone();
    b.colorSpace = THREE.NoColorSpace;
    b.needsUpdate = true;
    return b;
  };
  const [oakM, oakB] = gen.oakCarved(T, true), [mahM, mahB] = gen.oakCarved(T, false), [plM, plB] = gen.plasterFrame(T);
  const leatherC = gen.leather(T);
  const bumpS = (m, b) => Object.assign(m, { bumpMap: b, bumpScale: 2.2 });
  CACHE = {
    rep,
    bump: bumpOf,
    tileMinton: S({ map: gen.tileMinton(T), roughness: 0.28, metalness: 0.04 }),
    tileWhite: S({ map: gen.tileWhite(T), roughness: 0.3, emissive: '#2c2a24' }),
    linoDark: S({ map: gen.linoDark(T), roughness: 0.55 }),
    deckPlank: S({ map: gen.deckPlank(T), roughness: 0.8 }),
    rugDark: S({ map: gen.rugDark(T), roughness: 1 }),
    oakCarved: bumpS(S({ map: oakM, roughness: 0.5 }), bumpOf(oakB)),
    mahoganyDark: bumpS(S({ map: mahM, roughness: 0.42 }), bumpOf(mahB)),
    plasterFrame: bumpS(S({ map: plM, roughness: 0.85, emissive: '#5a564a' }), bumpOf(plB)),
    plasterWhite: S({ map: gen.plasterWhite(T), roughness: 0.9, emissive: '#6a665a' }),
    ceilCoffer: S({ map: gen.ceilCoffer(T), roughness: 0.95, emissive: '#8a8575' }),
    stoneStep: S({ map: gen.stoneStep(T), roughness: 0.6 }),
    ironScroll: S({ map: gen.ironScroll(T), alphaTest: 0.5, side: D, roughness: 0.5, metalness: 0.2 }),
    bronze: S({ color: '#4f3716', metalness: 0.85, roughness: 0.4, emissive: '#1e1206', emissiveIntensity: 0.55 }),
    goldMetal: S({ color: '#d6b45a', metalness: 0.6, roughness: 0.32, emissive: '#3a2a0c', emissiveIntensity: 0.5 }),
    woodRail: S({ color: '#4a2a16', roughness: 0.4 }),
    wickerWeave: S({ map: rep(gen.wickerWeave(T), 18, 5), alphaTest: 0.5, side: D, roughness: 0.9 }),
    wickerFrame: S({ color: '#e7dcc0', roughness: 0.5, emissive: '#2a251a' }),
    leatherDark: bumpS(S({ map: leatherC, roughness: 0.55 }), bumpOf(leatherC)),
    lampGlass: S({ color: '#fff4dc', emissive: '#ffd9a0', emissiveIntensity: 1.6, roughness: 0.3 }),
    frond: S({ map: gen.frond(T), alphaTest: 0.5, side: D, roughness: 0.8, emissive: '#10300f', emissiveIntensity: 0.4 })
  };
  return CACHE;
}
