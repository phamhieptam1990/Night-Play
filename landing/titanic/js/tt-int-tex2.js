// Texture canvas bổ sung cho nội thất thủ tục đợt T3a: gạch Moorish, gạch men bể bơi/tường, ván boong tếch, giàn lưới trellis, lá cọ, đệm vải kẻ. Không tải ảnh ngoài. Cache theo khoá.
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const CACHE = new Map();
const once = (k, f) => (CACHE.has(k) ? CACHE.get(k) : (CACHE.set(k, f()), CACHE.get(k)));

export function textures2(THREE) {
  const T = (c, rep) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (rep) t.repeat.set(...rep);
    return t;
  };
  // gạch Moorish: ô vuông 128px, sao tám cánh xanh lục/lam/kem + viền
  const moorish = (name, a, b, c2) =>
    once('mo' + name, () => {
      const [c, g] = cv(256, 256);
      g.fillStyle = c2;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const cx = i * 64 + 32,
            cy = j * 64 + 32;
          g.fillStyle = (i + j) % 2 ? a : b;
          g.fillRect(cx - 31, cy - 31, 62, 62);
          g.fillStyle = c2;
          g.beginPath();
          for (let k = 0; k < 16; k++) {
            const r = k % 2 ? 11 : 23,
              an = (k / 16) * 6.283;
            g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r);
          }
          g.closePath();
          g.fill();
          g.strokeStyle = '#c9a24a';
          g.lineWidth = 1;
          g.stroke();
          g.fillStyle = (i + j) % 2 ? b : a;
          g.beginPath();
          g.arc(cx, cy, 4.5, 0, 7);
          g.fill();
        }
      g.strokeStyle = 'rgba(40,30,20,.6)';
      g.lineWidth = 2;
      g.strokeRect(1, 1, 254, 254);
      return T(c);
    });
  // gạch men vuông nhỏ (bể bơi / tường phòng tắm): lưới vữa xám + biến thiên sắc nhẹ
  const glazed = (name, base, grout, n, seed, accent) =>
    once('gl' + name, () => {
      const [c, g] = cv(256, 256),
        r = rng(seed),
        s = 256 / n;
      g.fillStyle = grout;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const v = 0.9 + r() * 0.1;
          g.fillStyle = accent && (j === 0 || j === n - 1) ? accent : base;
          g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
          g.fillStyle = `rgba(255,255,255,${(v - 0.9) * 2})`;
          g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, (s - 3) / 2);
        }
      return T(c);
    });
  // ván boong tếch: ván dọc rộng 14cm, khe đen, vân nhẹ
  const teak = () =>
    once('teak', () => {
      const [c, g] = cv(256, 256),
        r = rng(77);
      for (let i = 0; i < 8; i++) {
        const v = 150 + r() * 36;
        g.fillStyle = `rgb(${v},${v * 0.74 | 0},${v * 0.45 | 0})`;
        g.fillRect(i * 32, 0, 32, 256);
        g.strokeStyle = 'rgba(70,40,15,.35)';
        for (let k = 0; k < 7; k++) {
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(i * 32 + r() * 30, 0);
          g.lineTo(i * 32 + r() * 30, 256);
          g.stroke();
        }
        g.fillStyle = 'rgba(25,15,6,.85)';
        g.fillRect(i * 32, 0, 1.5, 256);
        g.fillRect(i * 32, ((i * 83) % 200) + 20, 32, 1.5);
      }
      return T(c);
    });
  // giàn trellis: hình thoi gỗ xanh lục sẫm trên nền trong suốt (alphaTest) + lá leo rải
  const trellis = () =>
    once('trel', () => {
      const [c, g] = cv(256, 256),
        r = rng(5);
      g.clearRect(0, 0, 256, 256);
      g.strokeStyle = '#dfe7d2';
      g.lineWidth = 10;
      for (let i = -4; i < 8; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64 + 256, 256);
        g.moveTo(i * 64 + 256, 0);
        g.lineTo(i * 64, 256);
        g.stroke();
      }
      g.fillStyle = '#2f6a34';
      for (let i = 0; i < 80; i++) {
        const x = r() * 256,
          y = r() * 256;
        g.globalAlpha = 0.65 + r() * 0.35;
        g.fillStyle = ['#2f6a34', '#3f8442', '#25522a'][i % 3];
        g.beginPath();
        g.ellipse(x, y, 6 + r() * 9, 3 + r() * 5, r() * 3, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      return T(c);
    });
  // lá cọ: sống lá + răng lá, alphaTest
  const frond = () =>
    once('frond', () => {
      const [c, g] = cv(64, 256);
      g.clearRect(0, 0, 64, 256);
      g.fillStyle = '#2f6a34';
      for (let y = 8; y < 250; y += 7) {
        const w = 30 * Math.sin((y / 256) * 3.0 + 0.25) + 3;
        g.fillStyle = y % 14 ? '#2f6a34' : '#3d7e3f';
        g.beginPath();
        g.moveTo(32, y);
        g.lineTo(32 - w, y + 9);
        g.lineTo(32 - w + 2, y + 10);
        g.lineTo(32, y + 4);
        g.lineTo(32 + w - 2, y + 10);
        g.lineTo(32 + w, y + 9);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#1d4021';
      g.fillRect(31, 0, 2.2, 256);
      return T(c);
    });
  // kẻ sọc (đệm ghế xếp / vải bạt): sọc dọc kem + xanh hải quân
  const stripe = (name, a, b) =>
    once('st' + name, () => {
      const [c, g] = cv(128, 128);
      g.fillStyle = a;
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = b;
      for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 8, 0, 16, 128);
      return T(c);
    });
  // mây đan: sợi chéo hai chiều, nâu mật
  const wicker = () =>
    once('wick', () => {
      const [c, g] = cv(128, 128),
        r = rng(13);
      g.fillStyle = '#6e5026';
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 16; j++) {
          const v = 100 + r() * 50;
          g.fillStyle = `rgb(${v},${v * 0.76 | 0},${v * 0.42 | 0})`;
          const x = i * 8,
            y = j * 8;
          if ((i + j) % 2) g.fillRect(x, y + 1, 8, 6);
          else g.fillRect(x + 1, y, 6, 8);
        }
      return T(c);
    });
  // bóng sáng sóng nước (caustics giả) cho đáy bể
  const caustic = () =>
    once('caus', () => {
      const [c, g] = cv(256, 256),
        r = rng(9);
      g.fillStyle = '#2d8aa0';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(210,250,255,.35)';
      for (let i = 0; i < 46; i++) {
        g.lineWidth = 1 + r() * 2;
        g.beginPath();
        const x = r() * 256,
          y = r() * 256;
        g.moveTo(x, y);
        g.bezierCurveTo(x + 30 * (r() - 0.5), y + 30, x + 40 * (r() - 0.5), y + 50, x + 10, y + 70);
        g.stroke();
      }
      return T(c);
    });
  return { moorish, glazed, teak, trellis, frond, stripe, caustic, wicker, T };
}

// Vật liệu bổ sung (cache): ghép với materials() của kit chính.
export function materials2(THREE, M) {
  return once('mats2', () => {
    const t = textures2(THREE),
      S = (o) => new THREE.MeshStandardMaterial(o),
      rep = M.rep;
    return {
      t,
      tileMoor: S({ map: t.moorish('g', '#1f7a62', '#235a98', '#f1e6c4'), roughness: 0.3 }),
      tileMoorWarm: S({ map: t.moorish('w', '#7a3a2a', '#a07430', '#e8dcb8'), roughness: 0.35 }),
      tilePool: S({ map: t.glazed('pool', '#eaf3f2', '#9aa6a4', 6, 3, '#2d6fa8'), roughness: 0.18 }),
      tileWall: S({ map: t.glazed('wall', '#f3f0e6', '#a8a290', 8, 4), roughness: 0.22 }),
      tileGreen: S({ map: t.glazed('grn', '#3e8a72', '#cfd8c2', 8, 6), roughness: 0.25 }),
      teak: S({ map: t.teak(), roughness: 0.75 }),
      trellis: new THREE.MeshStandardMaterial({ map: t.trellis(), emissiveMap: t.trellis(), emissive: '#ffffff', emissiveIntensity: 0.2, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }),
      frond: new THREE.MeshStandardMaterial({ map: t.frond(), emissiveMap: t.frond(), emissive: '#ffffff', emissiveIntensity: 0.28, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }),
      stripe: S({ map: t.stripe('nv', '#efe6cd', '#1f3a66'), roughness: 1, side: THREE.DoubleSide }),
      water: S({ map: t.caustic(), color: '#9fd8e0', transparent: true, opacity: 0.72, roughness: 0.05, metalness: 0.1, emissive: '#0a3a46', emissiveIntensity: 0.5 }),
      wicker: S({ map: rep(t.wicker(), 3, 3), roughness: 0.85 }),
      steel: S({ color: '#aeb4ba', metalness: 0.85, roughness: 0.3 }),
      nickel: S({ color: '#d4d8dc', metalness: 0.9, roughness: 0.2 }),
      redLeather: S({ color: '#7a2a1c', roughness: 0.5 }),
      ivory: S({ color: '#f1e8d2', roughness: 0.6 }),
      gold: S({ color: '#d9b45c', metalness: 0.55, roughness: 0.35, emissive: '#3a2a0c', emissiveIntensity: 0.5 }),
      mirror: S({ color: '#8a8f94', metalness: 0.25, roughness: 0.12, emissive: '#6a5a44', emissiveIntensity: 0.55 }),
      rep
    };
  });
}
