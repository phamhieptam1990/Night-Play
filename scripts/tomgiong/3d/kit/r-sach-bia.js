// Bìa, gáy, lưng và ruột giấy của năm ấn phẩm trên kệ (vẽ 2D rồi dán lên khối 3D). Bìa TỰ THIẾT KẾ, không chép bìa thật, không logo.
// Hình minh hoạ lấy từ bộ kit của trại (img/kit).
const KIT = '/tomgionghuyhoang/img/kit/';
export const XANH = '#0b2f57', NGA = '#f6eeda', VANG = '#f2d27a', GACH = '#a23a26';

export async function napPhong() {
  const bo = { vie: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01B0, U+0300-0303, U+0309, U+0323, U+1EA0-1EF9', lat: 'U+0000-00FF, U+2000-206F' };
  await Promise.all([400, 700, 800].flatMap((w) => Object.entries(bo).map(async ([k, unicodeRange]) => {
    const f = new FontFace('BVP', `url(/shared/fonts/be-vietnam-pro-${w}-${k}.woff2)`, { weight: String(w), unicodeRange });
    document.fonts.add(await f.load());
  })));
}
const anh = (ten) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('thiếu ' + ten)); i.src = KIT + ten + '.webp'; });
export function giay(w, h, mau) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = mau; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  return [c, g];
}
function chu(g, dong, x, y, co, mau, { dam = 800, gian = 1.2, giua = false, rong } = {}) {
  g.fillStyle = mau; g.textAlign = giua ? 'center' : 'left';
  dong.forEach((t, i) => {
    let s = co; g.font = `${dam} ${s}px BVP`;
    while (rong && g.measureText(t).width > rong) g.font = `${dam} ${--s}px BVP`;
    g.fillText(t, x, y + i * co * gian);
  });
}
const bong = (g, x, y, rx, ry, a) => { g.save(); g.filter = 'blur(14px)'; g.fillStyle = `rgba(3,18,36,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); };

/** 1. Giáo trình: tôm bố mẹ */
async function daiHoc(W, H) {
  const [c, g] = giay(W, H, XANH);
  g.strokeStyle = VANG; g.lineWidth = 7; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2; g.strokeRect(52, 52, W - 104, H - 104);
  chu(g, ['GIÁO TRÌNH'], W / 2, 140, 46, VANG, { giua: true, dam: 700 });
  chu(g, ['Kỹ thuật', 'sản xuất giống', 'và nuôi giáp xác'], W / 2, 260, 104, NGA, { giua: true, rong: W - 150 });
  const tron = g.createRadialGradient(W / 2, 890, 55, W / 2, 890, 390);
  tron.addColorStop(0, '#f8edcf'); tron.addColorStop(.72, '#e9d9aa'); tron.addColorStop(.73, VANG); tron.addColorStop(.75, 'rgba(242,210,122,0)');
  g.fillStyle = tron; g.fillRect(0, 410, W, 850);
  const [duc, me] = await Promise.all([anh('tom-duc-34'), anh('me-trung')]);
  bong(g, W / 2, 1090, 280, 24, .28);
  g.drawImage(duc, 225, 600, 575, 575 * duc.height / duc.width);
  g.drawImage(me, 100, 840, 440, 440 * me.height / me.width);
  g.fillStyle = XANH; g.fillRect(56, H - 200, W - 112, 144);
  g.fillStyle = VANG; g.fillRect(150, H - 188, W - 300, 4);
  chu(g, ['Đại học Cần Thơ'], W / 2, H - 100, 70, NGA, { giua: true, dam: 700 });
  return c;
}
/** 2. Quy trình giống: trứng và ấu trùng */
async function vien(W, H) {
  const [c, g] = giay(W, H, '#fbf9f2');
  g.fillStyle = GACH; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 190, W, 190);
  const x = 120;
  chu(g, ['QUY TRÌNH'], x, 135, 52, GACH, { dam: 800 });
  chu(g, ['Sản xuất giống', 'tôm càng xanh', 'toàn đực'], x, 250, 100, XANH, { rong: W - x - 40 });
  g.fillStyle = '#dcebf4'; g.beginPath(); g.roundRect(x - 20, 540, W - x - 30, 640, 36); g.fill();
  // trứng ôm thành chùm
  let k = 7; const r = () => (k = (k * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.3, d = Math.sqrt(r()), ex = 330 + Math.cos(a) * d * 150, ey = 700 + Math.sin(a) * d * 100;
    const t = g.createRadialGradient(ex - 8, ey - 8, 2, ex, ey, 27);
    t.addColorStop(0, '#ffe3a0'); t.addColorStop(.6, '#f0962a'); t.addColorStop(1, '#9c4f08');
    g.fillStyle = t; g.beginPath(); g.arc(ex, ey, 25, 0, 7); g.fill();
  }
  const au = await Promise.all([1, 3, 4, 5].map((i) => anh('au-' + i)));
  [[550, 570, 330], [640, 830, 300], [150, 840, 300], [350, 900, 360]].forEach(([ax, ay, w], i) => {
    bong(g, ax + w / 2, ay + w * au[i].height / au[i].width, w * .3, 12, .16);
    g.filter = 'contrast(1.25) saturate(1.3) brightness(.9)';
    g.drawImage(au[i], ax, ay, w, w * au[i].height / au[i].width);
    g.filter = 'none';
  });
  chu(g, ['Viện NCNTTS II · 2024'], x, H - 72, 64, NGA, { dam: 700, rong: W - x - 40 });
  return c;
}
/** 3. Tạp chí: hai ao nối nhau */
async function tapChi(W, H) {
  const [c, g] = giay(W, H, '#5d7a2c');
  const ao = await anh('ao-2gd-ngang'), t = ao.width / 1600;
  const cat = (sx, sy, sw, sh, dx, dy, dw) => g.drawImage(ao, sx * t, sy * t, sw * t, sh * t, dx, dy, dw, dw * sh / sw);
  for (let i = 0; i < 700; i++) { g.fillStyle = i % 3 ? '#4f6b24' : '#728f35'; g.fillRect((i * 263) % W, (i * 397) % H, 6, 18); }
  g.strokeStyle = '#a9753f'; g.lineWidth = 120; g.lineCap = 'round';
  g.beginPath(); g.moveTo(330, 660); g.bezierCurveTo(330, 870, 650, 760, 650, 900); g.stroke();
  g.strokeStyle = '#bfe0e6'; g.lineWidth = 44; g.stroke();
  cat(432, 160, 385, 262, 70, 455, 540);
  cat(858, 90, 626, 362, 120, 800, 880);
  g.fillStyle = VANG; g.beginPath(); g.moveTo(560, 700); g.lineTo(650, 800); g.lineTo(470, 790); g.fill();
  g.fillStyle = NGA; g.fillRect(0, 0, W, 420);
  g.fillStyle = GACH; g.fillRect(0, 0, W, 170);
  chu(g, ['THỦY SẢN VIỆT NAM'], W / 2, 114, 92, NGA, { giua: true, rong: W - 70 });
  chu(g, ['Quy trình nuôi', 'hai giai đoạn'], W / 2, 265, 92, XANH, { giua: true, rong: W - 90 });
  g.fillStyle = XANH; g.fillRect(0, H - 130, W, 130);
  chu(g, ['Tạp chí · số 4/2022'], W / 2, H - 45, 60, VANG, { giua: true, dam: 700 });
  return c;
}
/** 4. Tép Bạc: ao đất nhìn cắt ngang */
async function tepBac(W, H) {
  const [c, g] = giay(W, H, '#f4e6bd');
  chu(g, ['Lưu ý khi nuôi', 'tôm càng xanh', 'trong ao đất'], 74, 270, 108, XANH, { rong: W - 130 });
  g.fillStyle = GACH; g.fillRect(74, 565, 180, 14);
  const ao = await anh('ao-nuoi-ngang'), t = ao.width / 1600;
  g.save(); g.beginPath(); g.roundRect(46, 630, W - 92, 600, 30); g.clip();
  g.drawImage(ao, 330 * t, 270 * t, 900 * t, 630 * t, 46, 630, 917, 642);
  g.restore();
  chu(g, ['Tép Bạc'], 74, H - 62, 92, GACH);
  chu(g, ['bài viết'], W - 290, H - 62, 52, XANH, { dam: 700 });
  return c;
}
/** 5. FAO 428: tôm trên nền bản đồ sóng */
async function fao(W, H) {
  const [c, g] = giay(W, H, GACH);
  g.lineWidth = 5;
  for (let i = 0; i < 24; i++) {
    g.strokeStyle = i % 4 ? 'rgba(246,238,218,.22)' : 'rgba(242,210,122,.6)'; g.beginPath();
    for (let x = 0; x <= W; x += 10) { const y = 420 + i * 46 + Math.sin(x / 150 + i * .42) * 34 + Math.sin(x / 61 - i * .9) * 12; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.fillStyle = NGA; g.fillRect(0, 0, W, 520);
  g.fillStyle = VANG; g.fillRect(0, 520, W, 26);
  chu(g, ['Farming', 'freshwater', 'prawns'], 72, 160, 140, XANH, { rong: W - 130, gian: 1.1 });
  const tom = await anh('tom-duc');
  bong(g, W / 2, 1090, 360, 38, .42);
  g.drawImage(tom, 40, 620, W - 80, (W - 80) * tom.height / tom.width);
  g.fillStyle = XANH; g.fillRect(0, H - 220, W, 220);
  chu(g, ['FAO 428 · 2002'], 72, H - 112, 92, VANG);
  chu(g, ['Fisheries Technical Paper'], 72, H - 46, 46, NGA, { dam: 700 });
  return c;
}
/** gáy sách: chữ chạy dọc */
export function gay(mau, muc, ten, noi, w = 160, h = 1400) {
  const [c, g] = giay(w, h, mau);
  g.fillStyle = muc; for (const y of [70, 92, h - 100, h - 78]) g.fillRect(0, y, w, 8);
  g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.textBaseline = 'middle';
  chu(g, [ten], -150, 0, 62, muc, { giua: true, rong: h - 680 });
  chu(g, [noi], h / 2 - 250, 0, 40, muc, { giua: true, dam: 700, rong: 250 });
  return c;
}
/** cạnh ruột giấy: từng lớp tờ, doc = vạch chạy dọc */
export function ruot(doc, soTo) {
  const [c, g] = giay(256, 256, '#efe3c6');
  let k = 11; const r = () => (k = (k * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < soTo; i++) {
    const p = (i + .5) * 256 / soTo, d = Math.max(2, 256 / soTo * .34);
    g.fillStyle = i % 7 === 3 ? '#8d7447' : `rgba(150,122,74,${.45 + r() * .4})`;
    doc ? g.fillRect(p, 0, d, 256) : g.fillRect(0, p, 256, d);
    g.fillStyle = 'rgba(255,252,240,.75)';
    doc ? g.fillRect(p + d, 0, d * .7, 256) : g.fillRect(0, p + d, 256, d * .7);
  }
  return c;
}
export async function veBia() {
  const W = 1010;
  const [a, b, c, d, e] = await Promise.all([daiHoc(W, 1420), vien(W, 1390), tapChi(W, 1350), tepBac(W, 1410), fao(W, 1320)]);
  return { a, b, c, d, e };
}
