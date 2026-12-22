// Texture canvas + vật liệu riêng cho nội thất T3b (thép đinh tán/rỉ, sàn nhám, ốp gỗ thông sơn trắng, lót sàn, gạch men, than, thùng gỗ, bao tải, gạch chịu lửa) — dùng bởi tt-int-kit3.js. Không tải ảnh ngoài.
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const CACHE = new Map();
const once = (k, f) => (CACHE.has(k) ? CACHE.get(k) : (CACHE.set(k, f()), CACHE.get(k)));

function tex3(THREE) {
  const T = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const noise = (g, r, n, a, w = 256) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * a})`;
      g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3);
    }
  };
  const steel = (name, base, edge, rust, seed) =>
    once('st' + name, () => {
      const [c, g] = cv(256, 256),
        r = rng(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      noise(g, r, 1200, 0.07);
      for (let i = 0; i < 22; i++) {
        const x = r() * 256,
          gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, `rgba(${rust},0)`);
        gr.addColorStop(0.3, `rgba(${rust},${0.1 + r() * 0.2})`);
        gr.addColorStop(1, `rgba(${rust},0)`);
        g.fillStyle = gr;
        g.fillRect(x, 0, 1 + r() * 2.5, 256);
      }
      g.strokeStyle = edge;
      g.lineWidth = 3;
      [0, 128].forEach((p) => {
        g.beginPath();
        g.moveTo(p, 0);
        g.lineTo(p, 256);
        g.moveTo(0, p);
        g.lineTo(256, p);
        g.stroke();
      });
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 2; b++)
          for (let k = 8; k < 128; k += 16)
            [
              [a * 128 + k, b * 128 + 8],
              [a * 128 + k, b * 128 + 120],
              [a * 128 + 8, b * 128 + k],
              [a * 128 + 120, b * 128 + k]
            ].forEach(([x, y]) => {
              g.fillStyle = 'rgba(0,0,0,0.55)';
              g.beginPath();
              g.arc(x + 0.8, y + 0.9, 2.3, 0, 7);
              g.fill();
              g.fillStyle = 'rgba(255,255,255,0.22)';
              g.beginPath();
              g.arc(x - 0.4, y - 0.4, 1.7, 0, 7);
              g.fill();
            });
      return T(c);
    });
  const tread = once('tread', () => {
    const [c, g] = cv(128, 128);
    g.fillStyle = '#2e3033';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.1)';
        g.save();
        g.translate(i * 32 + 16, j * 32 + 16);
        g.rotate((i + j) % 2 ? 0.8 : -0.8);
        g.fillRect(-11, -2.2, 22, 4.4);
        g.restore();
      }
    return T(c);
  });
  const whitePine = once('wp', () => {
    const [c, g] = cv(256, 256),
      r = rng(9);
    g.fillStyle = '#e6e1d2';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `rgba(150,120,70,${0.04 + r() * 0.05})`;
      g.fillRect(i * 32, 0, 32, 256);
      g.strokeStyle = 'rgba(80,60,30,0.35)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(i * 32, 0);
      g.lineTo(i * 32, 256);
      g.stroke();
    }
    g.strokeStyle = 'rgba(120,90,40,0.14)';
    for (let i = 0; i < 70; i++) {
      g.lineWidth = 0.6;
      const x = r() * 256;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (r() - 0.5) * 8, 256);
      g.stroke();
    }
    return T(c);
  });
  const tiles = (name, a, b, grout, n, seed) =>
    once('ti' + name, () => {
      const [c, g] = cv(256, 256),
        r = rng(seed),
        s = 256 / n;
      g.fillStyle = grout;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          g.fillStyle = (i + j) % 2 && b ? b : a;
          g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
          g.fillStyle = `rgba(0,0,0,${r() * 0.08})`;
          g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
          g.fillStyle = 'rgba(255,255,255,0.12)';
          g.fillRect(i * s + 2, j * s + 2, s - 5, 2);
        }
      return T(c);
    });
  const coal = once('coal', () => {
    const [c, g] = cv(128, 128),
      r = rng(4);
    g.fillStyle = '#0c0c0e';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 700; i++) {
      const v = (30 + r() * 60) | 0;
      g.fillStyle = `rgba(${v},${v},${v + 4},${0.3 + r() * 0.5})`;
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.6 + r() * 2.4, 0, 7);
      g.fill();
    }
    return T(c);
  });
  const crate = once('crate', () => {
    const [c, g] = cv(128, 128),
      r = rng(8);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = ['#b88a52', '#a87b46', '#c19460', '#b0804a'][i];
      g.fillRect(0, i * 32, 128, 31);
      g.strokeStyle = 'rgba(60,35,12,0.35)';
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        g.moveTo(0, i * 32 + 4 + r() * 24);
        g.lineTo(128, i * 32 + 4 + r() * 24);
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(40,25,10,0.7)';
    g.fillRect(16, 0, 5, 128);
    g.fillRect(107, 0, 5, 128);
    return T(c);
  });
  const sack = once('sack', () => {
    const [c, g] = cv(64, 64),
      r = rng(2);
    g.fillStyle = '#b79c6a';
    g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 64; i += 2) {
      g.fillStyle = `rgba(80,60,30,${0.12 + r() * 0.1})`;
      g.fillRect(i, 0, 1, 64);
      g.fillRect(0, i, 64, 1);
    }
    return T(c);
  });
  const brick = once('brick', () => {
    const [c, g] = cv(256, 256),
      r = rng(6);
    g.fillStyle = '#3a2a24';
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 4; i++) {
        const x = i * 64 + (j % 2) * 32;
        g.fillStyle = `rgb(${150 + (r() * 40) | 0},${80 + (r() * 25) | 0},${50 + (r() * 20) | 0})`;
        g.fillRect(x + 2, j * 32 + 2, 60, 28);
      }
    return T(c);
  });
  const paper = once('paper', () => {
    const [c, g] = cv(64, 64);
    g.fillStyle = '#d9d0b4';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(40,30,20,0.55)';
    for (let i = 6; i < 60; i += 6) g.fillRect(6, i, 36 + ((i * 7) % 18), 1.4);
    return T(c);
  });
  return { steel, tread, whitePine, tiles, coal, crate, sack, brick, paper, T };
}

export function mats3(THREE) {
  return once('mats3', () => {
    const t = tex3(THREE),
      S = (o) => new THREE.MeshStandardMaterial(o);
    return {
      t,
      steel: S({ map: t.steel('g', '#66706e', '#2b3030', '70,50,30', 31), roughness: 0.62, metalness: 0.08 }),
      steelRust: S({ map: t.steel('r', '#7d726b', '#241c18', '120,60,24', 47), roughness: 0.8, metalness: 0.06 }),
      steelBlack: S({ map: t.steel('k', '#3d4145', '#0e0f10', '60,40,20', 59), roughness: 0.55, metalness: 0.1 }),
      paintCream: S({ map: t.steel('c', '#bdb59c', '#6e6652', '110,80,40', 71), roughness: 0.7, metalness: 0.1 }),
      tread: S({ map: t.tread, roughness: 0.5, metalness: 0.12 }),
      whitePine: S({ map: t.whitePine, roughness: 0.75 }),
      lino: S({ map: t.tiles('lino', '#8a3a2a', '#5a2a22', '#2a1a14', 4, 3), roughness: 0.6 }),
      linoGrey: S({ map: t.tiles('lg', '#6a625a', '#4a463f', '#1a1814', 4, 12), roughness: 0.65 }),
      tile: S({ map: t.tiles('w', '#e8ece8', null, '#98a29c', 8, 5), roughness: 0.3 }),
      quarry: S({ map: t.tiles('q', '#7a4636', '#6a3a2c', '#30241f', 4, 7), roughness: 0.85 }),
      coal: S({ map: t.coal, roughness: 1 }),
      crate: S({ map: t.crate, roughness: 0.85 }),
      sack: S({ map: t.sack, roughness: 1 }),
      brick: S({ map: t.brick, roughness: 0.95 }),
      paper: S({ map: t.paper, roughness: 0.9 }),
      copper: S({ color: '#b8642e', metalness: 0.25, roughness: 0.4, emissive: '#3a1608', emissiveIntensity: 0.4 }),
      cast: S({ color: '#3d4247', metalness: 0.1, roughness: 0.45 }),
      castLight: S({ color: '#5f666d', metalness: 0.1, roughness: 0.4 }),
      green: S({ color: '#2a5a40', roughness: 0.5, metalness: 0.1 }),
      redLead: S({ color: '#7a2c20', roughness: 0.7 }),
      book: S({ color: '#ffffff', roughness: 0.75 }),
      stoker: S({ color: '#1c1815', roughness: 1 }),
      crew: S({ color: '#161d2e', roughness: 1 }),
      fire: S({ color: '#c24a10', emissive: '#ff3a08', emissiveIntensity: 2.1, roughness: 0.6 }),
      lampRed: S({ color: '#ff3020', emissive: '#ff2010', emissiveIntensity: 2 }),
      lampGreen: S({ color: '#20ff60', emissive: '#10ff40', emissiveIntensity: 2 })
    };
  });
}

