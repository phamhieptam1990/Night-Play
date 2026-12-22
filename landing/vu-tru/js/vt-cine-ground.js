// Khung "nhìn xuống chân" sau khi chạm đất: mặt đất cận cảnh vẽ bằng canvas theo MÀU ĐẤT từng nơi (hạt mịn, sỏi, bóng đổ ngang) + hai dấu giày ép xuống có viền sáng.
// Sinh một lần mỗi thiên thể (cache), hiện/ẩn bằng lớp .vt-on. Không dùng ảnh pano nên không bao giờ trắng xoá.
const COL = { // [sáng, tối] RGB đúng màu thật từng nơi
  'sao-hoa': [[196, 112, 70], [96, 50, 32]], 'mat-trang': [[150, 148, 142], [52, 51, 49]], 'sao-thuy': [[142, 130, 118], [56, 50, 45]], 'sao-kim': [[176, 112, 62], [78, 46, 26]],
  io: [[214, 194, 90], [104, 90, 36]], europa: [[226, 232, 240], [140, 152, 170]], titan: [[132, 92, 52], [52, 34, 18]], 'sao-diem-vuong': [[222, 204, 190], [118, 92, 78]],
  ganymede: [[176, 168, 158], [84, 76, 68]], callisto: [[132, 118, 104], [54, 46, 40]], enceladus: [[244, 248, 252], [168, 184, 202]], triton: [[232, 212, 204], [124, 108, 108]], charon: [[170, 166, 162], [76, 72, 70]],
  phobos: [[138, 124, 112], [54, 48, 44]], deimos: [[168, 152, 134], [70, 62, 54]], eris: [[240, 238, 234], [150, 148, 146]], haumea: [[240, 244, 250], [150, 156, 164]], makemake: [[196, 142, 108], [92, 56, 40]], 'sao-choi-67p': [[96, 90, 84], [30, 28, 26]],
  default: [[150, 146, 140], [56, 54, 51]],
};
const N = 384;
function rng(seed) { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y) => (vnoise(x, y) * 0.5 + vnoise(x * 2.1, y * 2.1) * 0.27 + vnoise(x * 4.3, y * 4.3) * 0.15 + vnoise(x * 9, y * 9) * 0.08);

function paint(id, w, h) {
  const [lit, dark] = COL[id] || COL.default, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), R = rng(41), M = h; // M: cạnh chuẩn (chiều cao)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // nền: đồi nhỏ + hạt, sáng từ trái-trên (nắng thấp)
    const nx = x / M * 11, ny = y / M * 11, h = fbm(nx, ny), hs = fbm(nx + 0.09, ny + 0.09), shade = Math.min(1, Math.max(0, 0.5 + (h - hs) * 6 + (h - 0.5) * 0.6)), gr = (R() - 0.5) * 0.12, k = Math.min(1, Math.max(0, shade + gr)), i = (y * w + x) * 4;
    im.data[i] = dark[0] + (lit[0] - dark[0]) * k; im.data[i + 1] = dark[1] + (lit[1] - dark[1]) * k; im.data[i + 2] = dark[2] + (lit[2] - dark[2]) * k; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < Math.round(150 * w / h); i++) { // sỏi: bóng đổ phía phải-dưới, mặt sáng phía trái-trên
    const x = R() * w, y = R() * h, s = 1.5 + Math.pow(R(), 2.4) * 11; g.fillStyle = `rgba(0,0,0,${0.35 + R() * 0.25})`; g.beginPath(); g.ellipse(x + s * 0.7, y + s * 0.55, s * 1.05, s * 0.6, 0.5, 0, 6.2832); g.fill();
    const rg = g.createRadialGradient(x - s * 0.35, y - s * 0.35, 0, x, y, s); rg.addColorStop(0, `rgb(${Math.min(255, lit[0] * 1.08) | 0},${Math.min(255, lit[1] * 1.08) | 0},${Math.min(255, lit[2] * 1.08) | 0})`);
    rg.addColorStop(1, `rgb(${(dark[0] * 1.3) | 0},${(dark[1] * 1.3) | 0},${(dark[2] * 1.3) | 0})`); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, s, s * 0.8, 0.5, 0, 6.2832); g.fill();
  }
  const rr = (x, y, w2, h2, r) => { g.moveTo(x - w2 + r, y - h2); g.lineTo(x + w2 - r, y - h2); g.quadraticCurveTo(x + w2, y - h2, x + w2, y - h2 + r); g.lineTo(x + w2, y + h2 - r); g.quadraticCurveTo(x + w2, y + h2, x + w2 - r, y + h2);
    g.lineTo(x - w2 + r, y + h2); g.quadraticCurveTo(x - w2, y + h2, x - w2, y + h2 - r); g.lineTo(x - w2, y - h2 + r); g.quadraticCurveTo(x - w2, y - h2, x - w2 + r, y - h2); g.closePath(); };
  const sole = (keep) => { if (!keep) g.beginPath(); // mũi bo tròn (rộng) + gót vuông bo, giữa là vòm bàn chân thon (in nhạt hơn)
    g.moveTo(-22, -40); g.bezierCurveTo(-30, -56, -14, -66, 0, -66); g.bezierCurveTo(16, -66, 31, -56, 25, -38); g.bezierCurveTo(23, -26, 19, -16, 15, -8); g.lineTo(-13, -8); g.bezierCurveTo(-17, -16, -20, -26, -22, -40); g.closePath(); rr(0, 40, 19, 21, 9); };
  const boot = (cx, cy, rot, sc) => { // dấu giày kiểu Apollo: ép lõm, gờ đất bị đẩy lên ngoài viền (sáng phía nắng trái-trên, tối phía kia), rãnh ngang song song
    g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
    g.save(); g.shadowColor = 'rgba(255,240,220,.55)'; g.shadowBlur = 5; g.shadowOffsetX = -3; g.shadowOffsetY = -3; sole(); g.fillStyle = 'rgba(0,0,0,1)'; g.fill(); g.restore(); // gờ đất sáng ngoài viền (hướng nắng)
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 5; g.shadowOffsetX = 4; g.shadowOffsetY = 4; sole(); g.fillStyle = 'rgba(0,0,0,1)'; g.fill(); g.restore(); // bóng gờ phía khuất
    sole(); g.fillStyle = `rgb(${dark[0] * 0.55 | 0},${dark[1] * 0.55 | 0},${dark[2] * 0.55 | 0})`; g.fill(); g.save(); g.clip();
    for (let y = -64; y < 62; y += 7.2) { const arc = (yy) => { g.beginPath(); g.moveTo(-30, yy + 1.5); g.quadraticCurveTo(0, yy - 1.5, 30, yy + 1.5); g.stroke(); };
      g.lineWidth = 2.6; g.strokeStyle = 'rgba(0,0,0,.55)'; arc(y + 1.6); g.lineWidth = 1.6; g.strokeStyle = `rgba(${lit[0]},${lit[1]},${lit[2]},.42)`; arc(y - 0.6); } // rãnh: tối + gờ sáng phía trên
    g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 6; g.shadowOffsetX = 3.5; g.shadowOffsetY = 3.5; g.fillStyle = '#000'; g.beginPath(); g.rect(-60, -90, 120, 190); sole(true); g.fill('evenodd'); // bóng trong thành lõm phía nắng
    g.restore(); g.restore();
  };
  const bs = h / N * 1.3; boot(w * (w > h ? 0.43 : 0.38), h * 0.6, -0.07, bs); boot(w * (w > h ? 0.57 : 0.62), h * 0.5, 0.1, bs);
  const v = g.createRadialGradient(w / 2, h * 0.55, h * 0.2, w / 2, h * 0.55, Math.max(w, h) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  return cv;
}
export function createGround(host) {
  const el = document.createElement('canvas'); el.className = 'vt-ground'; el.setAttribute('aria-hidden', 'true'); host.append(el); let cur = null;
  return { show(id) { const wide = innerWidth > innerHeight, key = id + innerWidth + 'x' + innerHeight; if (cur !== key) { const c = paint(id, Math.min(800, Math.max(220, Math.round(384 * innerWidth / innerHeight))), 384); el.width = c.width; el.height = c.height; el.getContext('2d').drawImage(c, 0, 0); cur = key; } el.classList.add('vt-on'); }, hide() { el.classList.remove('vt-on'); } };
}
