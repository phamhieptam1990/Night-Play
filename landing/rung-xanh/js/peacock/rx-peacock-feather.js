// Một chiếc lông bao đuôi công, vẽ bằng canvas: cọng, tơ thưa óng ánh và "mắt" ở đầu (vàng đồng, lục, lam, chàm).
// Ảnh 128x512, đầu lông ở mép TRÊN (uv.y = 1). Dải lưới dài 1 đơn vị theo +Y, rộng 0,25 (đúng tỉ lệ ảnh).
const W = 128, H = 512, EYE_Y = 80;
let art = null;
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function draw() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), r = rnd(7), mid = W / 2;
  x.lineCap = 'round';
  const barb = (x0, y0, x1, y1, color, w) => {
    x.strokeStyle = color; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, y0 - 6, x1, y1); x.stroke();
  };
  const greens = ['#0f6b43', '#18855a', '#2a9a52', '#5f8f2e', '#8a7a2a', '#0c7a6a'];
  // tơ dọc thân: thưa dần về gốc
  for (let y = H - 30; y > EYE_Y + 20; y -= 3.4) {
    const k = (H - y) / (H - EYE_Y), reach = 14 + 38 * Math.min(1, k * 1.5);
    for (const side of [-1, 1]) barb(mid, y, mid + side * reach * (0.75 + 0.3 * r()), y - 34 - 26 * r(), greens[(r() * greens.length) | 0], 2.2 + r() * 1.2);
  }
  // quầng tơ quanh mắt
  for (let i = 0; i < 170; i++) {
    const a = r() * Math.PI * 2, R = 38 + r() * 27;
    barb(mid + Math.cos(a) * 18, EYE_Y + Math.sin(a) * 24 + 8, mid + Math.cos(a) * R, EYE_Y + Math.sin(a) * R * 1.12 + 4, greens[(r() * greens.length) | 0], 3);
  }
  const oval = (dy, rx, ry, color) => { x.fillStyle = color; x.beginPath(); x.ellipse(mid, EYE_Y + dy, rx * 0.74, ry * 0.76, 0, 0, Math.PI * 2); x.fill(); };
  oval(4, 52, 66, '#3f6b2c'); oval(3, 47, 59, '#c89a3c'); oval(2, 41, 50, '#a86a22'); oval(3, 35, 42, '#37b36b'); oval(5, 29, 33, '#12b8c4'); oval(8, 22, 24, '#1747b8');
  oval(11, 15, 17, '#171255');
  x.fillStyle = '#12b8c4'; x.beginPath(); x.ellipse(mid, EYE_Y + 23, 4.5, 7, 0, 0, Math.PI * 2); x.fill();   // khuyết hình thận
  x.strokeStyle = '#a8964e'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(mid, H); x.lineTo(mid, EYE_Y + 50); x.stroke();
  return c;
}

export function featherTexture(THREE) {
  art ||= draw();
  const t = new THREE.CanvasTexture(art); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// lưới 4x9 đỉnh (48 tam giác), lòng máng nhẹ
export function featherGeometry(THREE) {
  const g = new THREE.PlaneGeometry(0.25, 1, 3, 8); g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 1.2 + p.getY(i) ** 2 * 0.035);
  g.computeVertexNormals(); return g;
}
