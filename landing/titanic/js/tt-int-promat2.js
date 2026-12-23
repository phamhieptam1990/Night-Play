// Vật liệu + hình học bậc đá cầu thang lớn (tách khỏi tt-int-promat.js): đá vôi có vân, mũi bậc viền tối, vết mòn giữa bậc, bóng AO giả chân bậc.
// Dùng: genStoneStep(T) (texture đá trơn cho bệ/bậc bầu) ; stairSkin(THREE, geo-params) -> {tread, riser} geometry phủ lên khối bậc.
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

function veins(g, r, n, W, H, a0) {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = `rgba(${r() > 0.5 ? '78,66,48' : '120,108,88'},${a0 + r() * 0.2})`;
    g.lineWidth = 0.6 + r() * 1.8;
    g.beginPath();
    g.moveTo(r() * W, 0);
    g.bezierCurveTo(r() * W, H * 0.3, r() * W, H * 0.7, r() * W, H);
    g.stroke();
  }
}
function speckle(g, r, n, W, H) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '80,70,52'},${r() * 0.1})`;
    g.fillRect(r() * W, r() * H, 2 + r() * 12, 1 + r() * 2);
  }
}
export function genStoneStep(T) {
  const [c, g] = cv(256, 256), r = rng(21);
  g.fillStyle = '#a59d88';
  g.fillRect(0, 0, 256, 256);
  veins(g, r, 14, 256, 256, 0.1);
  speckle(g, r, 500, 256, 256);
  return T(c);
}
// mặt bậc: u dọc bề rộng, v từ sát chân bậc trên (v=0) tới mũi bậc (v=1)
function treadTex(T) {
  const [c, g] = cv(256, 256), r = rng(7);
  g.fillStyle = '#756e5a';
  g.fillRect(0, 0, 256, 256);
  veins(g, r, 26, 256, 256, 0.35);
  speckle(g, r, 700, 256, 256);
  const wear = g.createRadialGradient(128, 150, 6, 128, 150, 120);   // vết mòn lõm giữa bậc: sáng bóng, hơi ấm
  wear.addColorStop(0, 'rgba(200,190,165,.4)');
  wear.addColorStop(1, 'rgba(235,225,200,0)');
  g.fillStyle = wear;
  g.fillRect(0, 0, 256, 256);
  const ao = g.createLinearGradient(0, 0, 0, 70);   // AO dưới chân bậc phía trên
  ao.addColorStop(0, 'rgba(30,24,16,.7)');
  ao.addColorStop(1, 'rgba(30,24,16,0)');
  g.fillStyle = ao;
  g.fillRect(0, 0, 256, 70);
  g.fillStyle = '#2a2116';           // mũi bậc: dải đồng tối + vạch sáng mảnh
  g.fillRect(0, 232, 256, 24);
  g.fillStyle = '#8f7433';
  g.fillRect(0, 230, 256, 3);
  g.strokeStyle = 'rgba(40,32,20,.55)';   // viền hai bên
  g.lineWidth = 8;
  g.strokeRect(0, 0, 256, 256);
  return T(c);
}
function riserTex(T) {
  const [c, g] = cv(128, 64), r = rng(11);
  g.fillStyle = '#8d856f';
  g.fillRect(0, 0, 128, 64);
  veins(g, r, 8, 128, 64, 0.2);
  const sh = g.createLinearGradient(0, 0, 0, 64);   // tối ở sát mũi bậc trên (bóng đổ), dịu dần xuống chân
  sh.addColorStop(0, 'rgba(20,16,10,.6)');
  sh.addColorStop(0.5, 'rgba(20,16,10,.15)');
  sh.addColorStop(1, 'rgba(20,16,10,.35)');
  g.fillStyle = sh;
  g.fillRect(0, 0, 128, 64);
  return T(c);
}
export function stairMats(THREE) {
  const T = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const D = THREE.DoubleSide;
  return {
    tread: new THREE.MeshStandardMaterial({ map: treadTex(T), roughness: 0.42, metalness: 0.05, side: D, emissive: '#14110b', emissiveIntensity: 0.2 }),
    riser: new THREE.MeshStandardMaterial({ map: riserTex(T), roughness: 0.7, side: D })
  };
}
// phủ mặt bậc + mặt đứng bậc cho một đợt thang (đặt cao hơn khối gốc 3 mm để không nhấp nháy). x,y = đầu trên; d hướng xuống; z giữa; w bề rộng
export function stairSkin(THREE, x, y, d, z, w, N, TREAD, RISE) {
  const pt = [], nt = [], ut = [], pr = [], nr = [], ur = [], z0 = z - w / 2, z1 = z + w / 2;
  const quad = (P, Nn, U, a, b, c, e, n, uv) => {
    [a, b, c, a, c, e].forEach((v, i) => {
      P.push(...v);
      Nn.push(...n);
      U.push(...uv[[0, 1, 2, 0, 2, 3][i]]);
    });
  };
  for (let k = 1; k < N; k++) {
    const xa = x + d * (k - 1) * TREAD, xb = x + d * k * TREAD, yt = y - k * RISE + 0.003;
    quad(pt, nt, ut, [xa, yt, z0], [xb, yt, z0], [xb, yt, z1], [xa, yt, z1], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]);
    const yu = y - (k - 1) * RISE, xr = xa + d * 0.003;
    quad(pr, nr, ur, [xr, yu, z0], [xr, yt, z0], [xr, yt, z1], [xr, yu, z1], [d, 0, 0], [[0, 1], [0, 0], [w / 2, 0], [w / 2, 1]]);
  }
  const mk = (P, Nn, U) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    return g;
  };
  return { tread: mk(pt, nt, ut), riser: mk(pr, nr, ur) };
}
